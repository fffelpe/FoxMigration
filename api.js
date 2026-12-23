"use strict";

this.chromeData = class extends ExtensionAPI {
  getAPI() {
    const { Sqlite } = ChromeUtils.importESModule("resource://gre/modules/Sqlite.sys.mjs");
    const { FormHistory } = ChromeUtils.importESModule("resource://gre/modules/FormHistory.sys.mjs");
    const WEB = /^https?:\/\//;

    function bases() {
      const home = Services.dirsvc.get("Home", Ci.nsIFile).path;
      const os = Services.appinfo.OS;
      if (os === "WINNT") return [PathUtils.join(Services.env.get("LOCALAPPDATA"), "Google", "Chrome", "User Data")];
      if (os === "Darwin") return [PathUtils.join(home, "Library", "Application Support", "Google", "Chrome")];
      return [PathUtils.join(home, ".config", "google-chrome"),
        PathUtils.join(home, ".var", "app", "com.google.Chrome", "config", "google-chrome")];
    }

    async function profiles() {
      const out = [];
      for (const base of bases()) {
        if (!(await IOUtils.exists(base))) continue;
        for (const p of await IOUtils.getChildren(base)) {
          if (/^(Default|Profile \d+)$/.test(PathUtils.filename(p))) out.push(p);
        }
      }
      return out;
    }

    async function history(profile, from) {
      const file = name => PathUtils.join(profile, name);
      const result = { visits: [], terms: [], top: null };
      if (!(await IOUtils.exists(file("History")))) return result;
      const tmp = await IOUtils.createUniqueDirectory(PathUtils.tempDir, "importar-chrome");
      let db;
      try {
        for (const name of ["History", "History-journal", "History-wal"]) {
          if (await IOUtils.exists(file(name))) await IOUtils.copy(file(name), PathUtils.join(tmp, name));
        }
        db = await Sqlite.openConnection({ path: PathUtils.join(tmp, "History") });
        const [row] = await db.execute("SELECT COALESCE(MAX(id), 0) FROM visits");
        result.top = row.getResultByIndex(0);
        const start = id => (id > result.top ? 0 : id);
        if (from.visits !== null) {
          const rows = await db.execute(
            `SELECT v.id, u.url, u.title, v.visit_time / 1000 - 11644473600000
             FROM visits v JOIN urls u ON u.id = v.url
             WHERE v.id > ? AND (v.transition & 255) NOT IN (3, 4) ORDER BY v.id`, [start(from.visits)]);
          result.visits = rows.map(r => [0, 1, 2, 3].map(i => r.getResultByIndex(i))).filter(v => WEB.test(v[1]));
        }
        if (from.search !== null) {
          const terms = await db.execute(
            "SELECT DISTINCT k.term FROM keyword_search_terms k JOIN visits v ON v.url = k.url_id WHERE v.id > ?",
            [start(from.search)]);
          result.terms = terms.map(r => r.getResultByIndex(0));
        }
        return result;
      } finally {
        await db?.close();
        await IOUtils.remove(tmp, { recursive: true });
      }
    }

    async function bookmarks(profile) {
      const out = [];
      const walk = (node, root, path) => {
        for (const c of node.children || []) {
          if (c.type === "folder") {
            const nested = [...path, c.name || "Sem nome"];
            out.push({ root, path: nested, type: "folder" });
            walk(c, root, nested);
          }
          else if (WEB.test(c.url)) out.push({ root, path, title: c.name || "", url: c.url });
        }
      };
      for (const name of ["Bookmarks", "AccountBookmarks"]) {
        const file = PathUtils.join(profile, name);
        if (!(await IOUtils.exists(file))) continue;
        const { roots = {} } = await IOUtils.readJSON(file);
        for (const [root, node] of Object.entries(roots)) walk(node, root, []);
      }
      return out;
    }

    return {
      chromeData: {
        async stamp() {
          const times = [];
          for (const p of await profiles()) {
            for (const name of ["History", "Bookmarks", "AccountBookmarks"]) {
              const info = await IOUtils.stat(PathUtils.join(p, name)).catch(() => null);
              if (info) times.push(info.lastModified);
            }
          }
          return times.join();
        },
        async read(since, sinceSearch, options) {
          const result = { profiles: [], errors: [] };
          for (const key of await profiles()) {
            const data = { key, visits: [], bookmarks: [], searchTop: null };
            if (options.history || options.searches) {
              try {
                const found = await history(key, {
                  visits: options.history ? since[key] || 0 : null,
                  search: options.searches ? sinceSearch[key] || 0 : null,
                });
                data.visits = found.visits;
                const changes = found.terms.filter(t => t && t.length < 200)
                  .map(value => ({ op: "bump", fieldname: "searchbar-history", value }));
                if (changes.length) await FormHistory.update(changes);
                if (options.searches) data.searchTop = found.top;
              } catch (e) {
                result.errors.push(`histórico: ${e}`);
              }
            }
            if (options.bookmarks) {
              try {
                data.bookmarks = await bookmarks(key);
              } catch (e) {
                result.errors.push(`favoritos: ${e}`);
              }
            }
            result.profiles.push(data);
          }
          return result;
        },
      },
    };
  }
};
