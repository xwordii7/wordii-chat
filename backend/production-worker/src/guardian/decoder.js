export function decodeConsentRecord(document) {

  if(!document) return null;

  if(!document.fields) {
    throw new Error("INVALID_DOCUMENT");
  }

  const record = Object.create(null);

  for(const [key,value] of Object.entries(
    document.fields
  )) {

    if("stringValue" in value) {

      record[key] = value.stringValue;

    } else if("booleanValue" in value) {

      record[key] = value.booleanValue;

    } else if("integerValue" in value) {

      const number = Number(value.integerValue);

      if(!Number.isSafeInteger(number)) {
        throw new Error("INVALID_INTEGER");
      }

      record[key] = number;

    } else if("nullValue" in value) {

      record[key] = null;

    } else {

      throw new Error("INVALID_FIELD_TYPE");

    }

  }

  return record;

}
