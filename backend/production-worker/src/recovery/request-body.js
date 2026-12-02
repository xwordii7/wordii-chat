export async function readRecoveryRequest(request) {

  if(request.method !== "POST") {
    throw new Error("METHOD_NOT_ALLOWED");
  }

  const type = request.headers.get("Content-Type") || "";

  if(!type.toLowerCase().startsWith("application/json")) {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  if(!request.body) {
    throw new Error("INVALID_REQUEST");
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder();

  let size = 0;
  let body = "";

  try {

    while(true) {

      const {done,value} = await reader.read();

      if(done) break;

      size += value.byteLength;

      if(size > 4096) {

        await reader.cancel();

        throw new Error("REQUEST_TOO_LARGE");

      }

      body += decoder.decode(value,{
        stream:true
      });

    }

    body += decoder.decode();

    const data = JSON.parse(body);

    if(
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      throw new Error("INVALID_REQUEST");
    }

    return data;

  } finally {

    reader.releaseLock();

  }

}
