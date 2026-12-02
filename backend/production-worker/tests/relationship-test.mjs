import assert from "node:assert/strict";
import { getApprovedRelationship } from
  "../src/mentions/relationship.js";

const check = contact => getApprovedRelationship({
  senderUid:"user-a",
  recipientUid:"user-b",
  database:{
    readApprovedContact:async () => contact
  }
});

assert.equal(await check(null), null);

assert.equal(await check({
  members:["user-a","user-c"],
  approved:true
}), null);

assert.deepEqual(await check({
  members:["user-a","user-b"],
  approved:true,
  revoked:false
}), {
  approved:true,
  revoked:false
});

assert.equal((await check({
  members:["user-a","user-b"],
  approved:true,
  revoked:true
})).revoked, true);

console.log("PASS: All 4 relationship tests");
