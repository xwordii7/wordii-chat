import { icon } from "./icons.js?v=199";

const FILTERS = [
  ["Original","none"],
  ["Vivid","saturate(1.6) contrast(1.08)"],
  ["Warm","sepia(.35) saturate(1.3)"],
  ["Cool","hue-rotate(20deg) saturate(.8)"],
  ["Noir","grayscale(1) contrast(1.2)"],
  ["Vintage","sepia(.65) contrast(.85)"],
  ["Soft","brightness(1.12) contrast(.85)"],
  ["Cinema","contrast(1.25) saturate(.75)"],
  ["Glow","brightness(1.15) saturate(1.2)"]
];

let selected = 0;

export function getStoryFilter() {
  return FILTERS[selected][1];
}

export function resetFilters() {
  selected = 0;
  document.getElementById("mediaLayer")
    .style.filter = "none";
}

export function openFilters() {
  const media = document.getElementById("mediaLayer");

  if (!media.querySelector("img,video")) {
    const notice = document.getElementById("notice");
    notice.textContent = "Add a photo or video first.";
    notice.hidden = false;

    setTimeout(() => {
      notice.hidden = true;
    },2500);

    return;
  }

  if (document.getElementById("filterDialog")) return;

  const original = selected;

  let committed = false;

  const dialog = document.createElement("dialog");
  dialog.id = "filterDialog";
  dialog.className = "filter-dialog";

  dialog.innerHTML = `
    <header class="filter-header">
      <button data-cancel aria-label="Cancel">
        ${icon("close")}
      </button>
      <strong>Filters</strong>
      <button data-done>Done</button>
    </header>
    <div class="filter-grid"></div>
  `;

  const grid = dialog.querySelector(".filter-grid");

  function update() {
    media.style.filter = FILTERS[selected][1];

    grid.querySelectorAll("button")
      .forEach((button,index) => {
        button.classList.toggle(
          "selected",index === selected
        );
      });
  }

  FILTERS.forEach(([name,value],index) => {
    const button = document.createElement("button");

    const preview = document.createElement("div");
    preview.className = "filter-preview";

    const image = media.querySelector("img");

    if (image) {
      const thumb = document.createElement("img");
      thumb.src = image.src;
      preview.append(thumb);
    } else {
      preview.innerHTML = icon("video");
    }

    preview.style.filter = value;

    const label = document.createElement("span");
    label.textContent = name;

    button.append(preview,label);

    button.onclick = () => {
      selected = index;
      update();
    };

    grid.append(button);
  });

  dialog.querySelector("[data-cancel]").onclick =
    () => dialog.close();

  dialog.querySelector("[data-done]").onclick = () => {
    committed = true;
    dialog.close();
  };

  dialog.addEventListener("close",() => {
    if (!committed) {
      selected = original;
      media.style.filter = FILTERS[selected][1];
    }

    dialog.remove();
  },{once:true});

  document.body.append(dialog);
  dialog.showModal();

  update();
}
