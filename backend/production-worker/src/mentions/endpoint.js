import { searchAccounts } from "./controller.js";

export async function handleMentionSearch(request, {
  authenticate,
  projectId,
  getAccessToken,
  verifyApprovedContact,
  checkRateLimit
}) {
  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers:{
        "Content-Type":"application/json",
        "Cache-Control":"no-store"
      }
    });

  if (request.method !== "POST") {
    return json({error:"Method not allowed"},405);
  }

  try {
    const user = await authenticate(request);

    if (!user?.uid) {
      return json({error:"Authentication required"},401);
    }

    if (typeof checkRateLimit !== "function") {
      return json({error:"Service unavailable"},503);
    }

    if (!await checkRateLimit(user.uid)) {
      return json({error:"Try again later"},429);
    }

    const raw = await request.text();

    if (raw.length > 1024) {
      return json({error:"Invalid request"},400);
    }

    let body;

    try {
      body = JSON.parse(raw);
    } catch {
      return json({error:"Invalid request"},400);
    }

    if (typeof body?.username !== "string" ||
        body.username.length > 24) {
      return json({error:"Invalid username"},400);
    }

    const accounts = await searchAccounts({
      senderUid:user.uid,
      username:body.username,
      projectId,
      getAccessToken,
      verifyApprovedContact
    });

    return json({accounts});

  } catch {
    return json({error:"Service unavailable"},503);
  }
}
