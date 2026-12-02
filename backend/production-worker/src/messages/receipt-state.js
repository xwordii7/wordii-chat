const RANK = Object.freeze({

  sent:1,

  delivered:2,

  seen:3

});

export function calculateReceiptTransition({

  currentStatus = "sent",

  requestedStatus

}) {

  if(
    !Object.hasOwn(RANK,currentStatus) ||
    !["delivered","seen"].includes(requestedStatus)
  ) {
    throw new Error("INVALID_RECEIPT_STATE");
  }

  if(
    RANK[requestedStatus] <=
    RANK[currentStatus]
  ) {

    return {

      changed:false,

      status:currentStatus,

      setDeliveredAt:false,

      setSeenAt:false

    };

  }

  return {

    changed:true,

    status:requestedStatus,

    setDeliveredAt:
      currentStatus === "sent",

    setSeenAt:
      requestedStatus === "seen"

  };

}
