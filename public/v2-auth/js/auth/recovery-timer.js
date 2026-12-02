export function createRecoveryTimer(onTick,onEnd) {

  let timer = null;

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function start(seconds=60) {

    stop();

    const end = Date.now() + seconds*1000;

    function tick() {

      const remaining = Math.max(
        0,
        Math.ceil((end-Date.now())/1000)
      );

      const minutes = String(
        Math.floor(remaining/60)
      ).padStart(2,"0");

      const secs = String(
        remaining%60
      ).padStart(2,"0");

      onTick(`${minutes}:${secs}`);

      if(remaining===0) {
        stop();
        onEnd();
      }

    }

    timer = setInterval(tick,250);
    tick();

  }

  return {start,stop};

}
