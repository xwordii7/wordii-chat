export function createLoginLock(button) {

  let running = false;

  return {

    isRunning() {
      return running;
    },

    async run(action) {

      if (running) return;

      running = true;

      const originalText =
        button.textContent;

      button.disabled = true;
      button.textContent = "Signing in...";
      button.setAttribute("aria-busy","true");

      try {
        return await action();
      } finally {
        running = false;
        button.disabled = false;
        button.textContent = originalText;
        button.removeAttribute("aria-busy");
      }
    }
  };
}
