import {
  MESSAGE_SECURITY
} from "./security.js";

export async function readMessageRequest(request) {

  const type = request.headers
    .get("Content-Type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if(type !== "application/json") {
    throw new Error("INVALID_MESSAGE");
  }

  const max = MESSAGE_SECURITY.maxRequestBytes;

  const length = Number(
    request.headers.get("Content-Length") || 0
  );

  if(
    !Number.isSafeInteger(length) ||
    length < 0 ||
    length > max ||
    !request.body
  ) {
    throw new Error("INVALID_MESSAGE");
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder(
    "utf-8",
    {fatal:true}
  );

  let size = 0;
  let content = "";

  try {

    while(true) {

      const {done,value} = await reader.read();

      if(done) break;

      size += value.byteLength;

      if(size > max) {
        await reader.cancel();
        throw new Error("INVALID_MESSAGE");
      }

      content += decoder.decode(
        value,
        {stream:true}
      );

    }

    content += decoder.decode();

    const body = JSON.parse(content);

    if(
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      throw new Error("INVALID_MESSAGE");
    }

    return body;

  } catch {

    throw new Error("INVALID_MESSAGE");

  } finally {

    reader.releaseLock();

  }

}
