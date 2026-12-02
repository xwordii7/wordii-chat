import { icon } from "./icons.js?v=199";

export function createMusicCover(music, onPlay, onRemove) {
  document.getElementById("storyMusicCover")?.remove();

  const overlay = document.getElementById("overlayLayer");

  const cover = document.createElement("div");
  cover.id = "storyMusicCover";
  cover.className = "story-music-cover movable-layer";

  cover.storyData = {
    type:"music",
    title:music.title,
    start:music.start,
    duration:music.duration,
    x:50,
    y:50,
    scale:1,
    rotation:0
  };

  cover.innerHTML = `
    <button class="music-art" aria-label="Play or pause">
      ${icon("music")}
    </button>
    <div class="cover-details">
      <strong></strong>
      <small>Original audio</small>
      <div class="cover-wave"></div>
    </div>
    <button class="cover-remove" aria-label="Remove music">
      ${icon("close")}
    </button>
  `;

  cover.querySelector("strong").textContent = music.title;

  const wave = cover.querySelector(".cover-wave");

  for (let i=0;i<24;i++) {
    const bar = document.createElement("span");
    const peak = music.waveform?.[
      Math.floor(i*music.waveform.length/24)
    ] || 0;

    bar.style.height = Math.max(3,peak*22)+"px";
    wave.append(bar);
  }

  cover.querySelector(".music-art").onclick = onPlay;

  cover.querySelector(".cover-remove").onclick = () => {
    onRemove();
    cover.remove();
  };

  overlay.append(cover);

  const data = cover.storyData;
  const pointers = new Map();
  let previous = null;

  function position() {
    cover.style.left = data.x+"%";
    cover.style.top = data.y+"%";

    cover.style.transform =
      `translate(-50%,-50%)
       rotate(${data.rotation}deg)
       scale(${data.scale})`;
  }

  function metrics() {
    const points = [...pointers.values()];
    const a = points[0];
    const b = points[1] || a;

    return {
      x:(a.x+b.x)/2,
      y:(a.y+b.y)/2,
      distance:Math.hypot(b.x-a.x,b.y-a.y),
      angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
    };
  }

  cover.onpointerdown = event => {
    if (event.target.closest("button")) return;
    if (pointers.size >= 2) return;

    event.preventDefault();

    pointers.set(event.pointerId,{
      x:event.clientX,
      y:event.clientY
    });

    cover.setPointerCapture(event.pointerId);
    previous = metrics();
  };

  cover.onpointermove = event => {
    if (!pointers.has(event.pointerId)) return;

    pointers.set(event.pointerId,{
      x:event.clientX,
      y:event.clientY
    });

    const current = metrics();
    const rect = overlay.getBoundingClientRect();

    data.x = Math.max(5,Math.min(95,
      data.x+(current.x-previous.x)/rect.width*100
    ));

    data.y = Math.max(5,Math.min(95,
      data.y+(current.y-previous.y)/rect.height*100
    ));

    if (pointers.size === 2 &&
        previous.distance > 0) {

      data.scale = Math.max(.4,Math.min(2.5,
        data.scale*current.distance/previous.distance
      ));

      data.rotation += current.angle-previous.angle;
    }

    previous = current;
    position();
  };

  function finish(event) {
    pointers.delete(event.pointerId);
    previous = pointers.size ? metrics() : null;
  }

  cover.onpointerup = finish;
  cover.onpointercancel = finish;
  cover.onlostpointercapture = finish;

  position();

  return cover;
}
