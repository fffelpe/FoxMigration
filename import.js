function webURL(raw) {
  if (typeof raw!=="string" || raw.length>65536) return null;
  try {
    const u=new URL(raw);
    if (["http:","https:"].includes(u.protocol) && !u.username && !u.password) return u.href;
  } catch { /* Skip malformed or internal URLs. */ }
  return null;
}

function parseBookmarks(text) {
  const data=JSON.parse(text.replace(/^\uFEFF/,""));
  const items=[];
  function walk(node,root,path) {
    if (!Array.isArray(node?.children) || path.length>100) throw new Error("Pasta inválida");
    for (const child of node.children) {
      if (items.length>=250000) throw new Error('Limite de favoritos excedido');
      const title=typeof child.name==="string" ? child.name : "";
      if (child.type==="folder") {
        const nested=[...path,title || "Sem nome"];
        items.push({root,path:nested});
        walk(child,root,nested);
      } else if (child.type==="url") {
        items.push({root,path,title,url:webURL(child.url)});
      }
    }
  }
  if (!data?.roots?.bookmark_bar) throw new Error("Arquivo de favoritos inválido");
  for (const [root,node] of Object.entries(data.roots)) {
    if (node?.children) walk(node,root,root==="synced"?["Celular (Chrome)"]:[]);
  }
  return items;
}

function parseHistory(buffer,visits,terms) {
  const select=historyTables(buffer);
  const searches=new Set(), pages=new Map();
  let skipped=0;
  const blocked=new Set();
  if (visits && !terms) {
    // Read only the identifiers for known search results.
    for (const [id] of select("keyword_search_terms",["url_id"],true)) blocked.add(id);
  }
  if (terms) {
    for (const [term] of select("keyword_search_terms",["term"])) {
      if (typeof term==="string" && term.trim()) searches.add(term.trim());
    }
  }
  if (visits) {
    for (const [id,raw,title] of select("urls",["id","url","title"])) {
      if (blocked.has(id)) continue;
      const url=webURL(raw);
      if (url) pages.set(id,{url,title:typeof title==="string"?title:"",times:new Set()});
    }
    for (const [id,stamp,transition] of select("visits",["url","visit_time","transition"])) {
      const time=Math.floor(stamp/1000)-11644473600000;
      const entry=pages.get(id);
      if (!entry || typeof stamp!=="number" || !Number.isFinite(time) || time<=0 || time>Date.now() || [3,4].includes(transition&255)) {
        skipped++;
      } else entry.times.add(time);
    }
  }
  return {searches,pages,skipped};
}

async function saveBookmarks(items,progress) {
  const cache=new Map();
  let added=0,folders=0,skipped=0,failed=0,processed=0;
  async function index(id) {
    if (!cache.has(id)) {
      const names=new Map(),urls=new Set();
      for (const child of await browser.bookmarks.getChildren(id)) {
        if (child.type==="folder" && !names.has(child.title)) names.set(child.title,child.id);
        if (child.url) urls.add(child.url);
      }
      cache.set(id,{names,urls});
    }
    return cache.get(id);
  }
  for (const item of items) {
    if (++processed%100===0) progress("Favoritos e pastas: "+processed+" / "+items.length);
    if (item.url===null) {skipped++;continue;}
    try {
      let parentId=item.root==="bookmark_bar"?"toolbar_____":"unfiled_____";
      for (const title of item.path) {
        const {names}=await index(parentId);
        if (!names.has(title)) {
          const folder=await browser.bookmarks.create({parentId,title,type:"folder"});
          names.set(title,folder.id);
          folders++;
        }
        parentId=names.get(title);
      }
      if (item.url) {
        const {urls}=await index(parentId);
        if (urls.has(item.url)) {skipped++;continue;}
        await browser.bookmarks.create({parentId,url:item.url,title:item.title});
        urls.add(item.url);
        added++;
      }
    } catch {failed++;}
  }
  return "Favoritos novos: "+added+" · Pastas criadas: "+folders+" · Ignorados: "+skipped+" · Falhas: "+failed;
}

async function saveVisits({pages,skipped},progress) {
  let added=0,failed=0,processed=0;
  for (const {url,title,times} of pages.values()) {
    if (++processed%50===0) progress("Páginas verificadas: "+processed+" / "+pages.size);
    if (!times.size) continue;
    let known;
    try {
      known=new Set((await browser.history.getVisits({url})).map(v=>Math.floor(v.visitTime)));
    } catch {failed+=times.size;continue;}
    for (const visitTime of times) {
      if (known.has(visitTime)) {skipped++;continue;}
      try {await browser.history.addUrl({url,title,visitTime});added++;}
      catch {failed++;}
    }
  }
  return "Visitas novas: "+added+" · Ignoradas: "+skipped+" · Falhas: "+failed;
}

async function saveTerms(searches) {
  const {searchTerms=[]}=await browser.storage.local.get("searchTerms");
  const merged=new Set(searchTerms);
  const before=merged.size;
  for (const term of searches) merged.add(term);
  await browser.storage.local.set({searchTerms:[...merged]});
  return "Novas pesquisas na extensão: "+(merged.size-before);
}
