import {
  REPORT_REASONS,
  validateStoryReport
} from "./story-safety.js";

export function openStoryReport(story,{
  submitReport=null
}={}) {
  if (document.getElementById("storyReport")) return;

  const dialog = document.createElement("dialog");
  dialog.id = "storyReport";
  dialog.className = "story-report-dialog";

  dialog.innerHTML = `
    <header>
      <strong>Report story</strong>
      <button data-close aria-label="Close">✕</button>
    </header>

    <p>Why are you reporting this story?</p>

    <div class="report-reasons"></div>

    <textarea maxlength="500"
      placeholder="Additional details (optional)">
    </textarea>

    <p class="report-status"
      aria-live="polite"></p>

    <button data-submit disabled>
      Submit report
    </button>
  `;

  const $ = selector=>dialog.querySelector(selector);

  let reason = "";
  let busy = false;

  $("textarea").value = "";

  REPORT_REASONS.forEach(item=>{
    const row = document.createElement("label");

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "reportReason";
    input.value = item.id;

    const label = document.createElement("span");
    label.textContent = item.label;

    input.onchange = ()=>{
      reason = item.id;
      $("[data-submit]").disabled = false;
    };

    row.append(input,label);
    $(".report-reasons").append(row);
  });

  $("[data-close]").onclick = ()=>{
    if (!busy) dialog.close();
  };

  $("[data-submit]").onclick = async ()=>{
    if (busy) return;

    try {
      const payload = validateStoryReport({
        storyId:story.id,
        reason,
        details:$("textarea").value
      });

      if (!submitReport) {
        $(".report-status").textContent =
          "Preview only. Report has not been submitted.";
        return;
      }

      busy = true;
      $("[data-submit]").disabled = true;

      await submitReport(payload);

      $(".report-status").textContent =
        "Report submitted.";

    } catch(error) {
      $(".report-status").textContent =
        error.message || "Unable to submit report.";
    } finally {
      busy = false;
      $("[data-submit]").disabled = false;
    }
  };

  dialog.addEventListener("cancel",event=>{
    if (busy) event.preventDefault();
  });

  dialog.addEventListener("close",()=>{
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();
}
