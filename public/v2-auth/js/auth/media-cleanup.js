export function createMediaCleanup() {

  const streams = new Set();

  let closed = false;

  function stopStream(stream) {

    for(const track of stream.getTracks()) {

      track.stop();

    }

  }

  function register(stream) {

    if(!stream ||
       typeof stream.getTracks !== "function") {

      throw new TypeError("Invalid media stream");

    }

    if(closed) {

      stopStream(stream);

      return false;

    }

    streams.add(stream);

    return true;

  }

  function release(stream) {

    if(streams.has(stream)) {

      stopStream(stream);

      streams.delete(stream);

    }

  }

  function dispose() {

    closed = true;

    for(const stream of streams) {

      stopStream(stream);

    }

    streams.clear();

  }

  return {

    register,

    release,

    dispose,

    isClosed:()=>closed

  };

}
