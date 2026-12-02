import {
  prepareProfileImage
} from "./storage.js";

export function openEditProfile(
  profile,onSave
) {
  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";

  dialog.innerHTML = `
    <h2>Edit profile</h2>

    <label>Profile photo</label>
    <input type="file" id="editAvatar"
      accept="image/jpeg,image/png,image/webp">

    <label>Profile banner</label>
    <input type="file" id="editBanner"
      accept="image/jpeg,image/png,image/webp">

    <label>Display name</label>
    <input id="editName" maxlength="50">

    <label>Bio</label>
    <textarea id="editBio"
      maxlength="160"></textarea>

    <p class="edit-status"
      aria-live="polite"></p>

    <button class="profile-action" id="saveEdit">
      Save changes
    </button>

    <button class="profile-action" id="cancelEdit">
      Cancel
    </button>
  `;

  const find = s=>dialog.querySelector(s);

  find("#editName").value = profile.displayName;
  find("#editBio").value = profile.bio;

  find("#saveEdit").onclick = async ()=>{
    const button = find("#saveEdit");

    if (button.disabled) return;

    const displayName =
      find("#editName").value.trim();

    if (!displayName) {
      find(".edit-status").textContent =
        "Enter your display name.";
      return;
    }

    button.disabled = true;
    find("#cancelEdit").disabled = true;

    try {
      const next = {
        ...profile,
        displayName,
        bio:find("#editBio").value.trim()
      };

      const avatar =
        find("#editAvatar").files[0];

      const banner =
        find("#editBanner").files[0];

      if (avatar) {
        next.avatar =
          await prepareProfileImage(avatar,400);
      }

      if (banner) {
        next.banner =
          await prepareProfileImage(banner,1000);
      }

      await onSave(next);

      dialog.close();

    } catch(error) {
      find(".edit-status").textContent =
        error.message;

    } finally {
      button.disabled = false;
      find("#cancelEdit").disabled = false;
    }
  };

  find("#cancelEdit").onclick =
    ()=>dialog.close();

  dialog.addEventListener("cancel",event=>{
    if (find("#saveEdit").disabled) {
      event.preventDefault();
    }
  });

  dialog.addEventListener(
    "close",()=>dialog.remove(),{once:true}
  );

  document.body.append(dialog);
  dialog.showModal();
}
