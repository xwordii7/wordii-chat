import assert from "node:assert/strict";
import { canMention } from "../src/mentions/permissions.js";

const sender = {
  uid:"user-a",
  blockedUsers:[]
};

const recipient = {
  uid:"user-b",
  blockedUsers:[],
  mentionPrivacy:"contacts"
};

const base = {
  sender,
  recipient,
  approvedContact:true
};

assert.equal(canMention(base), true);

assert.equal(canMention({
  ...base,
  approvedContact:false
}), false);

assert.equal(canMention({
  ...base,
  recipient:{...recipient, mentionPrivacy:"none"}
}), false);

assert.equal(canMention({
  ...base,
  recipient:{...recipient, blockedUsers:["user-a"]}
}), false);

assert.equal(canMention({
  ...base,
  sender:{...sender, blockedUsers:["user-b"]}
}), false);

assert.equal(canMention({
  ...base,
  recipient:{...recipient, suspended:true}
}), false);

assert.equal(canMention({
  ...base,
  recipient:{...recipient, mentionPrivacy:undefined}
}), false);

assert.equal(canMention({
  ...base,
  recipient:{...recipient, blockedUsers:undefined}
}), false);

console.log("PASS: All 8 mention permission tests");
