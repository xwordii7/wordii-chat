import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence
} from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { firebaseConfig } from "../../firebase-config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const authReady =
  setPersistence(auth, browserLocalPersistence)
    .catch(()=>{
      console.warn("Local auth persistence unavailable");
    });

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const db = getFirestore(app);
