import {
  loadBlockedAccounts,
  updateBlockState
} from "../account-security/block-controller.js";

export async function openBlockedAccounts() {
  const dialog = document.createElement("dialog");

  dialog.className =
    "settings-dialog settings-fullscreen";

  const back = document.createElement("button");
  back.textContent = "← Back";
  back.onclick = () => dialog.close();

  const title = document.createElement("h2");
  title.textContent = "Blocked accounts";

  const info = document.createElement("p");
  info.textContent =
    "Manage accounts you have blocked.";

  const list = document.createElement("div");
  list.className = "blocked-list";

  dialog.append(back,title,info,list);

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();

  async function refresh() {
    list.textContent = "Loading accounts...";

    try {
      const accounts = await loadBlockedAccounts();

      list.replaceChildren();

      if (!accounts.length) {
        list.textContent = "No blocked accounts";
        return;
      }

      for (const account of accounts) {
        const row = document.createElement("div");
        row.className = "blocked-account-row";

        const name = document.createElement("span");
        name.textContent =
          account.displayName ||
          account.username ||
          account.uid;

        const button = document.createElement("button");
        button.textContent = "Unblock";

        button.onclick = async () => {
          if (!confirm("Unblock this account?")) return;

          button.disabled = true;
          button.textContent = "Please wait...";

          try {
            await updateBlockState(account.uid,false);
            await refresh();
          } catch {
            button.disabled = false;
            button.textContent = "Unblock";
            alert("Unable to unblock account.");
          }
        };

        row.append(name,button);
        list.append(row);
      }
    } catch {
      list.textContent =
        "Blocked accounts service is not available yet.";
    }
  }

  await refresh();
}
