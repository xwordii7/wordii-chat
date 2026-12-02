import { compressProductionStory } from "./production-compress.js";

import { auth, authReady } from "../auth/firebase.js";

import {
 getFirestore,
 collection,
 addDoc,
 serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export async function publishProductionImage({
 blob,
 audienceFields,
 expectedUid
}) {
 await authReady;

 const user = auth.currentUser;

 if (!user || user.isAnonymous || user.uid !== expectedUid) {
  throw new Error("Account verification required.");
 }

 if (!(blob instanceof Blob) ||
     !blob.type.startsWith("image/")) {
  throw new Error("Invalid story image.");
 }

 if (!audienceFields ||
     typeof audienceFields !== "object") {
  throw new Error("Select story privacy first.");
 }

 blob = await compressProductionStory(blob);


 if (!Array.isArray(audienceFields?.viewers) ||
     audienceFields.viewers.length > 100 ||
     typeof audienceFields.close !== "boolean" ||
     audienceFields.viewers.some(
       viewer => typeof viewer !== "string" ||
       !viewer || viewer === expectedUid
     )) {
   throw new Error("INVALID_STORY_AUDIENCE");
 }

 const img = await new Promise((resolve,reject)=>{
  const reader = new FileReader();
  reader.onload = ()=>resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
 });

 if (img.length > 350000) {
  throw new Error("Story image is too large.");
 }

 if (auth.currentUser?.uid !== expectedUid) {
  throw new Error("Account changed.");
 }

 const db = getFirestore(auth.app);

 const ref = await addDoc(
  collection(db,"statuses"),
  {
   viewers: [...new Set(audienceFields.viewers)],
    close: audienceFields.close,
   ownerUid:user.uid,
   img,
   createdAt:serverTimestamp()
  }
 );

 return ref.id;
}
