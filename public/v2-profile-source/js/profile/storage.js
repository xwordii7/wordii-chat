import {
  getStoryAccountScope
} from "../status/account-scope.js";

const DEFAULT_PROFILE = Object.freeze({
  displayName:"Wordii User",
  bio:"Chat. Connect. Express.",
  avatar:null,
  banner:null
});

export async function openProfileStorage() {
  const scope = await getStoryAccountScope();

  const key = "wordii-v2-profile:"+scope;

  async function verifyScope() {
    if (await getStoryAccountScope()!==scope) {
      throw new Error("Account changed");
    }
  }

  async function read() {
    await verifyScope();

    try {
      const data = JSON.parse(
        localStorage.getItem(key)||"{}"
      );

      return {
        profile:{
          ...DEFAULT_PROFILE,
          ...data.profile
        },
        posts:Array.isArray(data.posts)
          ? data.posts : []
      };

    } catch {
      return {
        profile:{...DEFAULT_PROFILE},
        posts:[]
      };
    }
  }

  async function save(data) {
    await verifyScope();

    localStorage.setItem(
      key,JSON.stringify(data)
    );
  }

  return {read,save,verifyScope};
}

export async function prepareProfileImage(
  file,maxSize=1000
) {
  if (!file ||
      ![
        "image/jpeg",
        "image/png",
        "image/webp"
      ].includes(file.type) ||
      !file.size ||
      file.size>10*1024*1024) {
    throw new Error("Choose a supported image under 10 MB");
  }

  const bitmap = await createImageBitmap(file);

  try {
    const scale = Math.min(
      1,maxSize/Math.max(
        bitmap.width,bitmap.height
      )
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(
      1,Math.round(bitmap.width*scale)
    );

    canvas.height = Math.max(
      1,Math.round(bitmap.height*scale)
    );

    canvas.getContext("2d")
      .drawImage(
        bitmap,0,0,
        canvas.width,canvas.height
      );

    return canvas.toDataURL("image/jpeg",0.75);

  } finally {
    bitmap.close();
  }
}
