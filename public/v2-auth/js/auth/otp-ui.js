let timer = null;

export function startResendCountdown(seconds = 30) {
  const button = document.getElementById("resend");

  if (!button) return;

  clearInterval(timer);

  let remaining = seconds;

  button.disabled = true;
  button.textContent = `Resend OTP in ${remaining}s`;

  timer = setInterval(() => {
    remaining--;

    if (remaining <= 0) {
      clearInterval(timer);
      button.disabled = false;
      button.textContent = "Resend OTP";
      return;
    }

    button.textContent = `Resend OTP in ${remaining}s`;
  }, 1000);
}

export function setLoading(active, label) {
  const button = document.getElementById("next");

  if (!button) return;

  button.disabled = active;
  button.classList.toggle("loading", active);
  button.textContent = label;
}
