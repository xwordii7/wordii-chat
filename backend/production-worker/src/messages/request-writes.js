import {
  requestPath,
  rateLimitPath
} from "./request-paths.js";

import {
  encodeRequestRecord
} from "./request-encoder.js";

import {
  encodeRateRecord
} from "./rate-encoder.js";

function documentName(projectId,path) {

  if(
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(
      projectId || ""
    )
  ) {
    throw new Error("INVALID_PROJECT");
  }

  return `projects/${projectId}/databases/(default)/documents/${path}`;

}

export function buildRequestWrite(
  projectId,
  key,
  record
) {

  return {

    update:{

      name:documentName(
        projectId,
        requestPath(key)
      ),

      fields:encodeRequestRecord(record)

    },

    currentDocument:{
      exists:false
    },

    updateTransforms:[{

      fieldPath:"createdAt",

      setToServerValue:"REQUEST_TIME"

    }]

  };

}

export async function buildRateLimitWrite(
  projectId,
  uid,
  history
) {

  const path = await rateLimitPath(uid);

  return {

    update:{

      name:documentName(projectId,path),

      fields:encodeRateRecord(uid,history)

    },

    updateTransforms:[{

      fieldPath:"updatedAt",

      setToServerValue:"REQUEST_TIME"

    }]

  };

}
