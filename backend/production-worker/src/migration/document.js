import {
  privacyDefaults
} from "../activation.js";

export function buildPrivateProfile(data) {

  const string = value => ({
    stringValue:value
  });

  const bool = value => ({
    booleanValue:value
  });

  return {

    firstName:string(data.firstName),

    surname:string(data.surname),

    dob:string(data.dob),

    gender:data.gender
      ? string(data.gender)
      : {nullValue:null},

    ageGroup:string(data.ageGroup),

    acceptedTerms:bool(true),

    acceptedPrivacy:bool(true),

    migratedFromLegacy:bool(true),

    privacy:{
      mapValue:{
        fields:Object.fromEntries(
          Object.entries(privacyDefaults()).map(
            ([key,value])=>[key,bool(value)]
          )
        )
      }
    }

  };

}
