const {DatabaseSync}=require("node:sqlite");
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const test=require("node:test");
const dir=__dirname + "/";
const nodes=[],visits=[],store={};
const browser={
  bookmarks:{getChildren:async id=>nodes.filter(n=>n.parentId===id),create:async item=>{
    const node={...item,id:String(nodes.length+1)};nodes.push(node);return node;
  }},
  history:{getVisits:async({url})=>visits.filter(v=>v.url===url),addUrl:async v=>visits.push(v)},
  storage:{local:{get:async()=>store,set:async data=>Object.assign(store,data)}}
};
const ctx=vm.createContext({browser,TextDecoder,URL});
for(const file of ["api.js","import.js"]) vm.runInContext(fs.readFileSync(dir+file,"utf8"),ctx);
const db=new DatabaseSync(":memory:");
db.exec("PRAGMA page_size=512;CREATE TABLE urls(id INTEGER PRIMARY KEY,url LONGVARCHAR,title LONGVARCHAR,visit_count INTEGER);CREATE TABLE visits(id INTEGER PRIMARY KEY,url INTEGER,visit_time INTEGER,from_visit INTEGER,transition INTEGER);CREATE TABLE keyword_search_terms(keyword_id INTEGER,url_id INTEGER,term LONGVARCHAR,normalized_term LONGVARCHAR)");
const stamp=BigInt(Date.UTC(2024,1,1)+11644473600000)*1000n;
for(let i=1;i<=600;i++) {
 db.prepare("INSERT INTO urls VALUES (?,?,?,1)").run(i,"https://example.org/"+i,i===2?"á".repeat(4000):"Página "+i);
 db.prepare("INSERT INTO visits VALUES (?,?,?,0,0)").run(i,i,stamp);
}
db.exec("INSERT INTO keyword_search_terms VALUES(1,1,'São Paulo','são paulo'),(1,1,'São Paulo','são paulo');INSERT INTO urls VALUES(601,'file:///x','x',1); INSERT INTO visits VALUES(601,601,13351219200000000,0,0)");
const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'fox-check-'));
const file=require('node:path').join(tmp,'History');
db.prepare("VACUUM INTO ?").run(file);
const buffer=Uint8Array.from(fs.readFileSync(file)).buffer;
db.close();
fs.unlinkSync(file);fs.rmdirSync(tmp);
const noop=()=>{};
test("manifesto MV3 sem APIs privilegiadas",()=>{
 const m=JSON.parse(fs.readFileSync(dir+"manifest.json","utf8").replace(/^\uFEFF/,""));
 assert.equal(m.manifest_version,3);
 assert(!m.experiment_apis);
 for(const f of [...m.background.scripts,...Object.values(m.icons)])assert(fs.existsSync(dir+f));
});
test("SQLite com páginas internas, texto longo e URL local",()=>{
 const r=ctx.parseHistory(buffer,true,true);
 assert.equal(r.pages.get(2).title.length,4000);
 assert.equal(r.pages.size,600);assert.equal(r.skipped,1);
 assert.deepEqual([...r.searches],["São Paulo"]);
});
test("pesquisas isoladas sem duplicação",async()=>{
 const r=ctx.parseHistory(buffer,false,true);
 assert.equal(r.pages.size,0);
 await ctx.saveTerms(r.searches);await ctx.saveTerms(r.searches);
 assert.deepEqual([...store.searchTerms],["São Paulo"]);
});
test("visitas com data original e reimportação",async()=>{
 const r=ctx.parseHistory(buffer,true,false);
 assert.equal(r.searches.size,0);assert(!r.pages.has(1));
 await ctx.saveVisits(r,noop);await ctx.saveVisits(r,noop);
 assert.equal(visits.length,599);assert.equal(visits[0].visitTime,Date.UTC(2024,1,1));
});
test("favoritos, pastas vazias, duplicação e protocolos internos",async()=>{
 const data=JSON.stringify({roots:{bookmark_bar:{children:[{name:"Vazia",type:"folder",children:[]},{name:"Site",type:"url",url:"https://example.org"},{type:"url",url:"javascript:void(0)"}]}}});
 const items=ctx.parseBookmarks(data);
 await ctx.saveBookmarks(items,noop);await ctx.saveBookmarks(items,noop);
 assert.equal(nodes.length,2);assert.equal(nodes[0].title,"Vazia");
});
test("recusa arquivos inválidos",()=>{
 assert.throws(()=>ctx.parseHistory(buffer.slice(0,500),true,true));
 assert.throws(()=>ctx.parseBookmarks("{}"));
});
test("ID da Mozilla, rede bloqueada e permissões opcionais",()=>{
 const m=JSON.parse(fs.readFileSync(dir+"manifest.json","utf8"));
 assert.equal(m.browser_specific_settings.gecko.id,"foxmigration-importador@extensao.local");
 assert.deepEqual(m.permissions,["storage"]);
 assert.deepEqual(m.optional_permissions,["bookmarks","history"]);
 assert.match(m.content_security_policy.extension_pages,/connect-src 'none'/);
 assert.deepEqual(m.browser_specific_settings.gecko.data_collection_permissions.required,["none"]);
});
test("rejeita URLs com credenciais ou protocolos locais",()=>{
 for(const u of ["https://teste:exemplo@example.org","file:///a","data:text/plain,test","about:config","javascript:void(0)"])assert.equal(ctx.webURL(u),null);
});
test("nenhum acesso ao Chrome ao iniciar",()=>{
 let opens=0,click;
 vm.runInNewContext(fs.readFileSync(dir+"background.js","utf8"),{browser:{
   action:{onClicked:{addListener:cb=>click=cb}},tabs:{create:()=>opens++},runtime:{getURL:x=>x}
 }});
 assert.equal(opens,0);click();assert.equal(opens,1);
});
function fixture() {
 const controls={};
 const get=id=>controls[id]??={files:[],addEventListener(event,fn){this[event]=fn},replaceChildren(){},value:""};
 const permissions=[],removed=[];
 const env=vm.createContext({
   document:{getElementById:get,querySelector:get},
   browser:{
    permissions:{request:async ({permissions:p})=>{permissions.push([...p]);return false}},
    runtime:{getManifest:()=>({version:"2.4.2"})},
    storage:{onChanged:{addListener(){}},local:{get:async()=>({}),remove:async key=>removed.push(key)}}
   },
   confirm:()=>true,navigator:{locks:{request:async (key,...args)=>args.at(-1)(true)}}
 });
 vm.runInContext(fs.readFileSync(dir+"popup.js","utf8"),env);
 return {get,permissions,removed,env};
}
test("negação de permissão interrompe antes de ler arquivos",async()=>{
 for(const cat of ["marks","visits"]){
   const {get,permissions}=fixture();
   get(cat).checked=true;
   get("book").files=get("database").files=[{}];
   get("form").change();await get("form").submit({preventDefault(){}});
   assert.deepEqual(permissions,[[cat==="marks"?"bookmarks":"history"]]);
   assert.match(get("output").textContent,/negada/);
 }
});
test("pesquisas isoladas não exigem acesso ao histórico do Firefox",async()=>{
 const {get,permissions,env}=fixture();
 get("terms").checked=true;get("database").files=[{size:10,arrayBuffer:async()=>buffer}];
 env.parseHistory=ctx.parseHistory;env.saveTerms=async()=> "ok";
 get("form").change();await get("form").submit({preventDefault(){}});
 assert.equal(get("output").textContent,"ok");assert.equal(permissions.length,0);
});
test("apagar pesquisas limpa filtro e armazenamento",async()=>{
 const {get,removed}=fixture();
 get("filter").value="exemplo";
 await get("clear").click();
 assert.deepEqual(removed,["searchTerms"]);assert.equal(get("filter").value,"");
});
test("visita recusada pode ser tentada novamente",async()=>{
 const data={pages:new Map([[1,{url:"https://example.net",times:new Set([1234])}]]),skipped:0};
 const add=browser.history.addUrl;
 browser.history.addUrl=async()=>{throw Error("falha simulada")};
 assert.match(await ctx.saveVisits(data,noop),/Falhas: 1/);
 browser.history.addUrl=add;
 assert.match(await ctx.saveVisits(data,noop),/novas: 1/);
});
