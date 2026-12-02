import test from "node:test";
import assert from "node:assert/strict";
import { classifyAccount } from "../src/login/account-type.js";

const profile = {
  suspended:false,
  disabled:false,
  deleted:false
};

const adult = {
  acceptedTerms:true,
  acceptedPrivacy:true,
  ageGroup:"adult",
  dob:"1990-01-01"
};

test("New account requires profile",()=>{
  assert.equal(
    classifyAccount(null,null),
    "NEW_ACCOUNT"
  );
});

test("Suspended account denied",()=>{
  assert.equal(
    classifyAccount(
      {...profile,status:"SUSPENDED"},adult
    ),
    "RESTRICTED_ACCOUNT"
  );
});

test("Invalid DOB denied",()=>{
  assert.equal(
    classifyAccount(profile,{...adult,dob:"invalid"}),
    "AGE_VERIFICATION_REQUIRED"
  );
});

test("Missing consent denied",()=>{
  assert.equal(
    classifyAccount(
      profile,{...adult,acceptedPrivacy:false}
    ),
    "CONSENT_REQUIRED"
  );
});

test("Teen classified as requiring consent",()=>{
  assert.equal(
    classifyAccount(
      profile,{...adult,ageGroup:"teen"}
    ),
    "TEEN_CONSENT_REQUIRED"
  );
});

test("Valid adult profile classification",()=>{
  assert.equal(
    classifyAccount(profile,adult),
    "V2_ACCOUNT"
  );
});
