export const MESSAGE_DATABASE = Object.freeze({

  enabled:false,

  requireReadWriteTransaction:true,

  requireAtomicCommit:true,

  requireCreateOnlyMessages:true,

  requireSafetyContext:true,

  requireTrustedRelationships:true,

  requireIdempotency:true,

  requireRateLimit:true,

  requireServerTimestamp:true,

  allowProductionWrites:false,

  transactionTimeoutMs:15000

});
