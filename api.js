// Read-only SQLite table pages for Chrome History. No SQL is executed.
// Format reference: https://www.sqlite.org/fileformat.html
function historyTables(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder();
  function check(ok) { if (!ok) throw new Error("History inválido ou incompatível."); }
  check(bytes.length >= 512 && decoder.decode(bytes.subarray(0,16)) === "SQLite format 3\0");
  const size = view.getUint16(16) === 1 ? 65536 : view.getUint16(16);
  check(size >= 512 && !(size & (size-1)) && bytes.length % size === 0 && view.getUint32(56) === 1);
  const usable = size - bytes[20];
  check(usable >= 480);
  let budget=bytes.length;
  const seen = new Set();
  function page(n) {
    check(Number.isInteger(n) && n > 0 && n <= bytes.length / size && !seen.has(n));
    seen.add(n);
    return (n-1)*size;
  }
  function variable(arr, pos, limit) {
    let value = 0;
    for (let i=0; i<9; i++) {
      check(pos < limit);
      const x = arr[pos++];
      value = i === 8 ? value*256+x : value*128+(x&127);
      if (x<128 || i===8) return [value,pos];
    }
  }
  function payload(pos, end, len) {
    budget-=len;
    check(budget>=0 && len <= 8*1024*1024);
    if (len <= usable-35) {
      check(pos+len <= end);
      return bytes.subarray(pos,pos+len);
    }
    const min = Math.floor((usable-12)*32/255)-23;
    let local = min+(len-min)%(usable-4);
    if (local > usable-35) local=min;
    check(pos+local+4 <= end);
    const result = new Uint8Array(len);
    result.set(bytes.subarray(pos,pos+local));
    let next = view.getUint32(pos+local);
    while (local<len) {
      const start=page(next);
      next=view.getUint32(start);
      const count=Math.min(usable-4,len-local);
      result.set(bytes.subarray(start+4,start+4+count),local);
      local+=count;
    }
    check(next===0);
    return result;
  }
  function record(data,fields) {
    const [header,first]=variable(data,0,data.length);
    check(header>=first && header<=data.length);
    const row=[];
    let p=first,offset=header;
    while (p<header) {
      let type;
      [type,p]=variable(data,p,header);
      check(type!==10 && type!==11 && row.length<256);
      const len=type<10 ? [0,1,2,3,4,6,8,8,0,0][type] : Math.floor((type-12)/2);
      check(offset+len<=data.length);
      let value=null;
      if (type>=1 && type<=6) {
        value=data[offset]>=128 ? -1 : 0;
        for (let i=0;i<len;i++) value=value*256+data[offset+i];
      } else if (type===8 || type===9) value=type-8;
      else if ((!fields || fields.has(row.length)) && type>=13 && type%2) value=decoder.decode(data.subarray(offset,offset+len));
      row.push(value);
      offset+=len;
    }
    check(offset===data.length);
    return row;
  }
  function* walk(n,depth=0,fields) {
    check(depth<32);
    const start=page(n), h=start+(n===1?100:0), end=start+usable;
    const leaf=bytes[h]===13;
    check(leaf || bytes[h]===5);
    const count=view.getUint16(h+3), ptr=h+(leaf?8:12);
    check(ptr+count*2<=end);
    let space=end-ptr-count*2;
    for(let i=0;i<count;i++) {
      const pos=start+view.getUint16(ptr+i*2);
      check(pos>=ptr+count*2 && pos<end);
      if (!leaf) {
        check(pos+4<=end);
        yield* walk(view.getUint32(pos),depth+1,fields);
      } else {
        const [len,k]=variable(bytes,pos,end), [id,at]=variable(bytes,k,end);
        space-=at-pos+Math.min(len,Math.floor((usable-12)*32/255)-23);
        check(space>=0);
        yield [id,record(payload(at,end,len),fields)];
      }
    }
    if (!leaf) yield* walk(view.getUint32(h+8),depth+1,fields);
  }
  const tables=new Map();
  for (const [,row] of walk(1)) {
    if (row[0]!=="table" || !["visits","urls","keyword_search_terms"].includes(row[1])) continue;
    const sql=row[4];
    check(typeof sql==="string");
    const names=sql.slice(sql.indexOf("(")+1).split(",").map(col=>col.trim().match(/[a-zA-Z_]+/)?.[0]?.toLowerCase());
    tables.set(row[1],{root:row[3],names});
  }
  check(tables.has("urls") && tables.has("visits"));
  return function* select(name,columns,optional=false) {
    const table=tables.get(name);
    if (optional && !table) return;
    check(table);
    const indices=columns.map(col=>table.names.indexOf(col));
    check(indices.every(i=>i>=0));
    for (const [id,row] of walk(table.root,0,new Set(indices))) {
      yield indices.map((i,j)=>row[i] ?? (columns[j]==="id"?id:null));
    }
  };
}
