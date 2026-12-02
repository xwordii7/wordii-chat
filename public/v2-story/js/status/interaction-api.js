import { auth } from "../auth/firebase.js";

import {
  STORY_INTERACTIONS
} from "./interaction-config.js";

async function call(path,payload) {
  const config = STORY_INTERACTIONS;

  if (!config.liveEnabled || !config.apiBase) {
    throw new Error(
      "Live story interactions are not connected."
    );
  }

  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || user.emailVerified !== true) {
    throw new Error("Please sign in.");
  }

  const token = await user.getIdToken(true);

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("Account changed");
  }

  const response = await fetch(
    config.apiBase+path,{
      method:"POST",
      redirect:"error",
      credentials:"omit",
      signal:AbortSignal.timeout(15000),
      headers:{
        "Authorization":"Bearer "+token,
        "Content-Type":"application/json"
      },
      body:JSON.stringify(payload),
      cache:"no-store"
    }
  );

  if (!response.ok) {
    throw new Error("Story interaction failed.");
  }

  const result = await response.json();

  if (auth.currentUser?.uid!==user.uid) {
    throw new Error("Account changed.");
  }

  return result;
}

export const recordView = storyId=>
  call("/stories/view",{storyId});

export const setLike = (storyId,liked)=>
  call("/stories/like",{storyId,liked});

export const sendReply = (storyId,text,requestId)=>
  call("/stories/reply",{
    storyId,text,requestId
  });

export const loadViewers = (storyId,cursor=null)=>
  call("/stories/viewers",{
    storyId,cursor
  });
