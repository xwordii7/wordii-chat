export async function readMigrationBody(request) {

  const type = request.headers.get(
    "Content-Type"
  ) || "";

  if(!type.toLowerCase().startsWith(
    "application/json"
  )) {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  if(!request.body) {
    throw new Error("BODY_REQUIRED");
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();

  let size = 0;
  let text = "";

  try {

    while(true) {

      const {done,value} = await reader.read();

      if(done) break;

      size += value.byteLength;

      if(size > 4096) {
        await reader.cancel();
        throw new Error("BODY_TOO_LARGE");
      }

      text += decoder.decode(
        value,{stream:true}
      );

    }

    text += decoder.decode();

    const body = JSON.parse(text);

    if(!body ||
       typeof body !== "object" ||
       Array.isArray(body)) {
      throw new Error("INVALID_REQUEST");
    }

    return body;

  } finally {

    reader.releaseLock();

  }

}
