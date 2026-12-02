export function showSplash() {
    if (document.getElementById("wordiiSplash")) return;

    const splash = document.createElement("div");
    splash.id = "wordiiSplash";

    splash.innerHTML = `
      <img class="splash-art"
        src="/assets/logo/wordii-splash.png"
        alt="Wordii Chat from Xwordii IQ">

      <div class="loading-panel">
        <div class="loading-percent">0%</div>
        <div class="loading-track">
          <div class="loading-fill"></div>
        </div>
      </div>
    `;

    document.body.appendChild(splash);

    const fill = splash.querySelector(".loading-fill");
    const percent = splash.querySelector(".loading-percent");
    const start = performance.now();

    function frame(now) {
        const value = Math.min(
            Math.floor((now-start)/25),100
        );

        fill.style.width = value+"%";
        percent.textContent = value+"%";

        if (value < 100) {
            requestAnimationFrame(frame);
        } else {
            splash.classList.add("finished");
            setTimeout(() => splash.remove(),350);
        }
    }

    requestAnimationFrame(frame);
}
