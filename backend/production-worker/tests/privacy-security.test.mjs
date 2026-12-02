import test from "node:test";
import assert from "node:assert/strict";

import {
  validatePrivacyUpdate
} from "../src/account-security/privacy.js";

test("Private by default",()=>{

  const result = validatePrivacyUpdate({
    current:null,
    changes:{},
    ageGroup:"adult"
  });

  assert.equal(result.isPublic,false);
  assert.equal(result.allowContactRequests,false);
});

test("Existing privacy preserved",()=>{

  const result = validatePrivacyUpdate({
    current:{showOnline:true},
    changes:{readReceipts:false},
    ageGroup:"adult"
  });

  assert.equal(result.showOnline,true);
});

test("Teen protections cannot be disabled",()=>{

  const result = validatePrivacyUpdate({
    current:{isPublic:true},
    changes:{
      isPublic:true,
      allowContactRequests:true
    },
    ageGroup:"teen"
  });

  assert.equal(result.isPublic,false);
  assert.equal(result.allowContactRequests,false);
});

test("Unknown age rejected",()=>{

  assert.throws(()=>validatePrivacyUpdate({
    changes:{},
    ageGroup:"unknown"
  }));
});

test("Location disclosure rejected",()=>{

  assert.throws(()=>validatePrivacyUpdate({
    changes:{showLocation:true},
    ageGroup:"adult"
  }));
});

test("DOB disclosure rejected",()=>{

  assert.throws(()=>validatePrivacyUpdate({
    changes:{showDOB:true},
    ageGroup:"adult"
  }));
});

test("Invalid field rejected",()=>{

  assert.throws(()=>validatePrivacyUpdate({
    changes:{admin:true},
    ageGroup:"adult"
  }));
});
