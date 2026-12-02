import { checkUsername } from "./username.js";
import { validateUsername } from "./validation.mjs";

const input = document.getElementById("username");

const status = document.createElement("p");
status.id = "usernameStatus";
status.setAttribute("aria-live", "polite");

input.closest(".username-box").after(status);

let timer;
let requestId = 0;

function show(text, state) {
  status.textContent = text;
  status.dataset.state = state;
}

input.addEventListener("input", () => {
  clearTimeout(timer);
  const id = ++requestId;

  if (!input.value.trim()) {
    show("", "neutral");
    return;
  }

  try {
    validateUsername(input.value);
  } catch {
    show("Enter a valid username.", "error");
    return;
  }

  show("Checking username...", "neutral");

  timer = setTimeout(async () => {
    try {
      const result = await checkUsername(input.value);

      if (id !== requestId) return;

      if (result.available === true) {
        show("✓ Username is available", "success");
      } else if (result.available === false) {
        show("Username is already taken.", "error");
      } else {
        show(
          "Availability will be confirmed during registration.",
          "neutral"
        );
      }
    } catch {
      if (id === requestId) {
        show("Unable to check username.", "neutral");
      }
    }
  }, 650);
});
