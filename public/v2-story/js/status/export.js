let exporting = false;

async function loadRenderer() {
  if (window.htmlToImage) {
    return window.htmlToImage;
  }

  await new Promise((resolve,reject) => {
    const script = document.createElement("script");

    script.src = new URL(
      "../../vendor/html-to-image.js",
      import.meta.url
    ).href;

    script.onload = resolve;
    script.onerror = reject;

    document.head.append(script);
  });

  if (!window.htmlToImage) {
    throw new Error("Export library unavailable");
  }

  return window.htmlToImage;
}

export async function exportStoryImage() {
  if (exporting) {
    throw new Error("Export already running");
  }

  const story = document.getElementById("storyCanvas");

  if (!story) {
    throw new Error("Story canvas unavailable");
  }

  if (story.querySelector("video")) {
    throw new Error("Video export is not supported yet");
  }

  exporting = true;

  try {
    const renderer = await loadRenderer();

    await document.fonts.ready;

    await Promise.all(
      [...story.querySelectorAll("img")]
        .map(image => image.decode())
    );

    const width = story.clientWidth;
    const height = story.clientHeight;

    if (!width || !height) {
      throw new Error("Story is not visible");
    }

    const image = await renderer.toCanvas(story,{
      pixelRatio:Math.min(4,1920/height),
      backgroundColor:"#09090F",

      filter:node => {
        if (!(node instanceof Element)) return true;

        return !node.matches(`
          .toolbar,
          .editor-close,
          .drawing-panel,
          .cover-remove,
          #stickerTrash,
          .preview-header,
          .preview-footer
        `);
      }
    });

    const output = document.createElement("canvas");

    output.width = 1080;
    output.height = 1920;

    const ctx = output.getContext("2d");

    ctx.fillStyle = "#09090F";
    ctx.fillRect(0,0,1080,1920);

    const scale = Math.min(
      1080/image.width,
      1920/image.height
    );

    const w = image.width*scale;
    const h = image.height*scale;

    ctx.drawImage(
      image,
      (1080-w)/2,
      (1920-h)/2,
      w,h
    );

    const blob = await new Promise(resolve =>
      output.toBlob(resolve,"image/jpeg",.94)
    );

    if (!blob) {
      throw new Error("Image export failed");
    }

    return {
      blob,
      width:1080,
      height:1920,
      type:"image/jpeg",
      filename:"wordii-story-"+Date.now()+".jpg"
    };

  } finally {
    exporting = false;
  }
}

export async function downloadStoryImage() {
  const result = await exportStoryImage();

  const url = URL.createObjectURL(result.blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = result.filename;

  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  },30000);

  return result;
}
