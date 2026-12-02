import {
  getRequestLifecycle
} from "./request-lifecycle.js";

import {
  enforcePendingCapacity
} from "./pending-policy.js";

import {
  validateRequestIntegrity
} from "./request-integrity.js";

import { CONTACT_CONFIG } from "./config.js";
import { calculateContactQuota } from "./rate-policy.js";
import { canRequestContact } from "./access.js";

import {
  createContactRequest,
  resolveContactRequest
} from "./request-state.js";

import {
  createApprovedRelationship
} from "./relationship-state.js";

import {
  createRelationshipId
} from "../messages/relationship-id.js";

function validUid(uid) {
  return typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);
}

export async function manageContactRequest({
  database,
  authenticatedUid,
  body
}) {

  if (
    !CONTACT_CONFIG.enabled ||
    !CONTACT_CONFIG.allowProductionWrites
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  const action = body?.action;
  const targetUid = body?.targetUid;

  if (
    !validUid(authenticatedUid) ||
    !validUid(targetUid) ||
    targetUid === authenticatedUid ||
    !["send","accept","reject","cancel"].includes(action)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const id = await createRelationshipId(
    authenticatedUid,targetUid
  );

  return database.runTransaction(async tx=>{

    const existing = await tx.readRequest(id);

    const lifecycle = await getRequestLifecycle(existing);

    if(action !== "send" && lifecycle !== "PENDING") {
      throw new Error("REQUEST_UNAVAILABLE");
    }

    if(existing !== null) {
      await validateRequestIntegrity(existing);
    }

    if (action === "send") {

      const sender = await tx.readSafetyContext(
        authenticatedUid
      );

      const recipient = await tx.readSafetyContext(
        targetUid
      );

      const relationship = await tx.readRelationship(
        authenticatedUid,targetUid
      );

      if (
        sender?.uid !== authenticatedUid ||
        recipient?.uid !== targetUid ||
        !canRequestContact({
          sender,recipient,relationship
        })
      ) {
        throw new Error("ACCESS_DENIED");
      }

      if (existing) {

        if (
          existing.id !== id ||
          existing.senderUid !== authenticatedUid ||
          existing.recipientUid !== targetUid
        ) {
          throw new Error("REQUEST_UNAVAILABLE");
        }

        if (
          existing.status !== "CANCELLED" &&
          existing.status !== "PENDING"
        ) {
          throw new Error("REQUEST_ALREADY_EXISTS");
        }

        if (
          !Number.isFinite(existing.expiresAt) ||
          existing.expiresAt > Date.now()
        ) {
          throw new Error("REQUEST_COOLDOWN");
        }
      }

      const senderLock =
        await tx.readCapacityLock(authenticatedUid);

      const recipientLock =
        await tx.readCapacityLock(targetUid);

      if(
        (senderLock !== null &&
         senderLock.uid !== authenticatedUid) ||
        (recipientLock !== null &&
         recipientLock.uid !== targetUid)
      ) {
        throw new Error("CAPACITY_OWNER_MISMATCH");
      }

      const outgoingCount = await tx.countPending(
        authenticatedUid,"outgoing"
      );

      const incomingCount = await tx.countPending(
        targetUid,"incoming"
      );

      enforcePendingCapacity({
        outgoingCount,incomingCount
      });

      const quota = await tx.readQuota(authenticatedUid);

      const updatedQuota = calculateContactQuota(quota);

      const record = {
        ...createContactRequest({
          senderUid:authenticatedUid,
          recipientUid:targetUid
        }),
        id,
        generation:crypto.randomUUID()
      };

      await validateRequestIntegrity(record);

      if (existing) {
        await tx.updateRequest(record);
      } else {
        await tx.createRequest(record);
      }

      await tx.saveCapacityLock(
        authenticatedUid,
        {
          uid:authenticatedUid,
          revision:crypto.randomUUID(),
          updatedAt:Date.now()
        },
        senderLock === null
      );

      await tx.saveCapacityLock(
        targetUid,
        {
          uid:targetUid,
          revision:crypto.randomUUID(),
          updatedAt:Date.now()
        },
        recipientLock === null
      );

      await tx.saveQuota(
        authenticatedUid,
        updatedQuota,
        quota === null
      );

      return {
        success:true,
        requestId:id,
        generation:record.generation,
        status:"PENDING"
      };
    }

    if (
      !existing ||
      existing.id !== id ||
      typeof existing.generation !== "string" ||
      body.generation !== existing.generation ||
      !(
        (existing.senderUid === authenticatedUid &&
         existing.recipientUid === targetUid) ||
        (existing.recipientUid === authenticatedUid &&
         existing.senderUid === targetUid)
      )
    ) {
      throw new Error("REQUEST_UNAVAILABLE");
    }

    const resolution = resolveContactRequest({
      record:existing,
      authenticatedUid,
      action
    });

    if (action === "accept") {

      const sender = await tx.readSafetyContext(
        existing.senderUid
      );

      const recipient = await tx.readSafetyContext(
        existing.recipientUid
      );

      const relationship = await tx.readRelationship(
        existing.senderUid,
        existing.recipientUid
      );

      const stored = await tx.readRelationshipRecord(id);

      if (
        sender?.uid !== existing.senderUid ||
        recipient?.uid !== existing.recipientUid ||
        !canRequestContact({
          sender,recipient,relationship
        })
      ) {
        throw new Error("ACCESS_DENIED");
      }

      const approved = createApprovedRelationship({
        request:existing,
        authenticatedUid,
        sender,
        recipient,
        relationship
      });

      await tx.saveRelationship(
        id,
        {...(stored || {}),...approved},
        stored === null
      );
    }

    await tx.updateRequest({
      ...existing,
      ...resolution,
      resolvedAt:Date.now()
    });

    return {
      success:true,
      requestId:id,
      status:resolution.status
    };

  });
}
