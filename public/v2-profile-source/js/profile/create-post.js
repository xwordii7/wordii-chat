import {
  prepareProfileImage
} from "./storage.js";

export function openCreatePost(onPublish) {
  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";

  dialog.innerHTML = `
    <h2>Create post</h2>

    <textarea id="postCaption"
      maxlength="1000"
      placeholder="What's on your mind?">
    </textarea>

    <label>Add photo (optional)</label>

    <input id="postPhoto" type="file"
      accept="image/jpeg,image/png,image/webp">

    <p>Audience: Only me · Local preview</p>

    <p id="postStatus" aria-live="polite"></p>

    <button class="profile-action" id="publishPost">
      Save post
    </button>

    <button class="profile-action" id="cancelPost">
      Cancel
    </button>
  `;

  const find = s=>dialog.querySelector(s);

  find("#publishPost").onclick = async ()=>{
    const button = find("#publishPost");

    if (button.disabled) return;

    const text =
      find("#postCaption").value.trim();

    const file =
      find("#postPhoto").files[0];

    if (!text && !file) {
      find("#postStatus").textContent =
        "Add some text or a photo.";
      return;
    }

    button.disabled = true;
    find("#cancelPost").disabled = true;

    try {
      const image = file
        ? await prepareProfileImage(file,1000)
        : null;

      await onPublish({
        id:crypto.randomUUID(),
        text,
        image,
        audience:"private",
        localOnly:true,
        createdAt:Date.now()
      });

      dialog.close();

    } catch(error) {
      find("#postStatus").textContent =
        error.message;

    } finally {
      button.disabled = false;
      find("#cancelPost").disabled = false;
    }
  };

  find("#cancelPost").onclick =
    ()=>dialog.close();

  dialog.addEventListener("cancel",event=>{
    if (find("#publishPost").disabled) {
      event.preventDefault();
    }
  });

  dialog.addEventListener(
    "close",()=>dialog.remove(),{once:true}
  );

  document.body.append(dialog);
  dialog.showModal();
}
