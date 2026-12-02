import { drawingIcon } from "./drawing-icons.js?v=246";
let canvas;
let ctx;
let strokes = [];
let redoStack = [];
let active = null;
let panel = null;

let brush = "pen";
let color = "#FFFFFF";
let size = 6;

function redraw() {
  if (!ctx) return;

  ctx.clearRect(0,0,canvas.width,canvas.height);

  for (const stroke of strokes) {
    ctx.save();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = stroke.size;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;

    if (stroke.brush === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
    }

    if (stroke.brush === "highlighter") {
      ctx.globalAlpha = 0.35;
    }

    if (stroke.brush === "neon") {
      ctx.shadowBlur = 15;
      ctx.shadowColor = stroke.color;
    }

    const points = stroke.points.map(p => ({
      x:p.x * canvas.width,
      y:p.y * canvas.height
    }));

    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(points[0].x,points[0].y,
        stroke.size/2,0,Math.PI*2);
      ctx.fill();
    } else if (points.length > 1) {
      ctx.beginPath();
      ctx.moveTo(points[0].x,points[0].y);

      for (const p of points.slice(1)) {
        ctx.lineTo(p.x,p.y);
      }

      ctx.stroke();
    }

    ctx.restore();
  }
}

function point(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x:Math.max(0,Math.min(1,
      (event.clientX-rect.left)/rect.width)),
    y:Math.max(0,Math.min(1,
      (event.clientY-rect.top)/rect.height))
  };
}

function createCanvas() {
  if (canvas?.isConnected) return;

  const story = document.getElementById("storyCanvas");

  canvas = document.createElement("canvas");
  canvas.id = "storyDrawingCanvas";

  canvas.width = story.clientWidth;
  canvas.height = story.clientHeight;

  story.insertBefore(
    canvas,
    document.getElementById("overlayLayer")
  );

  ctx = canvas.getContext("2d");

  canvas.onpointerdown = event => {
    if (active || strokes.length >= 300) return;

    event.preventDefault();

    active = {
      pointer:event.pointerId,
      brush,color,size,
      points:[point(event)]
    };

    canvas.setPointerCapture(event.pointerId);

    strokes.push(active);
    redoStack = [];

    redraw();
  };

  canvas.onpointermove = event => {
    if (!active ||
        active.pointer !== event.pointerId) return;

    if(active.points.length >= 2000) return;

    active.points.push(point(event));
    redraw();
  };

  function finish(event) {
    if (active?.pointer === event.pointerId) {
      active = null;
    }
  }

  canvas.onpointerup = finish;
  canvas.onpointercancel = finish;
  canvas.onlostpointercapture = finish;

  redraw();
}

export function openDrawing() {
  if (panel) return;

  createCanvas();

  canvas.style.pointerEvents = "auto";
  canvas.style.zIndex = "8";

  panel = document.createElement("div");
  panel.className = "drawing-panel";

  panel.innerHTML = `
    <div class="drawing-top">
      <button data-action="undo" aria-label="Undo">${drawingIcon("undo")}</button>
      <button data-action="redo" aria-label="Redo">${drawingIcon("redo")}</button>
      <button data-action="done">${drawingIcon("done")} Done</button>
    </div>

    <div class="drawing-brushes">
      <button data-brush="pen">${drawingIcon("pen")}<small>Pen</small></button>
      <button data-brush="highlighter">${drawingIcon("highlighter")}<small>Marker</small></button>
      <button data-brush="neon">${drawingIcon("neon")}<small>Neon</small></button>
      <button data-brush="eraser">${drawingIcon("eraser")}<small>Eraser</small></button>
    </div>

    <div class="drawing-bottom">
      <input type="range" min="2" max="35"
        value="${size}" aria-label="Brush size">
      <div class="drawing-colors"></div>
    </div>
  `;

  const colors = [
    "#FFFFFF","#111111","#FF1493",
    "#FF453A","#FFD60A","#30D158",
    "#00BFFF","#8B5CF6"
  ];

  for (const value of colors) {
    const button = document.createElement("button");

    button.style.background = value;
    button.dataset.color = value;
    button.setAttribute("aria-label",value);

    button.onclick = () => {
      color = value;
      if (brush === "eraser") brush = "pen";
      updateBrush();
    };

    panel.querySelector(".drawing-colors")
      .append(button);
  }

  function updateBrush() {
    panel.querySelectorAll("[data-color]")
      .forEach(button => {
        button.classList.toggle(
          "selected",
          button.dataset.color === color
        );
      });

    panel.querySelectorAll("[data-brush]")
      .forEach(button => {
        button.classList.toggle(
          "selected",
          button.dataset.brush === brush
        );
      });
  }

  panel.querySelectorAll("[data-brush]")
    .forEach(button => {
      button.onclick = () => {
        brush = button.dataset.brush;
        updateBrush();
      };
    });

  panel.querySelector("input").oninput = event => {
    size = Number(event.target.value);
  };

  panel.querySelector('[data-action="undo"]')
    .onclick = () => {
      if (strokes.length) {
        redoStack.push(strokes.pop());
        redraw();
      }
    };

  panel.querySelector('[data-action="redo"]')
    .onclick = () => {
      if (redoStack.length) {
        strokes.push(redoStack.pop());
        redraw();
      }
    };

  panel.querySelector('[data-action="done"]')
    .onclick = closeDrawing;

  document.getElementById("storyCanvas").append(panel);

  document.getElementById("storyCanvas")
    .classList.add("drawing-active");

  updateBrush();
}

export function closeDrawing() {
  active = null;

  panel?.remove();
  panel = null;

  if (canvas) {
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "1";
  }

  document.getElementById("storyCanvas")
    ?.classList.remove("drawing-active");
}

export function resetDrawing() {
  closeDrawing();

  strokes = [];
  redoStack = [];

  canvas?.remove();
  canvas = null;
  ctx = null;
}
