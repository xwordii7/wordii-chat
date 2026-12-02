export class MusicEngine {
  constructor() {
    this.audio = new Audio();
    this.url = null;
    this.duration = 0;
    this.start = 0;
    this.length = 15;
    this.waveform = [];
    this.timer = null;
  }

  async load(file) {
    this.dispose();

    if (!(file instanceof Blob)) {
      throw new Error("Select an audio file");
    }

    if (!file.type.startsWith("audio/")) {
      throw new Error("Unsupported audio format");
    }

    if (!file.size || file.size > 20*1024*1024) {
      throw new Error("Audio must be under 20 MB");
    }

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("Audio processing unavailable");
    }

    const context = new AudioContextClass();

    try {
      const buffer = await context.decodeAudioData(
        await file.arrayBuffer()
      );

      this.duration = buffer.duration;
      this.start = 0;
      this.length = Math.min(15,this.duration);

      const samples = buffer.getChannelData(0);
      const bars = 100;

      this.waveform = Array.from(
        {length:bars},
        (_,index) => {
          const from = Math.floor(
            index*samples.length/bars
          );

          const to = Math.floor(
            (index+1)*samples.length/bars
          );

          let peak = 0;

          for (let i=from;i<to;i++) {
            peak = Math.max(
              peak,Math.abs(samples[i])
            );
          }

          return peak;
        }
      );

      this.url = URL.createObjectURL(file);
      this.audio.src = this.url;

      return {
        duration:this.duration,
        waveform:this.waveform
      };

    } finally {
      await context.close();
    }
  }

  setTrim(start,length) {
    this.pause();

    if (!Number.isFinite(start) ||
        !Number.isFinite(length) ||
        !this.duration) {
      throw new Error("Invalid trim selection");
    }

    this.length = Math.min(
      30,this.duration,Math.max(1,length)
    );

    this.start = Math.max(
      0,Math.min(start,this.duration-this.length)
    );

    return {
      start:this.start,
      duration:this.length,
      end:this.start+this.length
    };
  }

  async play() {
    if (!this.url) return;

    this.pause();
    this.audio.currentTime = this.start;

    await this.audio.play();

    this.timer = setInterval(() => {
      if (this.audio.currentTime >=
          this.start+this.length ||
          this.audio.ended) {
        this.pause();
      }
    },40);
  }

  pause() {
    this.audio.pause();
    clearInterval(this.timer);
    this.timer = null;
  }

  dispose() {
    this.pause();

    this.audio.removeAttribute("src");
    this.audio.load();

    if (this.url) {
      URL.revokeObjectURL(this.url);
    }

    this.url = null;
    this.duration = 0;
    this.waveform = [];
    this.start = 0;
  }
}
