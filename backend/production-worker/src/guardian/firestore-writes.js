import {
  encodeConsentRecord
} from "./encoder.js";

import {
  getConsentDocumentPath
} from "./document-path.js";

export function buildConsentCreate(
  projectId,
  uid,
  record
) {

  if(
    record.accountUid !== uid ||
    record.status !== "PENDING" ||
    record.consentGranted !== false ||
    record.guardianVerified !== false ||
    record.relationshipVerified !== false
  ) {
    throw new Error("INVALID_CONSENT_RECORD");
  }

  return {

    update:{

      name:getConsentDocumentPath(
        projectId,uid
      ),

      fields:encodeConsentRecord(record)

    },

    currentDocument:{

      exists:false

    }

  };

}

export function buildConsentRevocation(
  projectId,
  uid,
  updateTime,
  revokedAt
) {

  if(
    typeof updateTime !== "string" ||
    !updateTime ||
    !Number.isSafeInteger(revokedAt)
  ) {
    throw new Error("INVALID_UPDATE");
  }

  return {

    update:{

      name:getConsentDocumentPath(
        projectId,uid
      ),

      fields:encodeConsentRecord({

        status:"REVOKED",

        revoked:true,

        consentGranted:false,

        revokedAt

      })

    },

    updateMask:{

      fieldPaths:[
        "status",
        "revoked",
        "consentGranted",
        "revokedAt"
      ]

    },

    currentDocument:{

      updateTime

    }

  };

}
