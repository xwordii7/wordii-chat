import { icon } from "./icons.js?v=199";

let state = {
  fit:"contain",
  zoom:1,
  rotation:0,
  mirror:false
};

export function getStoryCrop() {
  return {...state};
}

function apply() {
  const media = document.querySelector(
    "#mediaLayer img,#mediaLayer video"
  );

  if (!media) return;

  media.style.objectFit = state.fit;

  media.style.transform =
    `rotate(${state.rotation}deg)
     scale(${state.zoom})
     scaleX(${state.mirror ? -1 : 1})`;
}

export function resetCrop() {
  state = {
    fit:"contain",
    zoom:1,
    rotation:0,
    mirror:false
  };

  apply();
}

export function openCrop() {
  const media = document.querySelector(
    "#mediaLayer img,#mediaLayer video"
  );

  if (!media) return;

  if (document.getElementById("cropDialog")) return;

  const previous = {...state};
  let committed = false;

  const dialog = document.createElement("dialog");
  dialog.id = "cropDialog";
  dialog.className = "filter-dialog";

  dialog.innerHTML = `
    <header class="filter-header">
      <button data-cancel aria-label="Cancel">
        ${icon("close")}
      </button>
      <strong>Adjust media</strong>
      <button data-done>Done</button>
    </header>

    <div class="crop-options">
      <button data-fit="contain">Fit</button>
      <button data-fit="cover">Fill</button>
      <button data-rotate>Rotate 90°</button>
      <button data-mirror>Mirror</button>
    </div>

    <label class="crop-zoom">
      Zoom
      <input type="range" min="1" max="3"
        step=".05" value="${state.zoom}">
    </label>

    <button class="crop-reset">Reset</button>
  `;

  dialog.querySelectorAll("[data-fit]")
    .forEach(button => {
      button.onclick = () => {
        state.fit = button.dataset.fit;
        apply();
      };
    });

  dialog.querySelector("[data-rotate]").onclick =
    () => {
      state.rotation = (state.rotation+90)%360;
      apply();
    };

  dialog.querySelector("[data-mirror]").onclick =
    () => {
      state.mirror = !state.mirror;
      apply();
    };

  dialog.querySelector("input").oninput = event => {
    state.zoom = Number(event.target.value);
    apply();
  };

  dialog.querySelector(".crop-reset").onclick = () => {
    resetCrop();
    dialog.querySelector("input").value = 1;
  };

  dialog.querySelector("[data-cancel]").onclick =
    () => dialog.close();

  dialog.querySelector("[data-done]").onclick = () => {
    committed = true;
    dialog.close();
  };

  dialog.addEventListener("close",() => {
    if (!committed) {
      state = previous;
      apply();
    }

    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();
}
