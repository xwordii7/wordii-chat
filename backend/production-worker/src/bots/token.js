function hex(bytes){
 return Array.from(bytes,b=>
  b.toString(16).padStart(2,"0")
 ).join("");
}

export async function hashBotToken(token){
 if(typeof token!=="string"||
 !/^wbot_[a-f0-9]{64}$/.test(token)){
  throw new Error("INVALID_BOT_TOKEN");
 }

 const bytes=new TextEncoder().encode(token);

 return hex(new Uint8Array(
  await crypto.subtle.digest("SHA-256",bytes)
 ));
}

export async function generateBotToken(){
 const random=crypto.getRandomValues(
  new Uint8Array(32)
 );

 const token="wbot_"+hex(random);

 return {
  token,
  tokenHash:await hashBotToken(token)
 };
}

export async function verifyBotToken(token,hash){
 if(typeof hash!=="string"||
 !/^[a-f0-9]{64}$/.test(hash)){
  return false;
 }

 try{
  const actual=await hashBotToken(token);
  let difference=0;

  for(let i=0;i<64;i++){
   difference|=
    actual.charCodeAt(i)^hash.charCodeAt(i);
  }

  return difference===0;

 }catch{
  return false;
 }
}
