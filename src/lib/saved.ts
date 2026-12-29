const key = "notebook-saved";
export function saved(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export function initBookmarks() {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-save]");
  const message = document.querySelector<HTMLElement>("#notice")!;
  const feedback = message.querySelector("span")!;
  const openSaved = message.querySelector("a")!;
  let timer: ReturnType<typeof setTimeout>;
  function sync() {
    const ids = new Set(saved());
    for (const button of buttons) {
      const active = ids.has(button.dataset.save!);
      button.setAttribute("aria-pressed", String(active));
      button.title = active ? "Remove from saved" : "Save for later";
    }
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const id = button.dataset.save!;
      const list = new Set(saved());
      const adding = !list.delete(id);
      if (adding) list.add(id);
      try {
        localStorage.setItem(key, JSON.stringify([...list]));
        window.dispatchEvent(new Event("bookmarks"));
        feedback.textContent = adding ? "Saved on this device." : "Removed from saved.";
        openSaved.hidden = !adding;
      } catch {
        feedback.textContent = "Enable browser storage to save articles.";
        openSaved.hidden = true;
      }
      message.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        message.hidden = true;
      }, 4000);
    });
  }
  for (const event of ["storage", "pageshow", "bookmarks"]) window.addEventListener(event, sync);
  sync();
}
