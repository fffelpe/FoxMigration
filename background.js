let busy = false;

async function status(text, badge = "") {
  browser.browserAction.setBadgeText({ text: badge });
  await browser.storage.local.set({ status: text });
  return text;
}

async function importHistory(key, visits, since, errors) {
  for (let i = 0; i < visits.length; i += 100) {
    const part = visits.slice(i, i + 100);
    await Promise.all(part.map(([, url, title, visitTime]) =>
      browser.history.addUrl({ url, title: title || "", visitTime }).catch(() => {
        if (!errors.includes("Algumas visitas não foram importadas.")) errors.push("Algumas visitas não foram importadas.");
      })));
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

async function importSelected(selection) {
  if (busy) return "Já existe uma importação em andamento.";
  const options = {
    bookmarks: selection?.bookmarks === true,
    searches: selection?.searches === true,
    history: selection?.history === true,
  };
  if (!Object.values(options).some(Boolean)) return "Selecione pelo menos uma categoria.";
  busy = true;
  try {
    await browser.storage.local.set({ options });
    await status("Importando…", "...");
    const keys = [];
    if (options.history) keys.push("since");
    if (options.searches) keys.push("sinceSearch");
    if (options.bookmarks) keys.push("done");
    const { since = {}, sinceSearch = {}, done = {} } = await browser.storage.local.get(keys);
    const { profiles, errors } = await browser.chromeData.read(since, sinceSearch, options);
    const index = bookmarkIndex();
    for (const p of profiles) {
      if (options.history) await importHistory(p.key, p.visits, since, errors);
      if (options.searches && p.searchTop != null) sinceSearch[p.key] = p.searchTop;
      if (options.bookmarks) await importBookmarks(p.key, p.bookmarks, done, errors, index);
    }
    if (options.searches) await browser.storage.local.set({ sinceSearch });
    if (!profiles.length) errors.push("Perfil do Chrome não encontrado.");
    return await status(errors[0] || "Importação concluída às " + new Date().toLocaleTimeString(), errors.length ? "!" : "");
  } catch {
    return await status("Falha na importação. Tente novamente.", "!");
  } finally {
    busy = false;
  }
}

browser.runtime.onMessage.addListener(message => {
  if (message?.type === "import-selected") return importSelected(message.options);
});
