const el=id=>document.getElementById(id);
const output=document.querySelector("output");
const progress=text=>{output.textContent=text;};
el("version").textContent=browser.runtime.getManifest().version;
const form=document.querySelector("form");
function refresh() {
  const marks=el("marks").checked;
  const history=el("visits").checked || el("terms").checked;
  el("notice").hidden=!el("terms").checked;
  el("bm").hidden=!marks;
  el("hist").hidden=!history;
  el("start").disabled=!(marks || history) || (marks && !el("book").files.length) ||
    (history && !el("database").files.length);
}
form.addEventListener("change",()=>{refresh();progress("");});
refresh();

async function migrate() {
  const reports=[];
  const visits=el("visits").checked, terms=el("terms").checked;
  const books=el("marks").checked ? [...el("book").files] : [];
  const history=visits||terms ? el("database").files[0] : null;
  if (books.reduce((n,f)=>n+f.size,0)>32*1024*1024 || history?.size>256*1024*1024) {
    progress("Limites por importação: 32 MB de favoritos e 256 MB de histórico.");
    return;
  }
  progress("Lendo os arquivos selecionados…");
  const items=[];
  let parsed;
  try {
    for (const book of books) {
      for (const item of parseBookmarks(await book.text())) items.push(item);
    }
  } catch {progress("Confira o formato de Bookmarks ou AccountBookmarks e o limite de 250 mil itens por arquivo.");return;}
  if (history) {
    try {parsed=parseHistory(await history.arrayBuffer(),visits,terms);}
    catch {
      progress("Não foi possível ler History. Feche o Chrome e verifique o arquivo. Se o perfil não tiver tabela de pesquisas, tente somente a navegação.");
      return;
    }
  }
  if (books.length) reports.push(await saveBookmarks(items,progress));
  if (terms) {
    try {reports.push(await saveTerms(parsed.searches));}
    catch {reports.push("Não foi possível salvar as pesquisas. Confira o espaço disponível.");}
  }
  if (visits) reports.push(await saveVisits(parsed,progress));
  progress(reports.join("\n"));
}

form.addEventListener("submit",async event=>{
  event.preventDefault();
  if (el("start").disabled) return;
  const permissions=[];
  if (el("marks").checked) permissions.push("bookmarks");
  if (el("visits").checked) permissions.push("history");
  el("choices").disabled=el("start").disabled=el("clear").disabled=true;
  try {
    if (permissions.length && !await browser.permissions.request({permissions})) {
      progress("Permissão negada. Nenhum dado foi importado.");
      return;
    }
    await navigator.locks.request("foxmigration",{ifAvailable:true},async lock=>{
      if (!lock) return progress("Já existe uma importação em outra aba.");
      await migrate();
    });
  } catch {progress("Operação interrompida. Verifique os dados já importados antes de repetir.");}
  finally {
    el("choices").disabled=el("clear").disabled=false;
    refresh();
    if (el("saved").open) loadTerms();
  }
});

let saved=[];
function render() {
  const query=el("filter").value.toLocaleLowerCase();
  const matches=saved.filter(term=>term.toLocaleLowerCase().includes(query));
  const list=document.querySelector("ul");
  list.replaceChildren();
  for (const term of matches.slice(0,100)) {
    const li=document.createElement("li");
    li.textContent=term;
    list.append(li);
  }
  el("count").textContent=matches.length+" resultado(s). Exibindo até 100. Use o filtro para refinar.";
}
let revision=0;
function hideTerms() {
  revision++;
  saved=[];
  el("filter").value="";
  render();
}
async function loadTerms() {
  const request=++revision;
  try {
    const data=await browser.storage.local.get("searchTerms");
    if (request!==revision || !el("saved").open) return;
    saved=data.searchTerms || [];
    render();
  } catch {
    if (request===revision) {
      hideTerms();
      el("count").textContent="Não foi possível ler as pesquisas.";
    }
  }
}
el("saved").addEventListener("toggle",()=>{
  el("erase").textContent="";
  if (el("saved").open) loadTerms();
  else hideTerms();
});
el("filter").addEventListener("input",render);
el("clear").addEventListener("click",async()=>{
  if (!confirm("Apagar todos os termos de pesquisa salvos pela FoxMigration?")) return;
  try {
    await navigator.locks.request("foxmigration",()=>browser.storage.local.remove("searchTerms"));
    hideTerms();
    el("erase").textContent="Pesquisas apagadas da extensão. Favoritos e histórico do Firefox permanecem.";
  } catch {
    el("erase").textContent="Não foi possível apagar as pesquisas. Tente novamente.";
  }
});
browser.storage.onChanged.addListener((changes,area)=>{
  if (area!=="local" || !changes.searchTerms) return;
  if (!changes.searchTerms.newValue) hideTerms();
  else if (el("saved").open) loadTerms();
});
