import {
  buildPrivateProfile
} from "./document.js";

export function buildMigrationWrites(
  project,uid,data
) {

  if(
    typeof uid !== "string" ||
    !uid ||
    uid.length > 128 ||
    uid.includes("/") ||
    uid === "." ||
    uid === ".."
  ) {
    throw new Error("INVALID_ACCOUNT");
  }

  if(data.ageGroup !== "adult") {
    throw new Error("CONSENT_REQUIRED");
  }

  const root =
    `projects/${project}` +
    `/databases/(default)/documents`;

  return [

    {
      update:{
        name:`${root}/privateProfiles/${uid}`,
        fields:buildPrivateProfile(data)
      },

      currentDocument:{
        exists:false
      },

      updateTransforms:[
        {
          fieldPath:"createdAt",
          setToServerValue:"REQUEST_TIME"
        },
        {
          fieldPath:"migratedAt",
          setToServerValue:"REQUEST_TIME"
        }
      ]

    }

  ];

}
