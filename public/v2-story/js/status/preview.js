import { icon } from "./icons.js?v=199";

let activePreview = null;

export function openStoryPreview({onContinue} = {}) {
  if (activePreview) return;

  const story = document.getElementById("storyCanvas");

  if (!story) return;

  const parent = story.parentNode;
  const marker = document.createComment("story-position");

  const dialog = document.createElement("dialog");
  dialog.className = "story-preview-dialog";

  dialog.innerHTML = `
    <div class="preview-stage"></div>

    <header class="preview-header">
      <div class="preview-progress">
        <span></span>
      </div>

      <div class="preview-profile">
        <div class="preview-avatar">W</div>

        <div class="preview-name">
          <strong>Your story</strong>
          <small>Preview</small>
        </div>

        <button data-sound aria-label="Toggle sound">
          <svg viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            stroke-width="1.8">
            <path d="M3 9v6h4l5 4V5L7 9z"/>
            <path d="M16 8a6 6 0 0 1 0 8"/>
            <path d="M19 5a10 10 0 0 1 0 14"/>
          </svg>
        </button>

        <button data-close aria-label="Close">
          ${icon("close")}
        </button>
      </div>
    </header>

    <div class="preview-private">
      Private preview
    </div>

    <footer class="preview-footer">
      <button data-edit>Edit story</button>
      <button data-next>
        Continue ${icon("arrow")}
      </button>
    </footer>
  `;

  const stage = dialog.querySelector(".preview-stage");

  parent.insertBefore(marker,story);

  stage.append(story);

  story.classList.add("preview-mode");

  document.body.append(dialog);

  activePreview = dialog;

  const video = story.querySelector("video");
  const previousMuted = video?.muted;
  const previousTime = video?.currentTime || 0;
  const wasPaused = video?.paused;

  let muted = false;
  let next = false;
  let restored = false;

  const bar = dialog.querySelector(".preview-progress span");

  function updateProgress() {
    if (!video || !Number.isFinite(video.duration)) return;

    bar.style.width =
      Math.min(100,video.currentTime/video.duration*100)+"%";
  }

  video?.addEventListener("timeupdate",updateProgress);

  function restore() {
    if (restored) return;

    restored = true;

    video?.pause();
    video?.removeEventListener("timeupdate",updateProgress);

    if (video) {
      video.muted = previousMuted;

      try {
        video.currentTime = previousTime;
      } catch {}
    }

    story.classList.remove("preview-mode");

    marker.replaceWith(story);

    dialog.remove();

    activePreview = null;

    if (video && !wasPaused) {
      video.play().catch(()=>{});
    }

    if (next && typeof onContinue === "function") {
      onContinue();
    }
  }

  dialog.querySelector("[data-close]").onclick =
    () => dialog.close();

  dialog.querySelector("[data-edit]").onclick =
    () => dialog.close();

  dialog.querySelector("[data-next]").onclick = () => {
    next = true;
    dialog.close();
  };

  dialog.querySelector("[data-sound]").onclick = event => {
    muted = !muted;

    if (video) video.muted = muted;

    event.currentTarget.classList.toggle(
      "muted",muted
    );

    event.currentTarget.setAttribute(
      "aria-pressed",String(muted)
    );
  };

  dialog.addEventListener("close",restore,{once:true});

  try {
    dialog.showModal();

    if (video) {
      video.currentTime = 0;
      video.muted = false;
      video.play().catch(()=>{});
    } else {
      bar.style.width = "100%";
    }
  } catch {
    restore();
  }
}

export function closeStoryPreview() {
  activePreview?.close();
}
