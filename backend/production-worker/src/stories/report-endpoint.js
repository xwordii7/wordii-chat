import {
  submitStoryReport
} from "./report-service.js";

function json(data,status=200) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{
      "Content-Type":"application/json",
      "Cache-Control":"no-store"
    }
  });
}

export async function handleStoryReport(
  request,env,dependencies
) {
  if (env.STORY_REPORTS_ENABLED!=="true") {
    return json({
      error:"Reporting service unavailable"
    },503);
  }

  if (request.method!=="POST") {
    return json({error:"Method not allowed"},405);
  }

  let uid;

  try {
    uid = await dependencies.verifyRequestUid(
      request,env
    );
  } catch {
    return json({error:"Authentication required"},401);
  }

  if (!uid) {
    return json({error:"Authentication required"},401);
  }

  let payload;

  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();

    let size = 0;
    let raw = "";

    while (true) {
      const {done,value} = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size>4096) {
        await reader.cancel();
        return json({error:"Request too large"},413);
      }

      raw += decoder.decode(value,{stream:true});
    }

    raw += decoder.decode();
    payload = JSON.parse(raw);

  } catch {
    return json({error:"Invalid request"},400);
  }

  try {
    const result = await submitStoryReport({
      verifiedUid:uid,
      payload,
      repository:dependencies.repository,
      rateLimiter:dependencies.rateLimiter
    });

    return json(result);

  } catch {
    return json({
      error:"Unable to accept report"
    },400);
  }
}
