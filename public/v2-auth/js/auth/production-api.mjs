const CONFIG=Object.freeze({
 projectId:"wordii-chat",
 apiBase:"",
 enabled:false
});

const ROUTES=Object.freeze({
 accountAccess:"/auth/account-access",
 sendOTP:"/otp/send",
 verifyOTP:"/otp/verify",
 registration:"/auth/register"
});

export function createProductionAPI(auth){
 async function request(action,payload={}){
  if(CONFIG.enabled!==true || !CONFIG.apiBase)
   throw new Error("SERVICE_NOT_READY");

  if(auth.app.options.projectId!==CONFIG.projectId)
   throw new Error("INVALID_FIREBASE_PROJECT");

  if(!Object.hasOwn(ROUTES,action))
   throw new Error("INVALID_ROUTE");

  await auth.authStateReady();

  const user=auth.currentUser;

  if(!user || user.isAnonymous)
   throw new Error("LOGIN_REQUIRED");

  const uid=user.uid;
  const token=await user.getIdToken(true);

  if(auth.currentUser?.uid!==uid)
   throw new Error("SESSION_CHANGED");

  const base=new URL(CONFIG.apiBase);
  const url=new URL(ROUTES[action],base);

  if(base.protocol!=="https:" ||
     base.username || base.password ||
     url.origin!==base.origin)
   throw new Error("INVALID_API");

  const response=await fetch(url.href,{
   method:"POST",
   headers:{
    "Content-Type":"application/json",
    "Authorization":`Bearer ${token}`
   },
   body:JSON.stringify(payload),
   cache:"no-store",
   credentials:"omit",
   redirect:"error",
   signal:AbortSignal.timeout(15000)
  });

  const result=await response.json();

  if(auth.currentUser?.uid!==uid)
   throw new Error("SESSION_CHANGED");

  if(!response.ok)
   throw new Error("REQUEST_FAILED");

  return result;
 }

 return Object.freeze({
  accountAccess:()=>request("accountAccess"),
  sendOTP:()=>request("sendOTP"),
  verifyOTP:otp=>request("verifyOTP",{otp}),
  register:profile=>request("registration",profile)
 });
}
