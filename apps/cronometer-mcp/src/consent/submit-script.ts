import { createHash } from "node:crypto";

/**
 * Signing in to Cronometer can take several seconds, and each request can only
 * be completed once. Show progress and ignore further clicks until the browser
 * leaves the page. The form still works without this script.
 *
 * Buttons use aria-disabled because a disabled submit button is left out of the
 * form data, which would lose the allow/deny choice.
 */
export const SUBMIT_SCRIPT = `(() => {
  const form = document.querySelector("form");
  const buttons = [...form.querySelectorAll("button")];
  const labels = buttons.map((button) => button.textContent);
  let busy = false;
  const setBusy = (value, active) => {
    busy = value;
    form.setAttribute("aria-busy", String(value));
    buttons.forEach((button, index) => {
      button.setAttribute("aria-disabled", String(value));
      button.classList.toggle("loading", value && button === active);
      button.textContent = value && button === active ? button.dataset.busy : labels[index];
    });
  };
  form.addEventListener("submit", (event) => {
    if (busy) return event.preventDefault();
    setBusy(true, event.submitter ?? form.querySelector(".primary"));
  });
  addEventListener("pageshow", (event) => {
    if (event.persisted) setBusy(false);
  });
})();`;

/** Lets the Content-Security-Policy allow this script and no other. */
export const SUBMIT_SCRIPT_HASH = `'sha256-${createHash("sha256").update(SUBMIT_SCRIPT).digest("base64")}'`;
