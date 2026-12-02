export function decodeValue(value,depth=0) {

  if(!value || depth > 10) {
    throw new Error("INVALID_FIRESTORE_VALUE");
  }

  if("stringValue" in value) {
    return value.stringValue;
  }

  if("booleanValue" in value) {
    return value.booleanValue;
  }

  if("integerValue" in value) {

    const number = Number(value.integerValue);

    if(!Number.isSafeInteger(number)) {
      throw new Error("INVALID_INTEGER");
    }

    return number;

  }

  if("timestampValue" in value) {

    const time = Date.parse(value.timestampValue);

    if(!Number.isFinite(time)) {
      throw new Error("INVALID_TIMESTAMP");
    }

    return time;

  }

  if("nullValue" in value) {
    return null;
  }

  if("arrayValue" in value) {

    return (value.arrayValue.values || [])
      .map(item=>decodeValue(item,depth+1));

  }

  if("mapValue" in value) {

    return decodeFields(
      value.mapValue.fields || {},
      depth+1
    );

  }

  throw new Error("UNSUPPORTED_FIRESTORE_VALUE");

}

export function decodeFields(fields,depth=0) {

  const result = Object.create(null);

  for(const [key,value] of Object.entries(fields)) {

    result[key] = decodeValue(value,depth);

  }

  return result;

}

export function decodeDocument(document) {

  if(!document?.fields) {
    throw new Error("INVALID_DOCUMENT");
  }

  return decodeFields(document.fields);

}
