// Small helpers only. Without this file every page, link and expandable card still works.

// Site menu: browsers open it from the button's own attributes; this covers the older ones.
const drawer = document.getElementById("drawer");
if (!("command" in HTMLButtonElement.prototype)) {
  for (const button of document.querySelectorAll('[commandfor="drawer"]')) {
    button.addEventListener("click", () => (drawer.open ? drawer.close() : drawer.showModal()));
  }
}
drawer.addEventListener("click", (e) => {
  if (e.target === drawer || e.target.closest("a")) drawer.close();
});

// Order group: closes when you leave it, press Escape or choose something.
const order = document.querySelector(".order");
addEventListener("click", (e) => {
  if (!order.contains(e.target) || e.target.closest(".order a")) order.open = false;
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !order.open) return;
  order.open = false;
  order.querySelector("summary").focus();
});
order.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !order.contains(e.relatedTarget)) order.open = false;
});

// A link to a part of the menu also opens it.
function openTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches("details.module")) return;
  target.open = true;
  target.scrollIntoView();
}
addEventListener("hashchange", openTarget);
openTarget();

// Journey: marks the chapter on screen in the timeline.
const slides = document.querySelector(".slides");
if (slides) {
  const timeline = document.querySelector(".timeline");
  const links = [...timeline.querySelectorAll("a")];
  const mark = () => {
    const now = Math.min(links.length - 1, Math.max(0, Math.round(slides.scrollLeft / slides.clientWidth)));
    timeline.style.setProperty("--now", now);
    links.forEach((link, i) => {
      link.classList.toggle("done", i < now);
      if (i === now) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
  };
  slides.addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);
  mark();
}
