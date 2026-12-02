export function validateStoryAudience({
 ownerUid,viewers,approvedContacts,close
}){
 if(typeof ownerUid!=="string" || !ownerUid)
  throw new Error("INVALID_OWNER");

 if(!Array.isArray(viewers) ||
    !Array.isArray(approvedContacts))
  throw new Error("INVALID_AUDIENCE");

 if(typeof close!=="boolean")
  throw new Error("INVALID_PRIVACY");

 const approved=new Set(approvedContacts);
 const unique=[...new Set(viewers)];

 if(unique.length>100)
  throw new Error("AUDIENCE_LIMIT");

 for(const uid of unique){
  if(typeof uid!=="string" ||
     uid===ownerUid ||
     !approved.has(uid))
   throw new Error("UNAUTHORIZED_VIEWER");
 }

 return {
  viewers:unique,
  close
 };
}
