export function encodeValue(value) {
  if (value === null) {
    return {nullValue:null};
  }

  if (typeof value === "string") {
    return {stringValue:value};
  }

  if (typeof value === "boolean") {
    return {booleanValue:value};
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error("Invalid number");
    }

    return Number.isSafeInteger(value)
      ? {integerValue:String(value)}
      : {doubleValue:value};
  }

  if (Array.isArray(value)) {
    return {
      arrayValue:{
        values:value.map(encodeValue)
      }
    };
  }

  if (typeof value === "object") {
    return {
      mapValue:{
        fields:encodeFields(value)
      }
    };
  }

  throw new Error("Unsupported field type");
}

export function encodeFields(object) {
  return Object.fromEntries(
    Object.entries(object)
      .filter(([,value])=>value!==undefined)
      .map(([key,value])=>[
        key,encodeValue(value)
      ])
  );
}

export function decodeValue(value) {
  if ("nullValue" in value) return null;

  if ("stringValue" in value) {
    return value.stringValue;
  }

  if ("booleanValue" in value) {
    return value.booleanValue;
  }

  if ("integerValue" in value) {
    return Number(value.integerValue);
  }

  if ("doubleValue" in value) {
    return value.doubleValue;
  }

  if ("timestampValue" in value) {
    return Date.parse(value.timestampValue);
  }

  if ("arrayValue" in value) {
    return (value.arrayValue.values || [])
      .map(decodeValue);
  }

  if ("mapValue" in value) {
    return decodeFields(
      value.mapValue.fields || {}
    );
  }

  throw new Error("Unsupported Firestore value");
}

export function decodeFields(fields={}) {
  return Object.fromEntries(
    Object.entries(fields).map(
      ([key,value])=>[key,decodeValue(value)]
    )
  );
}
