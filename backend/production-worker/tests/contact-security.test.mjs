import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateSearchQuota
} from "../src/contacts/search-rate-policy.js";

import {
  enforcePendingCapacity,
  isActivePending
} from "../src/contacts/pending-policy.js";

const now = 1800000000000;

test("First search allowed",()=>{

  const result = calculateSearchQuota(null,now);

  assert.deepEqual(result.history,[now]);
});

test("Rapid search rejected",()=>{

  assert.throws(()=>calculateSearchQuota({
    history:[now-500]
  },now));
});

test("Minute quota enforced",()=>{

  assert.throws(()=>calculateSearchQuota({
    history:[
      now-50000,
      now-40000,
      now-30000,
      now-20000,
      now-10000
    ]
  },now));
});

test("Expired quota removed",()=>{

  const result = calculateSearchQuota({
    history:[now-90000000]
  },now);

  assert.deepEqual(result.history,[now]);
});

test("Future quota timestamp rejected",()=>{

  assert.throws(()=>calculateSearchQuota({
    history:[now+1000]
  },now));
});

test("Pending capacity available",()=>{

  assert.equal(enforcePendingCapacity({
    incomingCount:5,
    outgoingCount:10
  }),true);
});

test("Outgoing limit enforced",()=>{

  assert.throws(()=>enforcePendingCapacity({
    incomingCount:1,
    outgoingCount:20
  }));
});

test("Incoming limit enforced",()=>{

  assert.throws(()=>enforcePendingCapacity({
    incomingCount:20,
    outgoingCount:1
  }));
});

test("Expired request rejected",()=>{

  assert.equal(isActivePending({
    status:"PENDING",
    createdAt:now-10000,
    expiresAt:now-1000
  },now),false);
});

test("Active request accepted",()=>{

  assert.equal(isActivePending({
    status:"PENDING",
    createdAt:now-1000,
    expiresAt:now+10000
  },now),true);
});

test("Cancelled request rejected",()=>{

  assert.equal(isActivePending({
    status:"CANCELLED",
    createdAt:now-1000,
    expiresAt:now+10000
  },now),false);
});
