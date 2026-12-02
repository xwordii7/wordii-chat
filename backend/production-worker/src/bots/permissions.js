export function canManageBot({
 verifiedUid,account,bot
}){

 return Boolean(
  verifiedUid &&
  account &&
  bot &&
  account.uid===verifiedUid &&
  account.status==="ACTIVE" &&
  account.eligible===true &&
  account.suspended===false &&
  account.disabled!==true &&
  account.deleted!==true &&
  bot.ownerUid===verifiedUid &&
  bot.status!=="DELETED"
 );
}

export function canPublishBot(){
 // Publishing remains disabled until
 // moderation and account safety are ready.
 return false;
}
