export function encodeConsentRecord(record) {

  const fields = {};

  for(const [key,value] of Object.entries(record)) {

    if(value === null) {

      fields[key] = {
        nullValue:null
      };

    } else if(typeof value === "string") {

      fields[key] = {
        stringValue:value
      };

    } else if(typeof value === "boolean") {

      fields[key] = {
        booleanValue:value
      };

    } else if(Number.isSafeInteger(value)) {

      fields[key] = {
        integerValue:String(value)
      };

    } else {

      throw new Error("INVALID_RECORD_FIELD");

    }

  }

  return fields;

}
