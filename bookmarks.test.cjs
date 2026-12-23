const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = file => fs.readFileSync(path.join(__dirname, file), "utf8");

function setup(children) {
  const nodes = [], reads = [], done = {}, errors = [];
  const bookmarks = {
    async getChildren(id) {
      reads.push(id);
      return nodes.filter(n => n.parentId === id);
    },
    async create(item) {
      const node = {...item, id:String(nodes.length+1)};
      nodes.push(node);
      return node;
    }
  };
  const context = vm.createContext({
    URL, ExtensionAPI:class {}, ChromeUtils:{importESModule:()=>({})},
    Services:{dirsvc:{get:()=>({path:"home"})},appinfo:{OS:"Linux"}}, Ci:{},
    PathUtils:{join:path.posix.join, filename:path.posix.basename},
    IOUtils:{exists:async p=>!p.includes(".var") && !p.includes("AccountBookmarks"),
      getChildren:async()=>["Default"],readJSON:async()=>({roots:{bookmark_bar:{children}}})},
    setInterval(){}, browser:{bookmarks,storage:{local:{get:async()=>({}),set:async()=>{}}},
      browserAction:{setBadgeText(){}},runtime:{onMessage:{addListener(){}}}}
  });
  vm.runInContext(source("api.js"),context);
  vm.runInContext(source("background.js"),context);
  async function run() {
    const api = new context.chromeData().getAPI().chromeData;
    const data = await api.read({}, {}, {bookmarks:true});
    assert.equal(data.errors.length,0);
    await context.importBookmarks("Default",data.profiles[0].bookmarks,done,errors,context.bookmarkIndex());
  }
  return {nodes,reads,run,bookmarks,errors};
}
const folder = (name,children=[]) => ({name,type:"folder",children});
const link = url => ({type:"url",url,name:"Site"});

test("mantém pastas vazias e aninhadas sem duplicar na segunda execução",async()=>{
  const {nodes,run}=setup([folder("Música",[folder("Jazz")])]);
  await run(); await run();
  assert.deepEqual(nodes.map(n=>[n.title,n.parentId]),[["Música","toolbar_____"],["Jazz","1"]]);
});
test("deduplica por pasta e mantém a mesma URL em destinos diferentes",async()=>{
  const a=link("https://example.org");
  const {nodes,run,reads}=setup([a,link("https://example.org/"),folder("Outra",[a]),link("javascript:void(0)")]);
  await run();
  assert.equal(nodes.filter(n=>n.url).length,2);
  assert.deepEqual(reads,["toolbar_____","2"]);
});
test("lê uma única vez uma pasta com 500 novos favoritos",async()=>{
  const {nodes,run,reads}=setup(Array.from({length:500},(_,i)=>link("https://example.org/"+i)));
  await run();
  assert.equal(nodes.length,500);
  assert.equal(reads.length,1);
});
test("repete a gravação que falhou sem duplicar o restante",async()=>{
  const {nodes,run,bookmarks,errors}=setup([link("https://example.org"),link("https://example.net")]);
  const create=bookmarks.create;
  bookmarks.create=async()=>{bookmarks.create=create;throw Error("erro")};
  await run();
  assert.equal(errors.length,1);
  assert.equal(nodes.length,1);
  await run();
  assert.equal(nodes.length,2);
});

