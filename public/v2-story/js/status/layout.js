import { icon } from "./icons.js?v=199";

const layouts = [
  {cols:1,rows:2},
  {cols:2,rows:2},
  {cols:2,rows:3},
  {cols:3,rows:1},
  {cols:2,rows:1},
  {cols:1,rows:3}
];

let selected = 1;
let photos = [];
let urls = [];
let generation = 0;

function releaseUrls() {
  urls.forEach(url => URL.revokeObjectURL(url));
  urls = [];
}

export function resetLayout() {
  generation++;
  releaseUrls();
  photos = [];
  selected = 1;

  document.getElementById("storyCollage")?.remove();
}

export function getStoryLayout() {
  if (!photos.length) return null;

  return {
    ...layouts[selected],
    photos:[...photos]
  };
}

export function openLayout() {
  if (document.getElementById("layoutDialog")) return;

  let choice = selected;
  let draft = [...photos];
  let previewUrls = [];
  let closed = false;

  const dialog = document.createElement("dialog");
  dialog.id = "layoutDialog";
  dialog.className = "layout-dialog";

  dialog.innerHTML = `
    <header class="layout-header">
      <button data-close aria-label="Cancel">
        ${icon("close")}
      </button>
      <strong>Choose layout</strong>
      <button data-apply>Done</button>
    </header>

    <div class="layout-preview"></div>
    <div class="layout-options"></div>

    <p class="layout-info">
      Tap any slot to add or replace a photo.
    </p>

    <input type="file"
      accept="image/jpeg,image/png,image/webp"
      hidden>
  `;

  const preview = dialog.querySelector(".layout-preview");
  const options = dialog.querySelector(".layout-options");
  const input = dialog.querySelector("input");
  const info = dialog.querySelector(".layout-info");

  let activeSlot = 0;

  function render() {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    previewUrls = [];

    const {cols,rows} = layouts[choice];

    preview.style.gridTemplateColumns =
      `repeat(${cols},1fr)`;

    preview.style.gridTemplateRows =
      `repeat(${rows},1fr)`;

    preview.replaceChildren();

    for (let i=0;i<cols*rows;i++) {
      const button = document.createElement("button");
      button.className = "layout-slot";

      if (draft[i]) {
        const image = document.createElement("img");
        const url = URL.createObjectURL(draft[i]);

        previewUrls.push(url);
        image.src = url;
        button.append(image);
      } else {
        button.innerHTML = `
          <svg viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        `;
      }

      button.onclick = () => {
        activeSlot = i;
        input.value = "";
        input.click();
      };

      preview.append(button);
    }

    options.querySelectorAll("button")
      .forEach((button,index) => {
        button.classList.toggle(
          "selected",index === choice
        );
      });
  }

  layouts.forEach(({cols,rows},index) => {
    const button = document.createElement("button");

    button.setAttribute(
      "aria-label",`${cols*rows} photos, ${cols} columns`
    );

    const grid = document.createElement("span");
    grid.className = "layout-symbol";

    grid.style.gridTemplateColumns =
      `repeat(${cols},1fr)`;

    grid.style.gridTemplateRows =
      `repeat(${rows},1fr)`;

    for (let i=0;i<cols*rows;i++) {
      grid.append(document.createElement("i"));
    }

    button.append(grid);

    button.onclick = () => {
      choice = index;
      render();
    };

    options.append(button);
  });

  input.onchange = async () => {
    const file = input.files[0];
    const slot = activeSlot;

    if (!file || closed) return;

    if (!["image/jpeg","image/png","image/webp"]
        .includes(file.type) ||
        file.size > 10*1024*1024) {
      info.textContent =
        "Choose a JPG, PNG or WebP under 10 MB.";
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);

      const ratio = Math.min(
        1,1280/Math.max(bitmap.width,bitmap.height)
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1,
        Math.round(bitmap.width*ratio));

      canvas.height = Math.max(1,
        Math.round(bitmap.height*ratio));

      canvas.getContext("2d").drawImage(
        bitmap,0,0,canvas.width,canvas.height
      );

      bitmap.close();

      const blob = await new Promise(resolve =>
        canvas.toBlob(resolve,"image/jpeg",.88)
      );

      if (!blob || closed) return;

      draft[slot] = blob;

      info.textContent =
        "Tap any slot to add or replace a photo.";

      render();

    } catch {
      info.textContent = "Unable to open this photo.";
    }
  };

  dialog.querySelector("[data-apply]").onclick = () => {
    const {cols,rows} = layouts[choice];
    const count = cols*rows;

    if (!Array.from({length:count},
        (_,i)=>draft[i]).every(Boolean)) {
      info.textContent = "Fill every photo slot first.";
      return;
    }

    selected = choice;
    photos = draft.slice(0,count);

    applyLayout();
    dialog.close();
  };

  dialog.querySelector("[data-close]").onclick =
    () => dialog.close();

  dialog.addEventListener("close",() => {
    closed = true;
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();

  render();
}

function applyLayout() {
  const media = document.getElementById("mediaLayer");

  media.querySelectorAll("video")
    .forEach(video => video.pause());

  releaseUrls();
  media.replaceChildren();

  const collage = document.createElement("div");
  collage.id = "storyCollage";

  const {cols,rows} = layouts[selected];

  collage.style.gridTemplateColumns =
    `repeat(${cols},1fr)`;

  collage.style.gridTemplateRows =
    `repeat(${rows},1fr)`;

  photos.forEach(photo => {
    const image = document.createElement("img");
    const url = URL.createObjectURL(photo);

    urls.push(url);
    image.src = url;
    collage.append(image);
  });

  media.append(collage);
}

window.addEventListener("pagehide",resetLayout);
