export function validateFileSignature(bytes,mimeType) {

  if(!(bytes instanceof Uint8Array) ||
     bytes.length < 12) return false;

  const match = (offset,values) =>
    values.every((value,i)=>bytes[offset+i]===value);

  const ascii = (offset,text) =>
    match(offset,[...text].map(c=>c.charCodeAt(0)));

  switch(mimeType) {

    case "image/jpeg":
      return match(0,[255,216,255]);

    case "image/png":
      return match(0,[137,80,78,71,13,10,26,10]);

    case "image/webp":
      return ascii(0,"RIFF") && ascii(8,"WEBP");

    case "video/mp4":
    case "audio/mp4":
      return ascii(4,"ftyp");

    case "video/webm":
    case "audio/webm":
      return match(0,[26,69,223,163]);

    case "audio/ogg":
      return ascii(0,"OggS");

    case "audio/mpeg":
      return ascii(0,"ID3") ||
        (bytes[0]===255 && (bytes[1]&224)===224);

    default:
      return false;

  }

}
