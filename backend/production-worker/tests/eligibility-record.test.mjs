import test from "node:test";
import assert from "node:assert/strict";
import {
  validateEligibilityRecord
} from "../src/safety/eligibility-record.js";

const now = Date.now();

const record = {
  uid: "test-user",
  status: "VERIFIED",
  adultVerified: true,
  validUntil: now + 60000
};

const cases = [
  ["Missing record", null],
  ["Incorrect UID", {...record, uid:"other-user"}],
  ["Expired record", {...record, validUntil:now-1}],
  ["Revoked record", {...record, revoked:true}],
  ["Unverified record", {...record, adultVerified:false}],
  ["Pending record", {...record, status:"PENDING"}],
  ["Invalid expiry", {...record, validUntil:"invalid"}],
  ["Untrusted verification", record]
];

for (const [name, value] of cases) {
  test(name, () => {
    const result = validateEligibilityRecord({
      uid:"test-user",
      record:value,
      now
    });

    assert.equal(result.allowed,false);
    assert.equal(result.adultVerified,false);
  });
}
