import test from "node:test";
import assert from "node:assert/strict";

import {
  reserveSearchQuota
} from "../src/contacts/search-quota-service.js";

function fixture(overrides = {}) {

  let stored = null;

  return {
    get stored() {
      return stored;
    },

    async transaction(operation) {

      return operation({

        async readSafetyContext(uid) {
          return {
            uid,
            eligible:true,
            suspended:false,
            ageGroup:"adult",
            ...overrides
          };
        },

        async readSearchQuota() {
          return stored;
        },

        async saveSearchQuota(uid,record) {
          stored = record;
        }
      });
    }
  };
}

test("Eligible account reserves quota",async()=>{

  const database = fixture();

  await reserveSearchQuota({
    database,
    authenticatedUid:"test_account"
  });

  assert.equal(
    database.stored.uid,
    "test_account"
  );

  assert.equal(
    database.stored.history.length,1
  );
});

test("Rapid repeated search denied",async()=>{

  const database = fixture();

  const options = {
    database,
    authenticatedUid:"test_account"
  };

  await reserveSearchQuota(options);

  await assert.rejects(
    reserveSearchQuota(options)
  );

  assert.equal(
    database.stored.history.length,1
  );
});

test("Suspended account denied",async()=>{

  const database = fixture({
    suspended:true
  });

  await assert.rejects(
    reserveSearchQuota({
      database,
      authenticatedUid:"test_account"
    })
  );

  assert.equal(database.stored,null);
});

test("Ineligible account denied",async()=>{

  const database = fixture({
    eligible:false
  });

  await assert.rejects(
    reserveSearchQuota({
      database,
      authenticatedUid:"test_account"
    })
  );
});

test("Unverified age eligibility denied",async()=>{

  const database = fixture({
    ageGroup:"unknown"
  });

  await assert.rejects(
    reserveSearchQuota({
      database,
      authenticatedUid:"test_account"
    })
  );
});

test("Mismatched identity denied",async()=>{

  const database = fixture({
    uid:"different_account"
  });

  await assert.rejects(
    reserveSearchQuota({
      database,
      authenticatedUid:"test_account"
    })
  );
});
