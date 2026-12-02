import { downloadStoryVideo } from "./video-export.js?v=280";
import { downloadStoryImage } from "./export.js?v=275";
import { icon } from "./icons.js?v=199";

export function openExportPopup() {
  if (document.getElementById("exportDialog")) return;

  const dialog = document.createElement("dialog");

  dialog.id = "exportDialog";
  dialog.className = "export-dialog";

  dialog.innerHTML = `
    <div class="export-heading">
      <div class="export-symbol">
        ${icon("download")}
      </div>

      <button data-close aria-label="Close">
        ${icon("close")}
      </button>
    </div>

    <h2>Save your story</h2>

    <p>Save an HD image of your edited story.</p>

    <div class="export-details">
      <div><span>Resolution</span>
        <strong>1080 × 1920</strong></div>
      <div><span>Format</span>
        <strong>JPEG</strong></div>
      <div><span>Quality</span>
        <strong>High</strong></div>
    </div>

    <p class="export-status" aria-live="polite">
      Image export does not include audio.
    </p>

    <button data-save>
      ${icon("download")} Save to device
    </button>


    <button data-video>
      ${icon("video")} Save as video
    </button>

    <progress class="video-progress"
      max="100" value="0" hidden>
    </progress>

    <button data-cancel>Cancel</button>
  `;

  const save = dialog.querySelector("[data-save]");
  const status = dialog.querySelector(".export-status");

  let busy = false;

  dialog.querySelector("[data-close]").onclick =
    () => { if (!busy) dialog.close(); };

  dialog.querySelector("[data-cancel]").onclick =
    () => { if (!busy) dialog.close(); };

  dialog.addEventListener("cancel",event => {
    if (busy) event.preventDefault();
  });

  save.onclick = async () => {
    if (busy) return;

    busy = true;
    save.disabled = true;

    status.textContent = "Rendering HD story...";

    try {
      await downloadStoryImage();

      status.textContent =
        "Download requested. Check your Downloads folder.";

    } catch(error) {
      status.textContent =
        error.message || "Unable to export story.";
    } finally {
      busy = false;
      save.disabled = false;
    }
  };

  dialog.addEventListener("close",() => {
    dialog.remove();
  },{once:true});


  const video = dialog.querySelector("[data-video]");
  const progress = dialog.querySelector(".video-progress");

  video.onclick = async () => {
    if (busy) return;

    busy = true;
    save.disabled = true;
    video.disabled = true;
    progress.hidden = false;
    progress.value = 0;

    status.textContent = "Preparing video...";

    try {
      await downloadStoryVideo({
        onProgress:value => {
          progress.value = value;
          status.textContent =
            "Rendering video... "+value+"%";
        }
      });

      status.textContent =
        "Video download requested.";

    } catch(error) {
      status.textContent =
        error.message || "Video export failed.";
    } finally {
      busy = false;
      save.disabled = false;
      video.disabled = false;
    }
  };

  document.body.append(dialog);
  dialog.showModal();
}
