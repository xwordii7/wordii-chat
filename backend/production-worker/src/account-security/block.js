export function prepareBlockUpdate({

  authenticatedUid,
  targetUid,
  relationship,
  blocked

}) {

  const valid = uid =>
    typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);

  if(
    !valid(authenticatedUid) ||
    !valid(targetUid) ||
    authenticatedUid === targetUid ||
    typeof blocked !== "boolean"
  ) {

    throw new Error("INVALID_BLOCK_REQUEST");

  }

  const members = [
    authenticatedUid,targetUid
  ].sort();

  if(relationship && (

    !Array.isArray(relationship.members) ||

    relationship.members.length !== 2 ||

    !members.every(uid=>
      relationship.members.includes(uid)
    )

  )) {

    throw new Error("INVALID_RELATIONSHIP");

  }

  if(relationship && members.some(uid=>
    typeof relationship.blocks?.[uid] !== "boolean"
  )) {
    throw new Error("BLOCK_STATUS_UNAVAILABLE");
  }

  const blocks = Object.fromEntries(

    members.map(uid=>[
      uid,
      relationship?.blocks?.[uid] === true
    ])

  );

  blocks[authenticatedUid] = blocked;

  return {

    members,

    blocks,

    status:"NOT_APPROVED",

    approvals:Object.fromEntries(
      members.map(uid=>[uid,false])
    ),

    updatedAt:Date.now(),

    schemaVersion:2

  };

}
