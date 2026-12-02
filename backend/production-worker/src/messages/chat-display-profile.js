export function buildChatDisplayProfile({

  profile,

  recipientUid,

  visibility

}) {

  const result = {

    recipientUid,

    displayName:"Wordii User",

    avatar:null

  };

  if(!profile || visibility?.allowed !== true) {
    return result;
  }

  if(typeof profile.displayName === "string") {

    result.displayName =
      profile.displayName.trim().slice(0,60)
      || "Wordii User";

  }

  if(
    visibility.showAvatar === true &&
    typeof profile.avatar === "string"
  ) {

    try {

      const url = new URL(profile.avatar);

      if(
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        url.hostname ===
          "firebasestorage.googleapis.com"
      ) {

        result.avatar = url.href;

      }

    } catch {}

  }

  return result;

}
