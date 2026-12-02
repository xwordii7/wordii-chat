import {
  createRelationshipId
} from "./relationship-id.js";

import {
  readTransactionDocument
} from "./reader.js";

import {
  buildTrustedRelationship
} from "../safety/relationship.js";

function validUid(uid) {
  return typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);
}

function validateBlock(record,owner,target) {

  if(record === null) return false;

  if(
    record.ownerUid !== owner ||
    record.targetUid !== target ||
    typeof record.blocked !== "boolean"
  ) {
    throw new Error("BLOCK_STATUS_UNAVAILABLE");
  }

  return record.blocked;
}

export function createRelationshipReader(env,transaction) {

  return {

    async readRelationship(senderUid,recipientUid) {

      if(
        env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
        !validUid(senderUid) ||
        !validUid(recipientUid) ||
        senderUid === recipientUid
      ) {
        throw new Error("RELATIONSHIP_UNAVAILABLE");
      }

      const id = await createRelationshipId(
        senderUid,recipientUid
      );

      const record = await readTransactionDocument(
        env,
        `trustedRelationships/${id}`,
        transaction
      );

      const senderRecord = await readTransactionDocument(
        env,
        `v2BlockedAccounts/${senderUid}/accounts/${recipientUid}`,
        transaction
      );

      const recipientRecord = await readTransactionDocument(
        env,
        `v2BlockedAccounts/${recipientUid}/accounts/${senderUid}`,
        transaction
      );

      const senderBlock = validateBlock(
        senderRecord,senderUid,recipientUid
      );

      const recipientBlock = validateBlock(
        recipientRecord,recipientUid,senderUid
      );

      if(record === null) {

        return {
          blockedBySender:senderBlock,
          blockedByRecipient:recipientBlock,
          mutuallyApproved:false
        };
      }

      if(
        !Array.isArray(record.members) ||
        record.members.length !== 2 ||
        !record.members.includes(senderUid) ||
        !record.members.includes(recipientUid) ||
        typeof record.blocks?.[senderUid] !== "boolean" ||
        typeof record.blocks?.[recipientUid] !== "boolean"
      ) {
        throw new Error("RELATIONSHIP_UNAVAILABLE");
      }

      return buildTrustedRelationship({
        senderUid,
        recipientUid,
        contact:record,
        senderBlock:
          senderBlock || record.blocks[senderUid],
        recipientBlock:
          recipientBlock || record.blocks[recipientUid]
      });
    }
  };
}
