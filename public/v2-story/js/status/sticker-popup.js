import { icon } from "./icons.js?v=199";

export function stickerPopup(type) {
  return new Promise(resolve => {

    const settings = {
      Mention: {
        title:"Add mention",
        description:"Enter a username for your story.",
        placeholder:"Username",
        symbol:"@"
      },
      Location: {
        title:"Add location",
        description:"Enter a place name.",
        placeholder:"Place name",
        symbol:""
      },
      Hashtag: {
        title:"Add hashtag",
        description:"Add a topic to your story.",
        placeholder:"Hashtag",
        symbol:"#"
      }
    };

    const config = settings[type];
    if(!config) {
      resolve(null);
      return;
    }

    const dialog = document.createElement("dialog");
    dialog.className = "wordii-sticker-popup";

    dialog.innerHTML = `
      <form class="popup-form">

        <div class="popup-top">
          <div class="popup-symbol"></div>

          <button type="button"
            class="popup-close"
            aria-label="Close">
            ${icon("close")}
          </button>
        </div>

        <h2></h2>
        <p></p>

        <div class="popup-input">
          <span></span>
          <input maxlength="80"
            autocomplete="off"
            required>
        </div>

        <div class="popup-buttons">
          <button type="button"
            class="popup-cancel">Cancel</button>

          <button type="submit"
            class="popup-add">
            ${icon("check")}
            Add sticker
          </button>
        </div>

      </form>
    `;

    dialog.querySelector("h2").textContent =
      config.title;

    dialog.querySelector("p").textContent =
      config.description;

    dialog.querySelector(".popup-symbol").textContent =
      config.symbol || "⌖";

    dialog.querySelector(".popup-input span").textContent =
      config.symbol;

    const input = dialog.querySelector("input");

    input.placeholder = config.placeholder;

    let result = null;

    dialog.querySelector(".popup-form").onsubmit = e => {
      e.preventDefault();

      const value = input.value.trim();

      if(!value) {
        input.focus();
        return;
      }

      result = value;
      dialog.close();
    };

    dialog.querySelector(".popup-close").onclick =
      () => dialog.close();

    dialog.querySelector(".popup-cancel").onclick =
      () => dialog.close();

    dialog.addEventListener("click",e => {
      if(e.target !== dialog) return;

      const r = dialog.getBoundingClientRect();

      if(e.clientX < r.left ||
         e.clientX > r.right ||
         e.clientY < r.top ||
         e.clientY > r.bottom) {
        dialog.close();
      }
    });

    dialog.addEventListener("close",() => {
      dialog.remove();
      resolve(result);
    },{once:true});

    document.body.append(dialog);
    dialog.showModal();
    input.focus();
  });
}
