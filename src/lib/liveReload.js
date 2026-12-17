// Keeps the page up to date without a manual refresh ("hot reload" of the data).
//
// - Checks for new data every REFRESH_SECONDS while the tab is visible.
// - Checks right away when the visitor comes back to the tab (if the last check is older than MIN_GAP_SECONDS).
// - Does nothing while the tab is hidden, so a forgotten tab costs no requests.
// - A broken or half-saved file is ignored: the page keeps the last good data and tries again later.

export const REFRESH_SECONDS = 60;
const MIN_GAP_SECONDS = 10;

/**
 * @param {() => Promise<object>} load    downloads fresh data (throws on bad data)
 * @param {(data: object) => void} apply  called only when the data really changed
 * @param {() => string|null} signature   signature of the data currently on the page
 */
export function startLiveReload({ load, apply, signature }) {
  let timer = null;
  let running = false;
  let lastCheck = Date.now();

  async function check() {
    if (running) return;
    running = true;
    lastCheck = Date.now();
    try {
      const data = await load();
      if (data.signature !== signature()) apply(data);
    } catch (err) {
      console.warn("Live reload: keeping the current data.", err.message);
    } finally {
      running = false;
      schedule();
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (document.visibilityState === "visible") timer = setTimeout(check, REFRESH_SECONDS * 1000);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return clearTimeout(timer);
    if (Date.now() - lastCheck >= MIN_GAP_SECONDS * 1000) check();
    else schedule();
  });

  schedule();
}
