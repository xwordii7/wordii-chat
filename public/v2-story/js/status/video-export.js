import {
  getVideoFormat,
  VIDEO_EXPORT_CONFIG as config
} from "./video-format.js";

import { exportStoryImage } from "./export.js?v=275";
import { getStoryMusic } from "./music-editor.js?v=259";

let busy = false;

export async function exportStoryVideo({
  onProgress = ()=>{}
} = {}) {
  if (busy) {
    throw new Error("Export already running");
  }

  const format = getVideoFormat();

  if (!format) {
    throw new Error("Video export unsupported");
  }

  if (document.querySelector("#mediaLayer video")) {
    throw new Error(
      "Source video composition is not available yet"
    );
  }

  busy = true;

  let bitmap;
  let stream;
  let context;
  let source;
  let recorder;
  let timer;
  let watchdog;

  try {
    const result = await exportStoryImage();
    const music = getStoryMusic();

    bitmap = await createImageBitmap(result.blob);

    const canvas = document.createElement("canvas");

    canvas.width = config.width;
    canvas.height = config.height;

    const ctx = canvas.getContext("2d");

    if (!canvas.captureStream) {
      throw new Error("Canvas recording unsupported");
    }

    ctx.drawImage(
      bitmap,0,0,canvas.width,canvas.height
    );

    stream = canvas.captureStream(config.fps);

    let duration = 5;
    let audioBuffer = null;

    if (music?.file && music.rightsConfirmed) {
      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!AudioContextClass) {
        throw new Error("Audio mixing unsupported");
      }

      context = new AudioContextClass();

      await context.resume();

      audioBuffer = await context.decodeAudioData(
        await music.file.arrayBuffer()
      );

      duration = Math.min(
        config.maxDuration,
        music.duration,
        audioBuffer.duration-music.start
      );

      if (!Number.isFinite(duration) ||
          duration <= 0) {
        throw new Error("Invalid audio duration");
      }

      const destination =
        context.createMediaStreamDestination();

      source = context.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(destination);

      destination.stream.getAudioTracks()
        .forEach(track => stream.addTrack(track));
    }

    const chunks = [];

    recorder = new MediaRecorder(stream,{
      mimeType:format.mime,
      videoBitsPerSecond:config.videoBitrate,
      audioBitsPerSecond:config.audioBitrate
    });

    const completed = new Promise((resolve,reject)=>{
      recorder.ondataavailable = event => {
        if (event.data.size) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        reject(new Error("Video recording failed"));
      };

      recorder.onstop = () => {
        resolve(new Blob(chunks,{
          type:recorder.mimeType || format.mime
        }));
      };
    });

    recorder.start(250);

    const started = performance.now();

    if (source) {
      source.start(0,music.start,duration);
    }

    timer = setInterval(()=>{
      const elapsed =
        (performance.now()-started)/1000;

      ctx.drawImage(
        bitmap,0,0,canvas.width,canvas.height
      );

      onProgress(Math.min(
        100,Math.floor(elapsed/duration*100)
      ));

      if (elapsed >= duration &&
          recorder.state !== "inactive") {
        clearInterval(timer);
        recorder.stop();
      }
    },1000/config.fps);

    watchdog = setTimeout(()=>{
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    },duration*1000+2000);

    const blob = await completed;

    if (!blob.size) {
      throw new Error("Empty video output");
    }

    onProgress(100);

    return {
      blob,
      duration,
      width:config.width,
      height:config.height,
      filename:
        "wordii-story-"+Date.now()+"."+format.extension
    };

  } finally {
    clearInterval(timer);
    clearTimeout(watchdog);

    if (recorder &&
        recorder.state !== "inactive") {
      try { recorder.stop(); } catch {}
    }

    try { source?.stop(); } catch {}

    stream?.getTracks().forEach(track=>track.stop());

    bitmap?.close();

    if (context) {
      await context.close().catch(()=>{});
    }

    busy = false;
  }
}

export async function downloadStoryVideo(options) {
  const result = await exportStoryVideo(options);

  const url = URL.createObjectURL(result.blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = result.filename;

  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(()=>{
    URL.revokeObjectURL(url);
  },30000);

  return result;
}
