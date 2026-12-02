export function createFollowRecord({

  followerUid,
  followingUid

}) {

  const valid = value =>
    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(value);

  if(
    !valid(followerUid) ||
    !valid(followingUid) ||
    followerUid === followingUid
  ) {

    throw new Error("INVALID_FOLLOW_REQUEST");

  }

  return {

    followerUid,

    followingUid,

    status:"PENDING",

    createdAt:Date.now(),

    schemaVersion:2

  };

}
