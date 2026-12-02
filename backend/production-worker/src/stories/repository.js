import {
  encodeFields,
  decodeFields
} from "./firestore-codec.js";

import {
  COLLECTIONS,
  DATABASE_CONFIG
} from "./collections.js";

function validateSegment(value) {
  if (typeof value !== "string" ||
      !/^[a-zA-Z0-9_-]{1,150}$/.test(value)) {
    throw new Error("Invalid document path");
  }

  return value;
}

export function createStoryRepository({
  getAccessToken
}) {
  if (DATABASE_CONFIG.projectId !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  const root =
    "https://firestore.googleapis.com/v1/projects/"+
    DATABASE_CONFIG.projectId+
    "/databases/(default)/documents";

  async function request(path,options={}) {
    const token = await getAccessToken();

    if (!token) {
      throw new Error("Database authorization unavailable");
    }

    return fetch(root+path,{
      ...options,
      redirect:"error",
      signal:AbortSignal.timeout(15000),
      headers:{
        "Authorization":"Bearer "+token,
        "Content-Type":"application/json"
      }
    });
  }

  async function read(collection,id) {
    const path =
      "/"+validateSegment(collection)+
      "/"+validateSegment(id);

    const response = await request(path);

    if (response.status===404) return null;

    if (!response.ok) {
      throw new Error("Database read failed");
    }

    const document = await response.json();

    const expectedName =
      "projects/wordii-chat-v2/databases/(default)/documents" +
      path;

    if (document.name !== expectedName) {
      throw new Error("INVALID_DOCUMENT");
    }

    return {
      ...decodeFields(document.fields),
      id
    };
  }

  async function createIfAbsent(
    collection,id,data
  ) {
    if (!DATABASE_CONFIG.liveWritesEnabled) {
      throw new Error("Live database writes disabled");
    }

    const response = await request(
      "/"+validateSegment(collection)+
      "?documentId="+
      encodeURIComponent(validateSegment(id)),
      {
        method:"POST",
        body:JSON.stringify({
          fields:encodeFields(data)
        })
      }
    );

    if (response.status===409) {
      return {created:false};
    }

    if (!response.ok) {
      throw new Error("Database creation failed");
    }

    return {created:true};
  }

  return Object.freeze({

    createViewIfAbsent:record=>
      createIfAbsent(
        COLLECTIONS.views,
        record.id,
        record
      ),

    setLikeState:async record=>{

      if (!DATABASE_CONFIG.liveWritesEnabled) {
        throw new Error("Live database writes disabled");
      }

      if (typeof record.liked !== "boolean" ||
          !/^[a-f0-9]{64}$/.test(record.id)) {
        throw new Error("INVALID_LIKE");
      }

      const path =
        "/"+validateSegment(COLLECTIONS.likes)+
        "/"+validateSegment(record.id);

      const response = await request(path,{
        method:"PATCH",
        body:JSON.stringify({
          fields:encodeFields(record)
        })
      });

      if (!response.ok) {
        throw new Error("LIKE_WRITE_FAILED");
      }

      return {liked:record.liked};
    },


    createStory:async record=>{
      if (
        !record ||
        record.state !== "pending" ||
        record.moderationStatus !== "pending" ||
        !["private","contacts","close_friends"]
          .includes(record.audience) ||
        !Number.isSafeInteger(record.createdAt) ||
        !Number.isSafeInteger(record.expiresAt) ||
        record.expiresAt <= Date.now() ||
        record.expiresAt-record.createdAt !== 86400000
      ) {
        throw new Error("INVALID_STORY_RECORD");
      }

      return createIfAbsent(
        COLLECTIONS.stories,
        record.id,
        record
      );
    },

    readStory:id=>read(COLLECTIONS.stories,id),

    readUser:async uid=>{
      const user = await read("users",uid);

      if (!user ||
          (user.uid !== undefined && user.uid !== uid)) {
        return null;
      }
      return {...user,uid};
    },

    readModeratorPermission:uid=>
      read(COLLECTIONS.moderators,uid),

    readReport:id=>
      read(COLLECTIONS.reports,id),

    createReportIfAbsent:report=>
      createIfAbsent(
        COLLECTIONS.reports,
        report.id,
        report
      ),

    createAuditRecord:record=>
      createIfAbsent(
        COLLECTIONS.audit,
        record.id,
        record
      )
  });
}
