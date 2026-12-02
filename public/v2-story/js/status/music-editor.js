import { createMusicCover } from "./music-cover.js?v=259";
import { MusicEngine } from "./music-engine.js";
import { icon } from "./icons.js?v=199";

let engine = null;
let selectedMusic = null;
let dialog = null;

function formatTime(seconds) {
  seconds = Math.floor(seconds || 0);
  return Math.floor(seconds/60) + ":" +
    String(seconds%60).padStart(2,"0");
}

export function getStoryMusic() {
  return selectedMusic;
}

export function resetMusic() {
  engine?.dispose();
  engine = null;
  selectedMusic = null;
  dialog?.close();
  document.getElementById("storyMusicCover")?.remove();
}

export function openMusicEditor() {
  if (dialog?.open) return;

  const player = new MusicEngine();
  let file = null;
  let loading = false;
  let committed = false;
  let closed = false;

  dialog = document.createElement("dialog");
  dialog.className = "music-dialog";

  dialog.innerHTML = `
    <header class="music-header">
      <button data-close aria-label="Close">
        ${icon("close")}
      </button>
      <strong>Add music</strong>
      ${icon("music")}
    </header>

    <button class="music-pick">
      ${icon("music")}
      <span>Choose audio from device</span>
    </button>

    <input type="file" accept="audio/*" hidden>

    <div class="music-status">
      Select your original or authorized audio.
    </div>

    <section class="music-trimmer" hidden>
      <strong class="music-name"></strong>

      <canvas class="music-wave"
        width="600" height="160"></canvas>

      <input class="music-start" type="range"
        min="0" max="0" step="0.1"
        aria-label="Music start position">

      <div class="music-times">
        <span data-start>0:00</span>
        <span data-end>0:15</span>
      </div>

      <div class="music-durations">
        <button data-duration="5">5 sec</button>
        <button data-duration="15">15 sec</button>
        <button data-duration="30">30 sec</button>
      </div>

      <button class="music-play">Play preview</button>

      <label class="music-rights">
        <input type="checkbox">
        I have permission to use this audio.
      </label>

      <button class="music-add" disabled>
        Add music to story
      </button>
    </section>
  `;

  const d = dialog;
  const $ = selector => d.querySelector(selector);

  const input = $('input[type="file"]');
  const slider = $(".music-start");
  const canvas = $(".music-wave");
  const ctx = canvas.getContext("2d");
  const status = $(".music-status");

  function drawWave() {
    ctx.clearRect(0,0,600,160);

    ctx.fillStyle = "#251D32";
    ctx.fillRect(0,0,600,160);

    player.waveform.forEach((peak,i) => {
      const time = i/100*player.duration;

      const selected =
        time >= player.start &&
        time <= player.start+player.length;

      ctx.fillStyle = selected
        ? "#E8B7FF" : "#655477";

      const height = Math.max(8,peak*140);

      ctx.fillRect(
        i*6+1,
        (160-height)/2,
        4,
        height
      );
    });

    if (player.duration > 0) {
      ctx.strokeStyle = "#C084FC";
      ctx.lineWidth = 3;

      ctx.strokeRect(
        player.start/player.duration*600,
        2,
        player.length/player.duration*600,
        156
      );
    }
  }

  function updateTrim() {
    slider.max = Math.max(
      0,player.duration-player.length
    );

    slider.value = player.start;

    $("[data-start]").textContent =
      formatTime(player.start);

    $("[data-end]").textContent =
      formatTime(player.start+player.length);

    drawWave();
  }

  $(".music-pick").onclick = () => {
    if (!loading) input.click();
  };

  input.onchange = async () => {
    const next = input.files[0];
    if (!next || loading) return;

    loading = true;
    file = null;

    $(".music-trimmer").hidden = true;
    $(".music-add").disabled = true;
    status.textContent = "Processing audio...";

    try {
      await player.load(next);

      if (closed) {
        player.dispose();
        return;
      }

      file = next;

      $(".music-name").textContent =
        file.name.replace(/\.[^.]+$/,"");

      $(".music-trimmer").hidden = false;

      $('.music-rights input').checked = false;

      status.textContent =
        "Duration: " + formatTime(player.duration);

      updateTrim();

    } catch {
      status.textContent =
        "Cannot open this audio file.";
    } finally {
      loading = false;
    }
  };

  slider.oninput = () => {
    player.setTrim(
      Number(slider.value),
      player.length
    );
    updateTrim();
  };

  d.querySelectorAll("[data-duration]")
    .forEach(button => {
      button.onclick = () => {
        player.setTrim(
          player.start,
          Number(button.dataset.duration)
        );
        updateTrim();
      };
    });

  $(".music-play").onclick = async () => {
    if (!player.audio.paused) {
      player.pause();
      return;
    }

    try {
      await player.play();
    } catch {
      status.textContent = "Playback unavailable.";
    }
  };

  player.audio.addEventListener("play", () => {
    $(".music-play").textContent = "Pause preview";
  });

  player.audio.addEventListener("pause", () => {
    $(".music-play").textContent = "Play preview";
  });

  $(".music-rights input").onchange = event => {
    $(".music-add").disabled =
      !event.target.checked || !file;
  };

  $(".music-add").onclick = () => {
    if (!file || !$(".music-rights input").checked) {
      return;
    }

    player.pause();
    engine?.dispose();

    engine = player;

    selectedMusic = {
      file,
      title:file.name.replace(/\.[^.]+$/,""),
      start:player.start,
      duration:player.length,
      rightsConfirmed:true
    };


    selectedMusic.waveform = [...player.waveform];

    const cover = createMusicCover(
      selectedMusic,

      async () => {
        try {
          if (player.audio.paused) {
            await player.play();
          } else {
            player.pause();
          }
        } catch {
          status.textContent = "Playback unavailable.";
        }
      },

      () => resetMusic()
    );

    player.audio.addEventListener("play", () => {
      cover.classList.add("playing");
    });

    player.audio.addEventListener("pause", () => {
      cover.classList.remove("playing");
    });

    committed = true;

    d.close();
  };

  $("[data-close]").onclick = () => d.close();

  d.addEventListener("close", () => {
    closed = true;

    if (!committed) player.dispose();

    d.remove();
    dialog = null;
  },{once:true});

  document.body.append(d);
  d.showModal();
}

window.addEventListener("pagehide",resetMusic);
