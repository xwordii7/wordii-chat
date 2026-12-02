import { validateFileSignature } from "./file-signature.js";
import { validateMediaRequest } from "./validation.js";

export async function readMediaUpload(request,record) {

  if(!record ||
     record.status !== "PENDING_UPLOAD" ||
     !Number.isSafeInteger(record.expiresAt) ||
     record.expiresAt <= Date.now()) {

    throw new Error("UPLOAD_EXPIRED");

  }

  const mimeType = request.headers
    .get("Content-Type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if(mimeType !== record.mimeType) {

    throw new Error("INVALID_CONTENT_TYPE");

  }

  if(!Number.isSafeInteger(record.size) ||
     record.size < 1 ||
     record.size > 20*1024*1024) {

    throw new Error("INVALID_FILE_SIZE");

  }

  if(!request.body) {

    throw new Error("EMPTY_UPLOAD");

  }

  validateMediaRequest(record);

  const length = request.headers.get("Content-Length");

  if(length !== null && (
    !/^\d+$/.test(length) ||
    Number(length) !== record.size
  )) {
    throw new Error("FILE_SIZE_MISMATCH");
  }

  const reader = request.body.getReader();

  const bytes = new Uint8Array(record.size);

  let received = 0;

  try {

    while(true) {

      const {done,value} = await reader.read();

      if(record.expiresAt <= Date.now()) {
        throw new Error("UPLOAD_EXPIRED");
      }

      if(done) break;

      if(received + value.byteLength > record.size) {

        throw new Error("FILE_TOO_LARGE");

      }

      bytes.set(value,received);

      received += value.byteLength;

    }

    if(received !== record.size) {

      throw new Error("FILE_SIZE_MISMATCH");

    }

    if(!validateFileSignature(bytes,mimeType)) {

      throw new Error("INVALID_FILE_SIGNATURE");

    }

    return bytes;

  } catch(error) {

    await reader.cancel().catch(()=>{});

    throw error;

  } finally {

    reader.releaseLock();

  }

}
