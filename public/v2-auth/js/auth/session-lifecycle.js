import {
  createSessionResources
} from "./session-resources.js";

import {
  createMediaCleanup
} from "./media-cleanup.js";

export function createSessionLifecycle() {

  const resources = createSessionResources();

  const media = createMediaCleanup();

  resources.register(()=>{
    media.dispose();
  });

  function close() {

    media.dispose();

    return resources.dispose();

  }

  function onPageHide() {

    void close();

  }

  window.addEventListener(
    "pagehide",
    onPageHide,
    {once:true}
  );

  resources.register(()=>{

    window.removeEventListener(
      "pagehide",
      onPageHide
    );

  });

  return {

    resources,

    media,

    close,

    signal:resources.signal,

    isClosed:resources.isClosed

  };

}
