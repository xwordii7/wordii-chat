export const DELETION_STATES = Object.freeze({

  REQUESTED: "REQUESTED",

  VERIFIED: "VERIFIED",

  SCHEDULED: "SCHEDULED",

  PROCESSING: "PROCESSING",

  COMPLETED: "COMPLETED",

  CANCELLED: "CANCELLED",

  FAILED: "FAILED"

});

const transitions = Object.freeze({

  REQUESTED: ["VERIFIED", "CANCELLED"],

  VERIFIED: ["SCHEDULED", "CANCELLED"],

  SCHEDULED: ["PROCESSING", "CANCELLED"],

  PROCESSING: ["COMPLETED", "FAILED"],

  FAILED: ["SCHEDULED"],

  COMPLETED: [],

  CANCELLED: []

});

export function canTransitionDeletion(from, to) {

  return Object.hasOwn(transitions, from) &&
    transitions[from].includes(to);

}

export function getDeletionReadiness() {

  return Object.freeze({

    enabled: false,

    requireVerifiedAccount: true,

    requireRecentAuthentication: true,

    requireServerAuthorization: true,

    requireDataInventory: true,

    allowClientDirectDeletion: false

  });

}
