const LOVABLE_HOME = "https://lovable.dev/";
const STORAGE_KEY = "zoneCompanionShortcuts";

const els = {
  tabState: document.querySelector("#tabState"),
  tabTitle: document.querySelector("#tabTitle"),
  tabMeta: document.querySelector("#tabMeta"),
  openLovable: document.querySelector("#openLovable"),
  saveShortcut: document.querySelector("#saveShortcut"),
  shortcutList: document.querySelector("#shortcutList"),
  emptyShortcuts: document.querySelector("#emptyShortcuts"),
  clearShortcuts: document.querySelector("#clearShortcuts"),
  toast: document.querySelector("#toast")
};

let activeTab = null;
let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function isLovableUrl(value) {
  try {
    const url = new URL(value);
    return url.hostname === "lovable.dev" || url.hostname.endsWith(".lovable.dev") || url.hostname.endsWith(".lovable.app");
  } catch {
    return false;
  }
}

function projectLabel(value) {
  try {
    const url = new URL(value);
    const parts = url.pathname.split("/").filter(Boolean);
    const projectIndex = parts.indexOf("projects");
    if (projectIndex >= 0 && parts[projectIndex + 1]) {
      return `Project ${parts[projectIndex + 1].slice(0, 8)}… · ${url.hostname}`;
    }
    return url.hostname + (url.pathname === "/" ? "" : url.pathname);
  } catch {
    return "Local browser tab";
  }
}

async function loadActiveTab() {
  if (!globalThis.chrome?.tabs?.query) {
    els.tabState.textContent = "Preview";
    els.tabTitle.textContent = "Open this popup inside Chrome";
    els.tabMeta.textContent = "The extension only reads the active tab title and URL.";
    els.saveShortcut.disabled = true;
    return;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tab || null;

  if (!activeTab?.url) {
    els.tabState.textContent = "No tab";
    els.tabTitle.textContent = "No active tab found";
    els.tabMeta.textContent = "Open Lovable to save a project shortcut.";
    els.saveShortcut.disabled = true;
    return;
  }

  const lovable = isLovableUrl(activeTab.url);
  els.tabState.textContent = lovable ? "Lovable tab" : "Other tab";
  els.tabState.classList.toggle("ready", lovable);
  els.tabTitle.textContent = activeTab.title || "Untitled tab";
  els.tabMeta.textContent = projectLabel(activeTab.url);
  els.saveShortcut.disabled = !lovable;
  els.saveShortcut.textContent = lovable ? "Save shortcut" : "Open Lovable first";
}

async function getShortcuts() {
  if (!globalThis.chrome?.storage?.local) return [];
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
}

async function setShortcuts(shortcuts) {
  if (!globalThis.chrome?.storage?.local) return;
  await chrome.storage.local.set({ [STORAGE_KEY]: shortcuts });
}

async function renderShortcuts() {
  const shortcuts = await getShortcuts();
  els.shortcutList.replaceChildren();
  els.emptyShortcuts.hidden = shortcuts.length > 0;
  els.clearShortcuts.hidden = shortcuts.length === 0;

  for (const shortcut of shortcuts) {
    const row = document.createElement("div");
    row.className = "shortcut";

    const open = document.createElement("button");
    open.className = "shortcut-main";
    open.type = "button";
    const title = document.createElement("strong");
    title.textContent = shortcut.title || "Lovable project";
    const meta = document.createElement("span");
    meta.textContent = projectLabel(shortcut.url);
    open.append(title, meta);
    open.addEventListener("click", () => chrome.tabs.create({ url: shortcut.url }));

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Remove shortcut";
    remove.setAttribute("aria-label", `Remove ${shortcut.title || "shortcut"}`);
    remove.addEventListener("click", async () => {
      const next = (await getShortcuts()).filter((item) => item.url !== shortcut.url);
      await setShortcuts(next);
      await renderShortcuts();
      showToast("Shortcut removed");
    });

    row.append(open, remove);
    els.shortcutList.append(row);
  }
}

els.openLovable.addEventListener("click", () => {
  if (globalThis.chrome?.tabs?.create) chrome.tabs.create({ url: LOVABLE_HOME });
  else window.open(LOVABLE_HOME, "_blank", "noopener,noreferrer");
});

els.saveShortcut.addEventListener("click", async () => {
  if (!activeTab?.url || !isLovableUrl(activeTab.url)) return;
  const shortcuts = await getShortcuts();
  const next = [
    { title: activeTab.title || "Lovable project", url: activeTab.url, savedAt: Date.now() },
    ...shortcuts.filter((item) => item.url !== activeTab.url)
  ].slice(0, 12);
  await setShortcuts(next);
  await renderShortcuts();
  showToast("Shortcut saved locally");
});

els.clearShortcuts.addEventListener("click", async () => {
  await setShortcuts([]);
  await renderShortcuts();
  showToast("Shortcuts cleared");
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.prompt);
      showToast("Prompt copied");
    } catch {
      showToast("Copy failed — try again");
    }
  });
});

loadActiveTab().catch(() => {
  els.tabState.textContent = "Unavailable";
  els.tabTitle.textContent = "Could not read the active tab";
  els.tabMeta.textContent = "You can still open Lovable and copy prompt starters.";
});
renderShortcuts().catch(() => showToast("Could not load shortcuts"));
