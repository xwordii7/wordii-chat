import {
  saveLocalStory,
  markLocalStoryViewed
} from "./story-storage.js?v=294";
import { openStoryViewer } from "./viewer.js?v=291";
import { exportStoryImage } from "./export.js?v=275";
import { openAudiencePopup, resetAudience } from "./audience.js?v=309";
import { createPreviewStory } from "./story-lifecycle.js?v=287";
import { openExportPopup } from "./export-popup.js?v=281";
import { openStoryPreview } from "./preview.js?v=272";
import { openLayout, resetLayout } from "./layout.js?v=268";
import { openFilters, resetFilters } from "./filters.js?v=264";
import { openCrop, resetCrop } from "./crop.js?v=264";
import { openMusicEditor, resetMusic } from "./music-editor.js?v=259";
import { openDrawing, resetDrawing } from "./drawing.js?v=248";
import { openStickers } from "./stickers.js?v=218";
import { openTextEditor } from "./text-editor.js?v=202";
import { icon } from "./icons.js?v=199";

import {
  getStoryAccountScope,
  assertStoryScope
} from "./account-scope.js";

const $ = id => document.getElementById(id);

document.querySelectorAll("[data-icon]").forEach(el => {
  el.innerHTML = icon(el.dataset.icon);
});

let mode = "text";
let mediaURL = null;
let noticeTimer;
let bg = 0;

const backgrounds = [
  "linear-gradient(145deg,#18102E,#65358E,#C74791)",
  "linear-gradient(145deg,#07182E,#125784)",
  "linear-gradient(145deg,#FF1493,#8B5CF6)",
  "linear-gradient(145deg,#111111,#343434)",
  "linear-gradient(145deg,#063B35,#159B82)",
  "linear-gradient(145deg,#B45309,#EC4899)"
];

function notice(text) {
  $("notice").textContent = text;
  $("notice").hidden = false;

  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    $("notice").hidden = true;
  },3000);
}

function openEditor() {
  $("createScreen").hidden = true;
  $("editor").hidden = false;
}

function clearMedia() {
  resetLayout();
  resetFilters();
  resetCrop();
  $("mediaLayer").querySelectorAll("video")
    .forEach(v => v.pause());

  $("mediaLayer").replaceChildren();

  if (mediaURL) URL.revokeObjectURL(mediaURL);
  mediaURL = null;
}

function closeEditor() {
  resetAudience();
  resetMusic();
  resetDrawing();
  clearMedia();
  $("overlayLayer").replaceChildren();
  $("editor").hidden = true;
  $("createScreen").hidden = false;
}

document.querySelectorAll("[data-mode]").forEach(button => {
  button.onclick = () => {
    mode = button.dataset.mode;

    if (mode === "text") {
      clearMedia();
      openEditor();
      openTextEditor();
      return;
    }

    const input = $("mediaInput");
    input.value = "";

    input.accept = mode === "video"
      ? "video/mp4,video/webm"
      : "image/jpeg,image/png,image/webp";

    if (mode === "camera") {
      input.setAttribute("capture","environment");
    } else {
      input.removeAttribute("capture");
    }

    input.click();
  };
});

$("mediaInput").onchange = () => {
  const file = $("mediaInput").files[0];
  if (!file) return;

  const video = mode === "video";

  const allowed = video
    ? ["video/mp4","video/webm"]
    : ["image/jpeg","image/png","image/webp"];

  const limit = (video ? 20 : 10)*1024*1024;

  if (!allowed.includes(file.type) ||
      file.size > limit || !file.size) {
    notice("Unsupported format or file too large");
    return;
  }

  clearMedia();

  mediaURL = URL.createObjectURL(file);

  const media = document.createElement(
    video ? "video" : "img"
  );

  media.src = mediaURL;

  if (video) {
    media.controls = true;
    media.playsInline = true;
    media.preload = "metadata";
  } else {
    media.alt = "Story photo";
  }

  media.onerror = () => {
    notice("Cannot open selected media");
  };

  $("mediaLayer").append(media);
  openEditor();
};

document.querySelectorAll("[data-tool]").forEach(button => {
  button.onclick = () => {
    const tool = button.dataset.tool;
    if (tool === "save") {
      openExportPopup();
      return;
    }

    if (tool === "layout") {
      openLayout();
      return;
    }

    if (tool === "crop" &&
        document.getElementById("storyCollage")) {
      notice("Individual collage crop coming later.");
      return;
    }

    if (tool === "effects" &&
        document.querySelector("#mediaLayer img,#mediaLayer video")) {
      openFilters();
      return;
    }

    if (tool === "crop") {
      openCrop();
      return;
    }

    if (tool === "music") {
      openMusicEditor();
      return;
    }

    if (tool === "draw") {
      openDrawing();
      return;
    }


    if (tool === "text") {
      openTextEditor();
      return;
    }

    if (tool === "sticker") {
      openStickers();
      return;
    }

    if (tool === "effects") {
      bg = (bg+1)%backgrounds.length;
      $("storyCanvas").style.background = backgrounds[bg];
      return;
    }

    notice(tool.charAt(0).toUpperCase() +
      tool.slice(1) + " editor coming next");
  };
});

$("editorClose").onclick = closeEditor;

$("back").onclick = () => {
  location.href = "../home/index.html";
};

$("audience").onclick = () => {
  notice("Private local preview");
};

$("friends").onclick = () => {
  notice("Close friends sharing is not connected");
};

$("publish").onclick = () => {
  notice("Publishing is not connected yet");
};

window.addEventListener("pagehide",()=>{
  resetMusic();
  resetDrawing();
  clearMedia();
});


$("publish").addEventListener("click", event => {
  event.preventDefault();
  event.stopImmediatePropagation();

  openStoryPreview({
    onContinue: () => {

      openAudiencePopup(audience => {

        const story = createPreviewStory({
          audience,
          mediaType:document.querySelector("#mediaLayer video")
            ? "video" : "image"
        });

        console.info("Local story preview",story.id);


        if (story.mediaType === "video") {
          notice("Source video export is pending.");
          return;
        }

        notice("Preparing local story...");

        getStoryAccountScope().then(async scope => {
          const result = await exportStoryImage();

          await assertStoryScope(scope);

          const saved = await saveLocalStory({
            ...story,
            blob:result.blob,
            displayName:"Your story"
          },scope);

          await assertStoryScope(scope);

          notice("Story saved privately on this device.");

          openStoryViewer([saved],{
            onView:item => {
              markLocalStoryViewed(item.id)
                .catch(()=>{});
            }
          });
        }).catch(error => {
          notice(error.message || "Unable to prepare story.");
        });

      });

    }
  });
}, true);
