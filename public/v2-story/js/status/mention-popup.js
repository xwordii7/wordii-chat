import { icon } from "./icons.js?v=199";
import { searchMention } from "./mention-api.js";

export function openMentionPopup() {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.className = "mention-dialog";

    dialog.innerHTML = `
      <header class="mention-header">
        <strong>Mention someone</strong>
        <button data-close aria-label="Close">
          ${icon("close")}
        </button>
      </header>

      <form class="mention-search">
        <span>@</span>
        <input maxlength="24"
          placeholder="Search username"
          autocomplete="off"
          required>
        <button type="submit">Search</button>
      </form>

      <div class="mention-results"></div>

      <footer class="mention-footer">
        Only eligible contacts can be mentioned.
      </footer>
    `;

    const results = dialog.querySelector(".mention-results");
    const input = dialog.querySelector("input");
    const form = dialog.querySelector("form");

    let selected = null;
    let busy = false;

    results.textContent = "Enter a username to find an account.";

    form.onsubmit = async event => {
      event.preventDefault();

      if (busy) return;
      busy = true;

      results.textContent = "Searching...";

      try {
        const accounts = await searchMention(input.value);

        results.replaceChildren();

        if (!accounts.length) {
          results.textContent = "No eligible account found.";
        }

        accounts.forEach(account => {
          const row = document.createElement("button");
          row.type = "button";
          row.className = "mention-account";

          const avatar = document.createElement("div");
          avatar.className = "mention-avatar";
          avatar.textContent =
            (account.displayName || account.username)
            .replace(/^@/,"").charAt(0).toUpperCase();

          const info = document.createElement("div");
          info.className = "mention-info";

          const name = document.createElement("strong");
          name.textContent =
            account.displayName || account.username;

          const username = document.createElement("small");
          username.textContent =
            "@" + account.username.replace(/^@/,"");

          const action = document.createElement("span");
          action.className = "mention-action";
          action.textContent = "Mention";

          info.append(name, username);
          row.append(avatar, info, action);

          row.onclick = () => {
            selected = account;
            dialog.close();
          };

          results.append(row);
        });

      } catch (error) {
        results.textContent = error.message;
      } finally {
        busy = false;
      }
    };

    dialog.querySelector("[data-close]").onclick =
      () => dialog.close();

    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(selected);
    }, {once:true});

    document.body.append(dialog);
    dialog.showModal();
  });
}
