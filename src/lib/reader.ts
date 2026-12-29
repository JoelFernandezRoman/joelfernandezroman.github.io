const toc = document.querySelector<HTMLDetailsElement>(".contents details");
const narrow = matchMedia("(max-width: 999px)");
const syncToc = () => {
  if (toc) toc.open = !narrow.matches;
};
syncToc();
narrow.addEventListener("change", syncToc);
toc?.addEventListener("click", (e) => {
  if (narrow.matches && (e.target as HTMLElement).closest("a")) toc.open = false;
});

const prose = document.querySelector<HTMLElement>(".prose")!;
const bar = document.getElementById("progress")!;
for (const table of prose.querySelectorAll<HTMLTableElement>(":scope > table")) {
  const region = document.createElement("div");
  region.className = "table-scroll";
  table.before(region);
  region.append(table);
  new ResizeObserver(() => {
    if (region.scrollWidth > region.clientWidth) {
      region.tabIndex = 0;
      region.setAttribute("role", "region");
      region.setAttribute(
        "aria-label",
        "Scrollable table. " + [...table.querySelectorAll("th")].map((th) => th.textContent).join(", "),
      );
    } else {
      region.removeAttribute("role");
      region.removeAttribute("aria-label");
      region.removeAttribute("tabindex");
    }
  }).observe(region);
}
for (const link of prose.querySelectorAll<HTMLAnchorElement>('a[href^="/examples/"]')) {
  link.download = link.pathname.split("/").pop()!;
}
const headings = [...prose.querySelectorAll<HTMLHeadingElement>("h2[id],h3[id]")];
for (const h of headings) {
  if (h.querySelector("a")) continue;
  const anchor = document.createElement("a");
  anchor.href = "#" + h.id;
  anchor.className = "section-link";
  anchor.append(...h.childNodes);
  h.append(anchor);
}
const sectionLinks = [...document.querySelectorAll<HTMLAnchorElement>(".contents a")];
const sections = sectionLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);
let previous = -1;
function updateReadPosition() {
  const end = prose.getBoundingClientRect().bottom + scrollY - innerHeight;
  const percent = Math.max(0, Math.min(1, scrollY / Math.max(1, end)));
  bar.style.transform = "scaleX(" + percent + ")";
  let current = sections.findLastIndex((section) => section?.getBoundingClientRect().top <= 148);
  if (percent >= 1) current = sections.length - 1;
  if (current === previous) return;
  sectionLinks[previous]?.removeAttribute("aria-current");
  sectionLinks[current]?.setAttribute("aria-current", "location");
  previous = current;
}
let pending = false;
function scheduleUpdate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    updateReadPosition();
  });
}
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
new ResizeObserver(scheduleUpdate).observe(prose);
updateReadPosition();

for (const button of prose.querySelectorAll<HTMLButtonElement>(".copy")) {
  let timer: ReturnType<typeof setTimeout>;
  const pre = button.closest("figure")!.querySelector("pre")!;
  const code = pre.querySelector("code")!;
  const wrap = document.createElement("button");
  wrap.className = "wrap-code";
  wrap.type = "button";
  wrap.textContent = "Wrap";
  wrap.setAttribute("aria-label", "Wrap long lines");
  wrap.setAttribute("aria-pressed", "false");
  wrap.hidden = true;
  button.before(wrap);
  wrap.addEventListener("click", () => {
    const active = pre.classList.toggle("wrapped");
    wrap.setAttribute("aria-pressed", String(active));
  });
  const updateWrap = () => {
    if (!pre.classList.contains("wrapped")) wrap.hidden = pre.scrollWidth <= pre.clientWidth;
  };
  new ResizeObserver(updateWrap).observe(pre);
  document.fonts.ready.then(updateWrap);
  const original = button.getAttribute("aria-label")!;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent || "");
      button.textContent = "Copied";
      button.dataset.copied = "true";
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(code);
      button.textContent = "Selected";
    }
    button.setAttribute("aria-live", "polite");
    button.setAttribute("aria-label", button.textContent);
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = "Copy";
      button.setAttribute("aria-label", original);
      delete button.dataset.copied;
    }, 2100);
  });
}
