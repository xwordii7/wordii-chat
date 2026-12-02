export function connectPasswordVisibility(
  input,
  button
) {

  button.type = "button";

  button.setAttribute(
    "aria-label","Show password"
  );

  button.setAttribute(
    "aria-pressed","false"
  );

  button.addEventListener("click",()=>{

    const visible =
      input.type === "password";

    input.type = visible
      ? "text"
      : "password";

    button.setAttribute(
      "aria-label",
      visible
        ? "Hide password"
        : "Show password"
    );

    button.setAttribute(
      "aria-pressed",
      String(visible)
    );

    button.textContent =
      visible ? "Hide" : "Show";

  });

}
