let busy = false, again = false, lastStamp = "";

function status(text, badge = "") {
  browser.browserAction.setBadgeText({ text: badge });
  browser.storage.local.set({ status: text });
}

async function importHistory(key, visits, since) {
  for (let i = 0; i < visits.length; i += 100) {
    const part = visits.slice(i, i + 100);
    await Promise.all(part.map(([, url, title, visitTime]) =>
      browser.history.addUrl({ url, title: title || "", visitTime }).catch(e => console.warn(url, e))));
    since[key] = part[part.length - 1][0];
    await browser.storage.local.set({ since });
  }
}

function bookmarkIndex() {
  // Keep each destination folder indexed only for this sync.
  const cache = new Map();
  return async parentId => {
    if (!cache.has(parentId)) {
      const folders = new Map(), urls = new Set();
      for (const child of await browser.bookmarks.getChildren(parentId)) {
        if (child.type === "folder" && !folders.has(child.title)) folders.set(child.title, child.id);
        if (child.url) urls.add(child.url);
      }
      cache.set(parentId, { folders, urls });
    }
    return cache.get(parentId);
  };
}

async function importBookmarks(profile, items, done, errors, index) {
  for (const b of items) {
    const isFolder = b.type === "folder";
    const key = JSON.stringify([profile, b.root, b.path, isFolder ? null : b.url]);
    if (done[key]) continue;
    try {
      const url = isFolder ? null : new URL(b.url);
      if (url && !["http:", "https:"].includes(url.protocol)) continue;
      let parentId = b.root === "bookmark_bar" ? "toolbar_____" : "unfiled_____";
      const path = b.root === "synced" ? ["Celular (Chrome)", ...b.path] : b.path;
      for (const title of path) {
        const { folders } = await index(parentId);
        if (!folders.has(title)) {
          const folder = await browser.bookmarks.create({ parentId, title, type: "folder" });
          folders.set(title, folder.id);
        }
        parentId = folders.get(title);
      }
      if (url) {
        const { urls } = await index(parentId);
        if (!urls.has(url.href)) {
          await browser.bookmarks.create({ parentId, title: b.title, url: url.href });
          urls.add(url.href);
        }
      }
      done[key] = 1;
    } catch {
      if (!errors.includes("Falha ao importar favoritos.")) errors.push("Falha ao importar favoritos.");
    }
  }
  await browser.storage.local.set({ done });
}

async function sync(force) {
  if (busy) { again = again || force; return; }
  busy = true;
  try {
    const stored = await browser.storage.local.get(["options", "since", "sinceSearch", "done"]);
    const { options, since = {}, done = {}, sinceSearch = { ...since } } = stored;
    await browser.storage.local.set({ sinceSearch });
    if (!options) return status("Escolha o que importar.", "?");
    if (!Object.values(options).some(Boolean)) return status("Nada marcado para importar.");
    const stamp = await browser.chromeData.stamp();
    if (!force && stamp === lastStamp) return;
    status("Sincronizando…", "...");
    const { profiles, errors } = await browser.chromeData.read(since, sinceSearch, options);
    const index = bookmarkIndex();
    for (const p of profiles) {
      await importHistory(p.key, p.visits, since);
      if (p.searchTop !== null) sinceSearch[p.key] = p.searchTop;
      if (options.bookmarks) await importBookmarks(p.key, p.bookmarks, done, errors, index);
    }
    await browser.storage.local.set({ sinceSearch });
    if (!profiles.length) errors.push("Perfil do Chrome não encontrado.");
    lastStamp = errors.length ? null : stamp;
    status(errors[0] || "Atualizado às " + new Date().toLocaleTimeString(), errors.length ? "!" : "");
  } catch (e) {
    status(e.message, "!");
  } finally {
    busy = false;
    if (again) { again = false; sync(true); }
  }
}

browser.runtime.onMessage.addListener(msg => { if (msg === "sync") sync(true); });
setInterval(() => sync(false), 2 * 60 * 1000);
sync(true);
