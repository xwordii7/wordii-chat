import { openCloseFriends } from "./close-friends-ui.js?v=309";
import { icon } from "./icons.js?v=199";
import { STORY_CONFIG } from "./story-config.js";

let audience = STORY_CONFIG.defaultAudience;

export function getStoryAudience() {
  return audience;
}

export function resetAudience() {
  audience = STORY_CONFIG.defaultAudience;
}

export function openAudiencePopup(onContinue) {
  if (document.getElementById("audienceDialog")) return;

  let selected = audience;

  const dialog = document.createElement("dialog");
  dialog.id = "audienceDialog";
  dialog.className = "audience-dialog";

  dialog.innerHTML = `
    <header class="audience-header">
      <strong>Share your story</strong>
      <button data-close aria-label="Close">
        ${icon("close")}
      </button>
    </header>

    <p>Who can see your story?</p>

    <div class="audience-options"></div>
    <button data-manage-friends
      class="manage-friends-button">
      Manage close friends
    </button>


    <div class="audience-expiry">
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3 2"/>
      </svg>
      Your story expires after 24 hours.
    </div>

    <p class="audience-notice">
      Local preview. Nothing will be uploaded.
    </p>

    <button class="audience-share">
      Continue ${icon("arrow")}
    </button>
  `;

  const options = [
    {
      id:"contacts",
      title:"My contacts",
      description:"Approved contacts only",
      symbol:"user"
    },
    {
      id:"close_friends",
      title:"Close friends",
      description:"Selected approved contacts",
      symbol:"star"
    },
    {
      id:"private",
      title:"Only me",
      description:"Keep your story private",
      symbol:"user"
    }
  ];

  const container =
    dialog.querySelector(".audience-options");

  function update() {
    container.querySelectorAll("button")
      .forEach(button=>{
        const active =
          button.dataset.audience === selected;

        button.classList.toggle("selected",active);

        button.setAttribute(
          "aria-pressed",String(active)
        );
      });
  }

  options.forEach(option=>{
    const button = document.createElement("button");

    button.className = "audience-option";
    button.dataset.audience = option.id;

    button.innerHTML = `
      <span class="audience-icon">
        ${icon(option.symbol)}
      </span>

      <span class="audience-label">
        <strong>${option.title}</strong>
        <small>${option.description}</small>
      </span>

      <span class="audience-radio">
        ${icon("check")}
      </span>
    `;

    button.onclick = ()=>{
      selected = option.id;
      update();
    };

    container.append(button);
  });

  dialog.querySelector("[data-close]").onclick =
    ()=>dialog.close();

  dialog.querySelector(".audience-share").onclick =
    ()=>{
      audience = selected;
      dialog.close();
      onContinue?.(audience);
    };

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});


  dialog.querySelector("[data-manage-friends]")
    .onclick = ()=>openCloseFriends([]);

  document.body.append(dialog);
  dialog.showModal();

  update();
}
