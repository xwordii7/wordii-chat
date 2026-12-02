import { openMentionPopup } from "./mention-popup.js?v=218";
import { stickerPopup } from "./sticker-popup.js?v=208";
import { icon } from "./icons.js?v=199";

const emojis = [
  "❤️","🔥","✨","😍","💫",
  "🎮","🌙","🦋","🎉","💖",
  "🌸","⭐","😎","👑","🖤",
  "😂","💯","☁️","⚡","🎵",
  "🌈","💎","🫶","🥳","🪐"
];

export function openStickers() {
  if(document.getElementById("stickerDialog")) return;

  const dialog = document.createElement("dialog");
  dialog.id = "stickerDialog";
  dialog.className = "sticker-dialog";

  dialog.innerHTML = `
    <div class="sheet-handle"></div>

    <header class="sticker-header">
      <strong>Stickers</strong>
      <button id="closeStickers" aria-label="Close">
        ${icon("close")}
      </button>
    </header>

    <input id="stickerSearch"
      placeholder="Search stickers"
      autocomplete="off">

    <div id="specialStickers"></div>

    <h4>Emoji stickers</h4>

    <div id="emojiStickers"></div>
  `;

  document.body.append(dialog);

  const specials = [
    ["Mention","@"],
    ["Location","Location"],
    ["Time","Time"],
    ["Date","Date"],
    ["Hashtag","#"]
  ];

  specials.forEach(([name,label]) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.dataset.search = name.toLowerCase();

    button.onclick = async () => {
      if (name === "Mention") {
        dialog.close();

        const account = await openMentionPopup();

        if (!account) return;

        const layer = addSticker(
          "@" + account.username.replace(/^@/, ""),
          "label"
        );

        if (layer) {
          layer.storyData.type = "mention";
          layer.storyData.targetUid = account.uid;
          layer.dataset.mentionUid = account.uid;
        }

        return;
      }

      let value;

      if(name === "Time") {
        value = new Date().toLocaleTimeString([],{
          hour:"2-digit",minute:"2-digit"
        });
      } else if(name === "Date") {
        value = new Date().toLocaleDateString([],{
          day:"numeric",month:"short",year:"numeric"
        });
      } else {
        value = await stickerPopup(name);
        if(!value?.trim()) return;

        value = value.trim().slice(0,80);

        if(name==="Mention") {
          value = "@"+value.replace(/^@+/,"");
        }

        if(name==="Hashtag") {
          value = "#"+value.replace(/^#+/,"");
        }
      }

      addSticker(value,"label");
      dialog.close();
    };

    dialog.querySelector("#specialStickers")
      .append(button);
  });

  emojis.forEach(emoji => {
    const button = document.createElement("button");

    button.textContent = emoji;
    button.dataset.search = emoji;
    button.setAttribute("aria-label","Sticker "+emoji);

    button.onclick = () => {
      addSticker(emoji,"emoji");
      dialog.close();
    };

    dialog.querySelector("#emojiStickers")
      .append(button);
  });

  dialog.querySelector("#stickerSearch").oninput = e => {
    const query = e.target.value.trim().toLowerCase();

    dialog.querySelectorAll("[data-search]")
      .forEach(button => {
        button.hidden =
          !button.dataset.search.includes(query);
      });
  };

  dialog.querySelector("#closeStickers").onclick =
    () => dialog.close();

  dialog.addEventListener("close",() => dialog.remove());

  dialog.showModal();
}

function addSticker(value,type) {
  const layer = document.createElement("div");

  layer.className =
    "story-sticker movable-layer sticker-"+type;

  layer.textContent = value;

  layer.storyData = {
    type:"sticker",
    value,
    x:50,
    y:50,
    scale:1,
    rotation:0
  };

  document.getElementById("overlayLayer")
    .append(layer);

  position(layer);
  movement(layer);
}

function position(layer) {
  const s = layer.storyData;

  layer.style.left = s.x+"%";
  layer.style.top = s.y+"%";

  layer.style.transform =
    `translate(-50%,-50%) rotate(${s.rotation}deg) scale(${s.scale})`;
}

function movement(layer) {
  const points = new Map();
  let start;

  function metrics() {
    const p = [...points.values()];

    if(p.length===1) {
      return {...p[0],d:1,a:0};
    }

    const dx=p[1].x-p[0].x;
    const dy=p[1].y-p[0].y;

    return {
      x:(p[0].x+p[1].x)/2,
      y:(p[0].y+p[1].y)/2,
      d:Math.max(1,Math.hypot(dx,dy)),
      a:Math.atan2(dy,dx)*180/Math.PI
    };
  }

  function reset() {
    start={
      ...metrics(),
      state:{...layer.storyData}
    };
  }

  layer.addEventListener("pointerdown",e => {
    if(points.size>=2) return;

    e.preventDefault();
    e.stopPropagation();

    points.set(e.pointerId,{
      x:e.clientX,y:e.clientY
    });

    layer.setPointerCapture(e.pointerId);
    reset();

    showTrash(true);
  });

  layer.addEventListener("pointermove",e => {
    if(!points.has(e.pointerId)) return;

    points.set(e.pointerId,{
      x:e.clientX,y:e.clientY
    });

    const now=metrics();
    const rect=layer.parentElement.getBoundingClientRect();
    const s=layer.storyData;

    s.x=Math.max(0,Math.min(100,
      start.state.x+(now.x-start.x)/rect.width*100));

    s.y=Math.max(0,Math.min(100,
      start.state.y+(now.y-start.y)/rect.height*100));

    if(points.size===2) {
      s.scale=Math.max(.35,Math.min(3,
        start.state.scale*now.d/start.d));

      s.rotation=start.state.rotation+now.a-start.a;
    }

    position(layer);

    document.getElementById("stickerTrash")
      ?.classList.toggle("active",overTrash(now.x,now.y));
  });

  function finish(e) {
    if(!points.has(e.pointerId)) return;

    points.delete(e.pointerId);

    if(points.size) {
      reset();
      return;
    }

    if(e.type==="pointerup" &&
      overTrash(e.clientX,e.clientY)) {
      layer.remove();
    }

    showTrash(false);
  }

  layer.addEventListener("pointerup",finish);
  layer.addEventListener("pointercancel",finish);
  layer.addEventListener("lostpointercapture",finish);
}

function showTrash(show) {
  let trash=document.getElementById("stickerTrash");

  if(!trash) {
    trash=document.createElement("div");
    trash.id="stickerTrash";
    trash.innerHTML=icon("trash");

    document.getElementById("storyCanvas")
      .append(trash);
  }

  trash.hidden=!show;
  trash.classList.remove("active");
}

function overTrash(x,y) {
  const trash=document.getElementById("stickerTrash");

  if(!trash || trash.hidden) return false;

  const r=trash.getBoundingClientRect();

  return x>=r.left && x<=r.right &&
         y>=r.top && y<=r.bottom;
}
