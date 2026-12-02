export function createBotAPI({
  baseURL,
  auth,
  verifyAccess
}) {

  if(typeof verifyAccess !== "function") {
    throw new Error("Account access verification required");
  }

  const base = new URL(baseURL);

  if(base.protocol !== "https:") {
    throw new Error("Secure HTTPS endpoint required");
  }

  async function request(route,payload={}) {

    await auth.authStateReady();

    const user=auth.currentUser;

    if(!user || user.isAnonymous ||
       !user.emailVerified) {
      throw new Error("Verified account required");
    }

    const uid=user.uid;
    const access=await verifyAccess(user);

    if(access?.allowed !== true ||
       access?.reason !== "ACTIVE") {
      throw new Error("Account access unavailable");
    }

    const token=await user.getIdToken();

    if(auth.currentUser?.uid !== uid) {
      throw new Error("Account changed");
    }

    const url=new URL(route,base);

    if(url.origin !== base.origin) {
      throw new Error("Invalid API destination");
    }

    const controller=new AbortController();
    const timer=setTimeout(
      ()=>controller.abort(),15000
    );

    try {

      const response=await fetch(url,{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":"Bearer "+token
        },
        body:JSON.stringify(payload),
        signal:controller.signal,
        redirect:"error"
      });

      if(auth.currentUser?.uid !== uid) {
        throw new Error("Account changed");
      }

      if(!response.ok) {
        throw new Error("Bot service unavailable");
      }

      return await response.json();

    } finally {
      clearTimeout(timer);
    }
  }

  return {request};
}
