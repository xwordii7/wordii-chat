export function buildContactRequestQuery({
  authenticatedUid,
  direction,
  limit = 20,
  now = Date.now()
}) {

  if (
    typeof authenticatedUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(authenticatedUid) ||
    /^__.*__$/.test(authenticatedUid) ||
    !["incoming","outgoing"].includes(direction) ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 20 ||
    !Number.isSafeInteger(now) ||
    now <= 0
  ) {
    throw new Error("INVALID_CONTACT_QUERY");
  }

  const field = direction === "incoming"
    ? "recipientUid"
    : "senderUid";

  return {
    structuredQuery:{
      from:[
        {collectionId:"v2ContactRequests"}
      ],

      where:{
        compositeFilter:{
          op:"AND",
          filters:[
            {
              fieldFilter:{
                field:{fieldPath:field},
                op:"EQUAL",
                value:{stringValue:authenticatedUid}
              }
            },
            {
              fieldFilter:{
                field:{fieldPath:"status"},
                op:"EQUAL",
                value:{stringValue:"PENDING"}
              }
            },
            {
              fieldFilter:{
                field:{fieldPath:"expiresAt"},
                op:"GREATER_THAN",
                value:{integerValue:String(now)}
              }
            }
          ]
        }
      },

      orderBy:[
        {
          field:{fieldPath:"expiresAt"},
          direction:"DESCENDING"
        },
        {
          field:{fieldPath:"__name__"},
          direction:"DESCENDING"
        }
      ],

      limit:limit+1
    }
  };
}
