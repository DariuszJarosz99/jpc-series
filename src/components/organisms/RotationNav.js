import { html } from "../../lib/html.js";
import { ArrowButton } from "../atoms/index.js";
import { RotationSlot } from "../molecules/index.js";
import { t } from "../../locale/pl.js";

/**
 * Sticky top bar with the expansions of the current block.
 * Up to `slots` expansions: only those tiles, spaced like a full row and centered (no empty slots).
 * More than that: the row scrolls, with left/right buttons (see bindRotationNav).
 */
export const RotationNav = ({ expansions, slots }) => {
  const scrolls = expansions.length > slots;
  const row = html`<div class="rotation__slots ${scrolls ? "rotation__slots--scroll" : ""}" style="--slots: ${slots}; --count: ${expansions.length}">${expansions.map(RotationSlot)}</div>`;
  return html`<nav class="rotation-nav" aria-label="${t.rotation.eyebrow} ${t.rotation.title}">
    <div class="rotation">
      <div class="rotation__label"><span>${t.rotation.eyebrow}</span><strong>${t.rotation.title}</strong></div>
      ${scrolls
        ? html`<div class="rotation__track">
            ${ArrowButton({ direction: "left", label: t.rotation.prev, action: "rotation-prev" })}
            ${row}
            ${ArrowButton({ direction: "right", label: t.rotation.next, action: "rotation-next" })}
          </div>`
        : row}
    </div>
  </nav>`;
};

/** Marks names wider than their tile and stores how far (and how long) they scroll on hover. */
function measureNames(nav) {
  nav.querySelectorAll(".slot__name").forEach((box) => {
    const text = box.firstElementChild;
    const overflow = text.scrollWidth - (box.clientWidth - 8); // 8 = horizontal padding
    box.classList.toggle("is-long", overflow > 0);
    box.style.setProperty("--scroll-by", `${-Math.max(0, overflow)}px`);
    box.style.setProperty("--scroll-time", `${Math.max(2, overflow / 15)}s`); // about 15 px per second
  });
}

/**
 * Rotation behavior: long names scroll on hover; when the row scrolls, the arrows move it
 * by one slot and it starts with the current expansion in view.
 * Returns a controller to read and restore how far the row is scrolled (used after a data refresh).
 */
export function bindRotationNav(nav) {
  measureNames(nav);
  document.fonts?.ready.then(() => measureNames(nav)); // widths change once the display font loads
  const row = nav.querySelector(".rotation__slots--scroll");
  if (!row) return { getScroll: () => 0, setScroll() {} };
  const prev = nav.querySelector('[data-action="rotation-prev"]');
  const next = nav.querySelector('[data-action="rotation-next"]');
  // Distance between two neighbouring slots = one step
  const step = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
  const sync = () => {
    prev.disabled = row.scrollLeft <= 1;
    next.disabled = row.scrollLeft >= row.scrollWidth - row.clientWidth - 1;
  };
  prev.addEventListener("click", () => row.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => row.scrollBy({ left: step(), behavior: "smooth" }));
  row.addEventListener("scroll", sync, { passive: true });
  new ResizeObserver(sync).observe(row);

  // Show the current expansion: scroll so that it is the last visible slot (earlier ones stay in view)
  const current = row.querySelector(".slot--current");
  if (current) {
    const s = step();
    const visible = Math.max(1, Math.floor((row.clientWidth + 1) / s + 0.2));
    const index = [...row.children].indexOf(current);
    row.scrollLeft = Math.max(0, (index - visible + 1) * s);
  }
  sync();
  return {
    getScroll: () => row.scrollLeft,
    setScroll(left) { row.scrollLeft = left; sync(); },
  };
}
