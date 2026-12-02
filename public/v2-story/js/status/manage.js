import { icon } from "./icons.js?v=199";

import {
  getLocalStories,
  deleteLocalStory,
  markLocalStoryViewed
} from "./story-storage.js?v=294";

import {
  openStoryViewer
} from "./viewer.js?v=291";

export async function openStoryManager({
  onChange=()=>{}
} = {}) {

  if (document.getElementById("storyManager")) return;

  const dialog = document.createElement("dialog");

  dialog.id = "storyManager";
  dialog.className = "story-manager";

  dialog.innerHTML = `
    <header class="manager-header">
      <button data-back aria-label="Back">
        ${icon("close")}
      </button>
      <strong>My status</strong>
      <button data-add aria-label="Add story">
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </button>
    </header>

    <div class="manager-count"></div>
    <div class="manager-list"></div>

    <div class="manager-info">
      Stories expire after 24 hours.
    </div>

    <div class="manager-notice"
      aria-live="polite"></div>
  `;

  const $ = selector => dialog.querySelector(selector);

  let urls = [];
  let closed = false;
  let renderVersion = 0;

  function releaseUrls() {
    urls.forEach(url=>URL.revokeObjectURL(url));
    urls = [];
  }

  async function refresh() {
    const version = ++renderVersion;

    try {
      const stories = await getLocalStories();

      if (closed || version !== renderVersion) return;

      releaseUrls();

      $(".manager-count").textContent =
        "Active stories · "+stories.length;

      const list = $(".manager-list");

      list.replaceChildren();

      if (!stories.length) {
        const empty = document.createElement("p");
        empty.textContent = "No active stories";
        list.append(empty);
        return;
      }

      stories.forEach((story,index)=>{
        const row = document.createElement("div");
        row.className = "manager-row";

        const thumb = document.createElement("button");
        thumb.className = "manager-thumb";

        if (story.mediaType === "image") {
          const url = URL.createObjectURL(story.blob);
          urls.push(url);

          const image = document.createElement("img");
          image.src = url;
          image.alt = "Story "+(index+1);
          thumb.append(image);
        } else {
          thumb.innerHTML = icon("video");
        }

        const details = document.createElement("button");
        details.className = "manager-details";

        const title = document.createElement("strong");
        title.textContent = "Story "+(index+1);

        const time = document.createElement("small");

        const minutes = Math.max(0,
          Math.floor((Date.now()-story.createdAt)/60000)
        );

        time.textContent =
          minutes < 1 ? "Just now" :
          minutes < 60 ? minutes+"m ago" :
          Math.floor(minutes/60)+"h ago";

        const privacy = document.createElement("small");
        privacy.textContent = "Only me · Local story";

        details.append(title,time,privacy);

        function view() {
          openStoryViewer([story],{
            onView:item=>{
              markLocalStoryViewed(item.id)
                .catch(()=>{});
            }
          });
        }

        thumb.onclick = view;
        details.onclick = view;

        const menu = document.createElement("button");
        menu.className = "manager-menu";

        menu.setAttribute(
          "aria-label","Story options"
        );

        menu.innerHTML = `
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="1.8"/>
            <circle cx="12" cy="12" r="1.8"/>
            <circle cx="12" cy="19" r="1.8"/>
          </svg>
        `;

        menu.onclick = ()=>{
          openStoryOptions(story,async ()=>{
            await refresh();
            await onChange();
          });
        };

        row.append(thumb,details,menu);
        list.append(row);
      });

    } catch {
      $(".manager-notice").textContent =
        "Unable to load saved stories.";
    }
  }

  $("[data-back]").onclick = ()=>dialog.close();

  $("[data-add]").onclick = ()=>{
    location.href = new URL(
      "../../pages/status/index.html",
      import.meta.url
    ).href;
  };

  const timer = setInterval(refresh,60000);

  dialog.addEventListener("close",()=>{
    closed = true;
    clearInterval(timer);
    releaseUrls();
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();

  await refresh();
}

function openStoryOptions(story,onChange) {
  if (document.getElementById("storyOptions")) return;

  const dialog = document.createElement("dialog");

  dialog.id = "storyOptions";
  dialog.className = "story-options";

  dialog.innerHTML = `
    <h3>Story options</h3>

    <button data-viewers>
      ${icon("user")} Viewers
    </button>

    <button data-delete class="danger">
      ${icon("trash")} Delete story
    </button>

    <button data-cancel>Cancel</button>

    <p class="options-notice"
      aria-live="polite"></p>
  `;

  dialog.querySelector("[data-viewers]").onclick = ()=>{
    dialog.close();
    openViewerList();
  };

  dialog.querySelector("[data-delete]").onclick = ()=>{
    dialog.close();
    openDeleteConfirmation(story,onChange);
  };

  dialog.querySelector("[data-cancel]").onclick =
    ()=>dialog.close();

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();
}

function openDeleteConfirmation(story,onChange) {
  const dialog = document.createElement("dialog");
  dialog.className = "story-options";

  dialog.innerHTML = `
    <div class="delete-symbol">
      ${icon("trash")}
    </div>

    <h3>Delete this story?</h3>

    <p>This story will be removed from
       your device.</p>

    <button data-confirm class="delete-confirm">
      Delete story
    </button>

    <button data-cancel>Cancel</button>

    <p class="delete-status"
      aria-live="polite"></p>
  `;

  const confirm = dialog.querySelector("[data-confirm]");
  const cancel = dialog.querySelector("[data-cancel]");

  let busy = false;

  confirm.onclick = async ()=>{
    if (busy) return;

    busy = true;
    confirm.disabled = true;
    cancel.disabled = true;

    try {
      await deleteLocalStory(story.id);

      dialog.close();
      await onChange();

    } catch {
      dialog.querySelector(".delete-status")
        .textContent = "Unable to delete story.";
    } finally {
      busy = false;
      confirm.disabled = false;
      cancel.disabled = false;
    }
  };

  cancel.onclick = ()=>dialog.close();

  dialog.addEventListener("cancel",event=>{
    if (busy) event.preventDefault();
  });

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();
}

function openViewerList() {
  const dialog = document.createElement("dialog");
  dialog.className = "story-options";

  dialog.innerHTML = `
    <h3>Story viewers</h3>

    <div class="viewer-empty">
      ${icon("user")}
      <strong>No viewers yet</strong>
      <p>This story is saved privately.
         Live sharing is not connected.</p>
    </div>

    <button data-close>Done</button>
  `;

  dialog.querySelector("[data-close]").onclick =
    ()=>dialog.close();

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();
}
