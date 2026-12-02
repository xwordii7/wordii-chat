import { GROUP_CONFIG } from "./config.js";

export function createGroup({

  ownerUid,
  name,
  description=""

}) {

  if(!/^[a-zA-Z0-9_-]{1,128}$/.test(ownerUid || "")) {

    throw new Error("INVALID_OWNER");

  }

  if(typeof name !== "string" ||
     typeof description !== "string") {

    throw new Error("INVALID_GROUP");

  }

  name = name.trim();
  description = description.trim();

  if(!name ||
     name.length > GROUP_CONFIG.maxNameLength ||
     description.length > GROUP_CONFIG.maxDescriptionLength) {

    throw new Error("INVALID_GROUP");

  }

  return {

    id:"grp_"+crypto.randomUUID(),

    type:"group",

    name,

    description,

    photo:null,

    ownerUid,

    admins:[ownerUid],

    members:[ownerUid],

    memberCount:1,

    active:true,

    visibility:"PRIVATE",

    invitePolicy:"ADMINS_ONLY",

    messagePolicy:"ALL_MEMBERS",

    createdAt:Date.now(),

    schemaVersion:2

  };

}
