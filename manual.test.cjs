const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = name => fs.readFileSync(path.join(__dirname, name), "utf8");
const categories = ["bookmarks", "history", "searches"];

function setup() {
  const reads = [], writes = [], visits = [], folders = [];
  const store = { options: { history: true, searches: true, bookmarks: true, auto: true } };
  let receive;
  const browser = {
    runtime: { onMessage: { addListener(fn) { receive = fn; } },
      sendMessage: message => receive(message) },
    browserAction: { setBadgeText() {} },
    storage: { local: { get: async () => store, set: async data => {
      writes.push(...Object.keys(data));
      Object.assign(store, data);
    } } },
    chromeData: { read: async (since, sinceSearch, options) => {
      reads.push({...options});
      return {errors: [], profiles: [{ key:"Default", visits:[[1,"https://example.org","",1]],
        bookmarks:[{root:"other",path:["Pasta"],type:"folder"}], searchTop:1 }]};
    } },
    history: {addUrl: async item => visits.push(item)},
    bookmarks: {getChildren: async () => [], create: async item => {
      folders.push(item); return {id:"1"};
    }}
  };
  vm.runInNewContext(source("background.js"), {browser, URL});
  return {browser, receive, reads, writes, visits, folders};
}

test("abrir Firefox e popup com opções salvas não importa nada até o clique", async () => {
  const {browser, reads, writes} = setup();
  const button = {addEventListener(type, fn) { this[type] = fn; }};
  const boxes = categories.map(id => ({id, addEventListener(type, fn) {this[type] = fn;}}));
  const document = {querySelectorAll: () => boxes, querySelector: q => q === "button" ? button : {}};
  vm.runInNewContext(source("popup.js"), {browser, document});
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(reads, []);
  assert.deepEqual(writes, []);
  boxes.forEach(box => box.checked = false);
  boxes[0].change();
  assert.equal(button.disabled, true);
  boxes[0].checked = true;
  boxes[0].change();
  assert.equal(button.disabled, false);
  await button.click();
  assert.deepEqual(reads, [{bookmarks:true, history:false, searches:false}]);
});

test("ignora comando antigo, seleção vazia e categorias desconhecidas", async () => {
  const {receive, reads, writes} = setup();
  await receive("sync");
  await receive({type:"import-selected",options:{}});
  await receive({type:"import-selected",options:{auto:true, passwords:true}});
  assert.deepEqual(reads, []);
  assert.deepEqual(writes, []);
});

for (let mask=1; mask<8; mask++) {
  const options = Object.fromEntries(categories.map((id,i)=>[id,Boolean(mask & (1<<i))]));
  test("importação manual: " + categories.filter(id=>options[id]).join(", "), async () => {
    const {receive, reads, visits, folders, writes} = setup();
    await receive({type:"import-selected", options:{...options, auto:true}});
    assert.deepEqual(reads, [options]);
    assert.equal(Boolean(visits.length), options.history);
    assert.equal(Boolean(folders.length), options.bookmarks);
    assert.equal(writes.includes("sinceSearch"), options.searches);
  });
}
