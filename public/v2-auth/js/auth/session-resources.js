export function createSessionResources() {

  const resources = new Set();

  const controller = new AbortController();

  let closed = false;

  function register(cleanup) {

    if(typeof cleanup !== "function") {
      throw new TypeError("Cleanup required");
    }

    if(closed) {

      Promise.resolve()
        .then(()=>cleanup())
        .catch(()=>{});

      return;

    }

    resources.add(cleanup);

  }

  async function dispose() {

    if(closed) return;

    closed = true;

    controller.abort();

    const pending = [...resources];

    resources.clear();

    await Promise.allSettled(
      pending.map(async cleanup=>{
        await cleanup();
      })
    );

  }

  return {

    register,

    dispose,

    signal:controller.signal,

    isClosed:()=>closed

  };

}
