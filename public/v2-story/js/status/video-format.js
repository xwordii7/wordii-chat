export function getVideoFormat() {
  if (typeof MediaRecorder === "undefined") {
    return null;
  }

  const formats = [
    {
      mime:"video/mp4;codecs=avc1.42001f,mp4a.40.2",
      extension:"mp4"
    },
    {
      mime:"video/mp4",
      extension:"mp4"
    },
    {
      mime:"video/webm;codecs=vp9,opus",
      extension:"webm"
    },
    {
      mime:"video/webm;codecs=vp8,opus",
      extension:"webm"
    },
    {
      mime:"video/webm",
      extension:"webm"
    }
  ];

  return formats.find(format =>
    MediaRecorder.isTypeSupported(format.mime)
  ) || null;
}

export const VIDEO_EXPORT_CONFIG = Object.freeze({
  width:720,
  height:1280,
  fps:30,
  maxDuration:30,
  videoBitrate:4000000,
  audioBitrate:128000
});
