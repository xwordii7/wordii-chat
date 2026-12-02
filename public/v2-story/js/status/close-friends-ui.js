import {
  getCloseFriends,
  saveCloseFriends,
  isEligibleContact
} from "./close-friends.js";

export async function openCloseFriends(
  approvedContacts=[]
) {
  if (document.getElementById("closeFriendsDialog")) {
    return;
  }

  const contacts = approvedContacts.filter(
    isEligibleContact
  );

  const eligible = new Set(
    contacts.map(contact=>contact.uid)
  );

  const selected = new Set(
    (await getCloseFriends())
      .filter(uid=>eligible.has(uid))
  );

  const dialog = document.createElement("dialog");

  dialog.id = "closeFriendsDialog";
  dialog.className = "close-friends-dialog";

  dialog.innerHTML = `
    <header>
      <strong>Close friends</strong>
      <button data-close aria-label="Close">✕</button>
    </header>

    <p>Choose approved contacts for your
       Close Friends stories.</p>

    <input type="search"
      placeholder="Search contacts..."
      maxlength="80">

    <div class="friends-count"></div>
    <div class="friends-list"></div>
    <p class="friends-notice"></p>

    <button data-done>Done</button>
  `;

  const $ = selector=>dialog.querySelector(selector);

  function render() {
    const query = $("input").value.toLowerCase();
    const list = $(".friends-list");

    list.replaceChildren();

    $(".friends-count").textContent =
      selected.size+" selected";

    if (!contacts.length) {
      list.textContent =
        "Approved contacts are not connected yet.";
      return;
    }

    contacts.filter(contact=>
      (contact.displayName || "")
        .toLowerCase().includes(query) ||
      (contact.username || "")
        .toLowerCase().includes(query)
    ).forEach(contact=>{
      const row = document.createElement("label");
      row.className = "friend-row";

      const avatar = document.createElement("span");
      avatar.className = "friend-avatar";

      avatar.textContent =
        (contact.displayName || "W")
          .charAt(0).toUpperCase();

      const name = document.createElement("span");
      name.className = "friend-name";
      name.textContent =
        contact.displayName || contact.username || "Contact";

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = selected.has(contact.uid);

      check.onchange = ()=>{
        if (check.checked) {
          if (selected.size >= 100) {
            check.checked = false;
            return;
          }

          selected.add(contact.uid);
        } else {
          selected.delete(contact.uid);
        }

        $(".friends-count").textContent =
          selected.size+" selected";
      };

      row.append(avatar,name,check);
      list.append(row);
    });
  }

  $("input").oninput = render;

  $("[data-close]").onclick = ()=>dialog.close();

  $("[data-done]").onclick = async ()=>{
    if (!contacts.length) {
      dialog.close();
      return;
    }

    try {
      await saveCloseFriends(
        [...selected],contacts
      );

      dialog.close();
    } catch(error) {
      $(".friends-notice").textContent =
        error.message || "Unable to save";
    }
  };

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();

  render();
}
