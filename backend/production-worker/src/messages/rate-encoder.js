export function encodeRateRecord(uid,history) {

  if(
    typeof uid !== "string" ||
    !uid ||
    !Array.isArray(history) ||
    history.length > 300 ||
    history.some(value=>
      !Number.isSafeInteger(value) ||
      value < 0
    )
  ) {
    throw new Error("INVALID_RATE_RECORD");
  }

  return {

    uid:{
      stringValue:uid
    },

    history:{

      arrayValue:{

        values:history.map(value=>({

          integerValue:String(value)

        }))

      }

    },

    schemaVersion:{
      integerValue:"2"
    }

  };

}
