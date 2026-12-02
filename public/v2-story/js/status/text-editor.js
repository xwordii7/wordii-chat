import { icon } from "./icons.js?v=199";

const fonts = [
  {name:"Classic",family:"system-ui",weight:"700"},
  {name:"Elegant",family:"Georgia,serif",weight:"500"},
  {name:"Strong",family:"system-ui",weight:"900"},
  {name:"Modern",family:"monospace",weight:"600"},
  {name:"Soft",family:"cursive",weight:"500"}
];

const colors = [
  "#FFFFFF","#171717","#FF1493","#EF4444",
  "#FACC15","#4ADE80","#38BDF8","#C084FC"
];

export function openTextEditor(existing = null) {
  if (document.getElementById("textDialog")) return;

  const data = existing?.storyData || {
    text:"",
    font:0,
    color:"#FFFFFF",
    size:32,
    align:"center",
    background:false,
    x:50,
    y:45,
    scale:1,
    rotation:0
  };

  const state = {...data};

  const dialog = document.createElement("dialog");
  dialog.id = "textDialog";
  dialog.className = "story-text-dialog";

  dialog.innerHTML = `
    <header class="text-header">
      <button id="textCancel" aria-label="Cancel">
        ${icon("close")}
      </button>
      <strong>Edit text</strong>
      <button id="textDone">Done</button>
    </header>

    <div class="text-format">
      <button data-align="left" aria-label="Align left">
        <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2">
          <path d="M3 5h18M3 10h12M3 15h18M3 20h12"/>
        </svg>
      </button>

      <button data-align="center" aria-label="Align center">
        <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2">
          <path d="M3 5h18M6 10h12M3 15h18M6 20h12"/>
        </svg>
      </button>

      <button data-align="right" aria-label="Align right">
        <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2">
          <path d="M3 5h18M9 10h12M3 15h18M9 20h12"/>
        </svg>
      </button>

      <button id="textBg" aria-label="Text background">
        ${icon("layout")}
      </button>
    </div>

    <textarea id="textInput" maxlength="500"
      placeholder="Type something..."></textarea>

    <div class="text-size">
      <small>Size</small>
      <input id="fontSize" type="range"
        min="16" max="64" step="1">
    </div>

    <div id="textColors"></div>
    <div id="textFonts"></div>
  `;

  document.body.append(dialog);

  const input = dialog.querySelector("#textInput");
  const size = dialog.querySelector("#fontSize");

  input.value = state.text;
  size.value = state.size;

  function update() {
    const font = fonts[state.font];

    input.style.fontFamily = font.family;
    input.style.fontWeight = font.weight;
    input.style.fontSize = state.size+"px";
    input.style.color = state.color;
    input.style.textAlign = state.align;
    input.style.background = state.background
      ? "#00000080" : "transparent";
  }

  colors.forEach(color => {
    const button = document.createElement("button");
    button.style.background = color;
    button.setAttribute("aria-label","Color "+color);

    button.onclick = () => {
      state.color = color;
      update();
    };

    dialog.querySelector("#textColors").append(button);
  });

  fonts.forEach((font,index) => {
    const button = document.createElement("button");

    button.textContent = font.name;
    button.style.fontFamily = font.family;
    button.style.fontWeight = font.weight;

    button.onclick = () => {
      state.font = index;
      update();
    };

    dialog.querySelector("#textFonts").append(button);
  });

  dialog.querySelectorAll("[data-align]")
    .forEach(button => {
      button.onclick = () => {
        state.align = button.dataset.align;
        update();
      };
    });

  size.oninput = () => {
    state.size = Number(size.value);
    update();
  };

  dialog.querySelector("#textBg").onclick = () => {
    state.background = !state.background;
    update();
  };

  dialog.querySelector("#textCancel").onclick =
    () => dialog.close();

  dialog.querySelector("#textDone").onclick = () => {
    state.text = input.value.trim();

    if (!state.text) return;

    createTextLayer(state,existing);
    dialog.close();
  };

  dialog.addEventListener("close",() => dialog.remove());

  update();
  dialog.showModal();
  input.focus();
}

function createTextLayer(state,existing) {
  const layer = existing || document.createElement("div");

  layer.className = "story-text movable-layer";
  layer.storyData = {...state};

  const font = fonts[state.font];

  layer.textContent = state.text;
  layer.style.fontFamily = font.family;
  layer.style.fontWeight = font.weight;
  layer.style.fontSize = state.size+"px";
  layer.style.color = state.color;
  layer.style.textAlign = state.align;
  layer.style.background = state.background
    ? "#00000080" : "transparent";

  if (!existing) {
    document.getElementById("overlayLayer").append(layer);

    layer.addEventListener("dblclick",() => {
      openTextEditor(layer);
    });

    installMovement(layer);
  }

  positionLayer(layer);
}

function positionLayer(layer) {
  const s = layer.storyData;

  layer.style.left = s.x+"%";
  layer.style.top = s.y+"%";

  layer.style.transform =
    `translate(-50%,-50%) rotate(${s.rotation}deg) scale(${s.scale})`;
}

function installMovement(layer) {
  const points = new Map();

  let start = null;
  let moved = false;
  let lastTap = 0;

  function metrics() {
    const p = [...points.values()];

    if (p.length === 1) {
      return {x:p[0].x,y:p[0].y,d:1,a:0};
    }

    const dx = p[1].x-p[0].x;
    const dy = p[1].y-p[0].y;

    return {
      x:(p[0].x+p[1].x)/2,
      y:(p[0].y+p[1].y)/2,
      d:Math.max(1,Math.hypot(dx,dy)),
      a:Math.atan2(dy,dx)*180/Math.PI
    };
  }

  function resetStart() {
    start = {
      ...metrics(),
      state:{...layer.storyData}
    };
  }

  layer.addEventListener("pointerdown",e => {
    if (points.size >= 2) return;

    e.preventDefault();
    e.stopPropagation();

    if (!points.size) moved = false;

    points.set(e.pointerId,{
      x:e.clientX,
      y:e.clientY
    });

    layer.setPointerCapture(e.pointerId);
    resetStart();
  });

  layer.addEventListener("pointermove",e => {
    if (!points.has(e.pointerId) || !start) return;

    points.set(e.pointerId,{
      x:e.clientX,
      y:e.clientY
    });

    const now = metrics();
    const rect = layer.parentElement.getBoundingClientRect();
    const s = layer.storyData;

    const dx = now.x-start.x;
    const dy = now.y-start.y;

    if (Math.hypot(dx,dy)>4 || points.size===2) {
      moved = true;
    }

    s.x = Math.max(5,Math.min(95,
      start.state.x+dx/rect.width*100));

    s.y = Math.max(5,Math.min(95,
      start.state.y+dy/rect.height*100));

    if (points.size===2) {
      s.scale = Math.max(.35,Math.min(3,
        start.state.scale*now.d/start.d));

      s.rotation =
        start.state.rotation+now.a-start.a;
    }

    positionLayer(layer);
  });

  function finish(e) {
    if (!points.has(e.pointerId)) return;

    points.delete(e.pointerId);

    if (points.size) {
      resetStart();
      return;
    }

    start = null;

    if (!moved && e.type==="pointerup") {
      const now = Date.now();

      if (now-lastTap<350) {
        lastTap = 0;
        openTextEditor(layer);
      } else {
        lastTap = now;
      }
    }
  }

  layer.addEventListener("pointerup",finish);
  layer.addEventListener("pointercancel",finish);

  layer.addEventListener("contextmenu",e => {
    e.preventDefault();

    if (confirm("Remove this text?")) layer.remove();
  });
}
