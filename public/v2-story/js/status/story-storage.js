import {
  isStoryActive
} from "./story-lifecycle.js?v=287";

import {
  getStoryAccountScope,
  assertStoryScope
} from "./account-scope.js";

const STORE = "stories";
const MAX_STORIES = 20;

async function openDB(scope) {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open(
      "wordii-v2-stories:"+scope,1
    );

    request.onupgradeneeded = ()=>{
      request.result.createObjectStore(STORE,{
        keyPath:"id"
      });
    };

    request.onsuccess = ()=>resolve(request.result);
    request.onerror = ()=>reject(request.error);
  });
}

async function run(scope,mode,action) {
  await assertStoryScope(scope);

  const db = await openDB(scope);

  try {
    await assertStoryScope(scope);

    return await new Promise((resolve,reject)=>{
      const tx = db.transaction(STORE,mode);
      const store = tx.objectStore(STORE);

      let result;

      tx.oncomplete = ()=>resolve(result);
      tx.onerror = ()=>reject(tx.error);
      tx.onabort = ()=>reject(
        tx.error || new Error("Storage cancelled")
      );

      try {
        action(store,value=>{result=value;},tx);
      } catch(error) {
        tx.abort();
        reject(error);
      }
    });
  } finally {
    db.close();
  }
}

export async function cleanupStories() {
  const scope = await getStoryAccountScope();

  await run(scope,"readwrite",store=>{
    const request = store.openCursor();

    request.onsuccess = ()=>{
      const cursor = request.result;

      if (!cursor) return;

      if (!isStoryActive(cursor.value)) {
        cursor.delete();
      }

      cursor.continue();
    };
  });
}

export async function getLocalStories() {
  const scope = await getStoryAccountScope();

  const stories = await run(
    scope,"readwrite",(store,done)=>{
      const active = [];
      const request = store.openCursor();

      request.onsuccess = ()=>{
        const cursor = request.result;

        if (!cursor) {
          done(active);
          return;
        }

        if (isStoryActive(cursor.value)) {
          active.push(cursor.value);
        } else {
          cursor.delete();
        }

        cursor.continue();
      };
    }
  );

  await assertStoryScope(scope);

  return stories.sort(
    (a,b)=>a.createdAt-b.createdAt
  );
}

export async function saveLocalStory(
  story,expectedScope
) {
  const scope = expectedScope ??
    await getStoryAccountScope();

  await assertStoryScope(scope);

  if (!isStoryActive(story)) {
    throw new Error("Invalid story");
  }

  if (!(story.blob instanceof Blob)) {
    throw new Error("Story media missing");
  }

  const type = story.blob.type.split(";")[0];

  const allowed = story.mediaType === "image"
    ? ["image/jpeg","image/png","image/webp"]
    : story.mediaType === "video"
      ? ["video/mp4","video/webm"]
      : [];

  if (!allowed.includes(type)) {
    throw new Error("Unsupported story format");
  }

  if (!story.blob.size ||
      story.blob.size >
        (story.mediaType === "image" ? 10 : 20)
        *1024*1024) {
    throw new Error("Story exceeds 20 MB");
  }

  const record = {
    ...story,
    accountScope:scope,
    audience:"private",
    requestedAudience:story.audience,
    localOnly:true,
    viewed:false,
    displayName:"Your story"
  };

  await run(scope,"readwrite",(store,done,tx)=>{
    const request = store.getAll();

    request.onsuccess = ()=>{
      const active = request.result.filter(
        item=>isStoryActive(item)
      );

      for(const item of request.result) {
        if(!isStoryActive(item)) {
          store.delete(item.id);
        }
      }

      if (active.length >= MAX_STORIES) {
        tx.abort();
        return;
      }

      store.add(record);
      done(record);
    };
  });

  await assertStoryScope(scope);

  return record;
}

export async function deleteLocalStory(id) {
  const scope = await getStoryAccountScope();

  await run(scope,"readwrite",store=>{
    store.delete(id);
  });
}

export async function markLocalStoryViewed(id) {
  const scope = await getStoryAccountScope();

  await run(scope,"readwrite",store=>{
    const request = store.get(id);

    request.onsuccess = ()=>{
      const story = request.result;

      if (story && isStoryActive(story)) {
        story.viewed = true;
        store.put(story);
      }
    };
  });
}
