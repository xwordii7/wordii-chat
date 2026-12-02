import { icon } from "./icons.js?v=199";
import { isStoryActive } from "./story-lifecycle.js?v=287";

let activeViewer = null;

export function openStoryViewer(stories,options={}) {
  activeViewer?.close();

  const items = stories.filter(story =>
    isStoryActive(story) &&
    story.blob instanceof Blob &&
    ["image","video"].includes(story.mediaType)
  );

  if (!items.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "story-viewer";

  dialog.innerHTML = `
    <div class="viewer-media"></div>

    <header class="viewer-header">
      <div class="viewer-progress"></div>

      <div class="viewer-profile">
        <div class="viewer-avatar">W</div>

        <div class="viewer-person">
          <strong></strong>
          <small></small>
        </div>

        <button data-menu aria-label="Story options">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="1.8"/>
            <circle cx="12" cy="12" r="1.8"/>
            <circle cx="12" cy="19" r="1.8"/>
          </svg>
        </button>

        <button data-close aria-label="Close">
          ${icon("close")}
        </button>
      </div>
    </header>

    <div class="viewer-navigation">
      <button data-prev aria-label="Previous story"></button>
      <button data-next aria-label="Next story"></button>
    </div>

    <div class="viewer-notice" hidden></div>

    <footer class="viewer-footer">
      <input maxlength="500"
        placeholder="Send a reply..."
        aria-label="Story reply">

      <button data-like aria-label="Like story">
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.8">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7
          l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21
          l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>
        </svg>
      </button>

      <button data-send aria-label="Send reply">
        ${icon("arrow")}
      </button>
    </footer>
  `;

  const $ = selector => dialog.querySelector(selector);

  let index = 0;
  let elapsed = 0;
  let duration = 5000;
  let lastFrame = 0;
  let frame = 0;
  let mediaURL = null;
  let video = null;
  let holding = false;
  let closed = false;
  let menuOpen = false;
  let gesture = null;
  let noticeTimer;

  const liked = new Set();

  function notify(message) {
    const box = $(".viewer-notice");

    box.textContent = message;
    box.hidden = false;

    clearTimeout(noticeTimer);

    noticeTimer = setTimeout(()=>{
      box.hidden = true;
    },2500);
  }

  function releaseMedia() {
    video?.pause();
    video = null;

    $(".viewer-media").replaceChildren();

    if (mediaURL) {
      URL.revokeObjectURL(mediaURL);
      mediaURL = null;
    }
  }

  function paused() {
    return holding ||
      menuOpen ||
      document.hidden ||
      document.activeElement === $(".viewer-footer input");
  }

  function syncPlayback() {
    if (!video) return;

    if (paused()) {
      video.pause();
    } else {
      video.play().catch(()=>{});
    }
  }

  function updateLike() {
    const active = liked.has(items[index].id);

    $("[data-like]").classList.toggle("liked",active);

    $("[data-like]").setAttribute(
      "aria-pressed",String(active)
    );
  }

  function render() {
    releaseMedia();

    if (!isStoryActive(items[index])) {
      next();
      return;
    }

    const story = items[index];

    elapsed = 0;
    duration = 5000;
    lastFrame = performance.now();

    mediaURL = URL.createObjectURL(story.blob);

    $(".viewer-person strong").textContent =
      story.displayName || "Your story";

    const minutes = Math.max(
      0,Math.floor((Date.now()-story.createdAt)/60000)
    );

    $(".viewer-person small").textContent =
      minutes < 1 ? "Just now" :
      minutes < 60 ? minutes+"m ago" :
      Math.floor(minutes/60)+"h ago";

    const media = document.createElement(
      story.mediaType === "video" ? "video" : "img"
    );

    media.src = mediaURL;

    if (story.mediaType === "video") {
      video = media;

      video.playsInline = true;
      video.preload = "auto";

      video.onloadedmetadata = ()=>{
        if (Number.isFinite(media.duration)) {
          duration = Math.min(30000,media.duration*1000);
        }
      };

      video.onended = next;

      syncPlayback();
    }

    media.onerror = ()=>{
      notify("Unable to load this story.");
    };

    $(".viewer-media").append(media);

    $(".viewer-footer input").value = "";

    updateLike();
    updateProgress();

    options.onView?.(story);
  }

  function updateProgress() {
    $(".viewer-progress")
      .querySelectorAll("span")
      .forEach((bar,i)=>{
        bar.style.width =
          i < index ? "100%" :
          i > index ? "0%" :
          Math.min(100,elapsed/duration*100)+"%";
      });
  }

  function next() {
    if (closed) return;

    if (index+1 >= items.length) {
      dialog.close();
      return;
    }

    index++;
    render();
  }

  function previous() {
    if (closed) return;

    index = Math.max(0,index-1);
    render();
  }

  function tick(now) {
    if (closed) return;

    const delta = Math.min(100,now-lastFrame);
    lastFrame = now;

    if (!isStoryActive(items[index])) {
      next();
    } else if (!paused()) {
      elapsed = video
        ? video.currentTime*1000
        : elapsed+delta;

      updateProgress();

      if (elapsed >= duration) next();
    }

    if (!closed) frame = requestAnimationFrame(tick);
  }

  items.forEach(()=>{
    const track = document.createElement("div");
    track.append(document.createElement("span"));
    $(".viewer-progress").append(track);
  });

  $("[data-close]").onclick = ()=>dialog.close();

  const navigation = $(".viewer-navigation");

  navigation.onpointerdown = event=>{
    if (gesture) return;

    gesture = {
      id:event.pointerId,
      x:event.clientX,
      y:event.clientY,
      time:performance.now(),
      side:event.target.dataset
    };

    navigation.setPointerCapture(event.pointerId);

    holding = true;
    syncPlayback();
  };

  navigation.onpointerup = event=>{
    if (!gesture || gesture.id !== event.pointerId) return;

    const start = gesture;
    gesture = null;

    holding = false;

    const dx = event.clientX-start.x;
    const dy = event.clientY-start.y;

    if (Math.abs(dx)>60 &&
        Math.abs(dx)>Math.abs(dy)) {
      dx<0 ? next() : previous();
    } else if (performance.now()-start.time<250 &&
               Math.abs(dx)<15 &&
               Math.abs(dy)<15) {
      if ("prev" in start.side) previous();
      else next();
    }

    syncPlayback();
  };

  navigation.onpointercancel =
  navigation.onlostpointercapture = ()=>{
    gesture = null;
    holding = false;
    syncPlayback();
  };

  $("[data-like]").onclick = ()=>{
    const story = items[index];

    if (liked.has(story.id)) liked.delete(story.id);
    else liked.add(story.id);

    updateLike();

    notify("Local preview only.");
  };

  const reply = $(".viewer-footer input");

  reply.onfocus = syncPlayback;
  reply.onblur = ()=>queueMicrotask(syncPlayback);

  $("[data-send]").onclick = ()=>{
    if (!reply.value.trim()) return;

    notify("Reply service is not connected yet.");
  };

  $("[data-menu]").onclick = ()=>{
    notify("Story options will be connected next.");
  };

  document.addEventListener(
    "visibilitychange",syncPlayback
  );

  dialog.addEventListener("close",()=>{
    closed = true;

    cancelAnimationFrame(frame);
    clearTimeout(noticeTimer);

    document.removeEventListener(
      "visibilitychange",syncPlayback
    );

    releaseMedia();
    dialog.remove();

    if (activeViewer === dialog) activeViewer = null;
  },{once:true});

  document.body.append(dialog);
  activeViewer = dialog;

  dialog.showModal();

  render();

  frame = requestAnimationFrame(tick);
}
