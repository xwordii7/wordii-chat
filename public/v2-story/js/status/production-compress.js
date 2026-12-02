export async function compressProductionStory(blob) {
  if (!(blob instanceof Blob) ||
      !blob.type.startsWith("image/")) {
    throw new Error("Invalid image.");
  }

  const image = await createImageBitmap(blob);

  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    for (const maxSize of [1920,1440,1080,960,720,480]) {
      const scale = Math.min(
        1,maxSize/Math.max(image.width,image.height)
      );

      canvas.width = Math.max(
        1,Math.round(image.width*scale)
      );

      canvas.height = Math.max(
        1,Math.round(image.height*scale)
      );

      ctx.fillStyle = "#09090F";
      ctx.fillRect(0,0,canvas.width,canvas.height);

      ctx.drawImage(
        image,0,0,canvas.width,canvas.height
      );

      for (const quality of [.9,.8,.7,.6,.5,.4]) {
        const result = await new Promise(resolve =>
          canvas.toBlob(resolve,"image/jpeg",quality)
        );

        if (result && result.size <= 250000) {
          return result;
        }
      }
    }

    throw new Error("Unable to compress story.");
  } finally {
    image.close();
  }
}
