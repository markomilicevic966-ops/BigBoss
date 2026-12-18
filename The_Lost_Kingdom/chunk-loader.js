/* The Lost Kingdom: GitHub Pages chunk loader.
 * Keeps every hosted file below 25 MB; exposes byte-identical virtual
 * index.wasm and index.pck responses to the unmodified Godot binary.
 */
(() => {
  "use strict";
  const manifest={"index.wasm":{"size":32012415,"mime":"application/wasm","sha256":"ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0","parts":[{"file":"index.wasm.part00","size":18000000},{"file":"index.wasm.part01","size":14012415}]},"index.pck":{"size":48295160,"mime":"application/octet-stream","sha256":"41434349cdf19f7d8f56a439d69f6c5325b74a627e04037abdb640d341475005","parts":[{"file":"index.pck.part00","size":18000000},{"file":"index.pck.part01","size":18000000},{"file":"index.pck.part02","size":12295160}]}};
  const nativeFetch=window.fetch.bind(window);
  const blobs=new Map();
  const loaded=new Map();
  const total=Object.values(manifest).reduce((n,entry)=>n+entry.size,0);
  window.lostKingdomFileSizes=Object.fromEntries(Object.entries(manifest).map(([name,e])=>[name,e.size]));
  let onProgress=()=>{};
  function update(name,count) {
    loaded.set(name,count);
    onProgress([...loaded.values()].reduce((a,b)=>a+b,0),total);
  }
  async function getPart(part) {
    let last;
    for(let attempt=0;attempt<3;attempt++){
      update(part.file,0);
      try {
        const response=await nativeFetch(new URL(part.file,document.baseURI),{cache:attempt?"reload":"default"});
        if(!response.ok) throw new Error("Could not download "+part.file+" (HTTP "+response.status+")");
        let size=0;
        const buffers=[];
        if(response.body?.getReader){
          const reader=response.body.getReader();
          try{
            while(true){
              const {done,value}=await reader.read();
              if(done)break;
              buffers.push(value);
              size+=value.byteLength;
              if(size>part.size) throw new Error("Invalid size for "+part.file);
              update(part.file,size);
            }
          }finally{reader.releaseLock();}
        }else{
          const bytes=await response.arrayBuffer();
          buffers.push(bytes);
          size=bytes.byteLength;
          update(part.file,size);
        }
        if(size!==part.size) throw new Error("Incomplete download: "+part.file);
        return new Blob(buffers);
      } catch(error) {
        last=error;
        if(attempt<2) await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
      }
    }
    throw last;
  }
  async function assemble(name,entry) {
    const parts=[];
    // Ordered, sequential parts; the engine and pack download concurrently.
    for(const part of entry.parts) parts.push(await getPart(part));
    const blob=new Blob(parts,{type:entry.mime});
    if(blob.size!==entry.size) throw new Error("Invalid assembled size: "+name);
    blobs.set(name,blob);
  }
  window.prepareLostKingdomFiles=async callback=>{
    onProgress=callback;
    loaded.clear();
    await Promise.all(Object.entries(manifest).map(([name,entry])=>assemble(name,entry)));
  };
  window.godotChunkFetch=async input=>{
    const url=new URL(typeof input==="string"?input:input.url||String(input),document.baseURI);
    const name=url.pathname.split("/").pop();
    const entry=manifest[name];
    if(!entry) return nativeFetch(input);
    if(!blobs.has(name)) await assemble(name,entry);
    return new Response(blobs.get(name),{
      status:200,
      headers:{"Content-Type":entry.mime,"Content-Length":String(entry.size)}
    });
  };
  window.releaseLostKingdomFiles=()=>{blobs.clear();loaded.clear();onProgress=()=>{};};
})();
