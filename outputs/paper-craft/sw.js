// Two slots keep the current game playable until a complete update is ready.
const root=self.registration.scope;
const prefix='little-adventure:'+root;
const address=file=>new URL(file,root).href;
const index=address('index.html');
const naval=address('naval/index.html');
const meta=address('.offline-state');
const pirateShopAssets=[
 'base-bare-head','captain-back','captain-floating','captain-front','captain-slim',
 'legend-floating','legend-full','legend-wearer','mate-fitted','mate-floating','mate-wearer',
 'outfit-captain','outfit-deckhand','outfit-legend','outfit-mate'
].map(name=>'art/pirate-shop/'+name+'.png');
const extras=[...['demo.html','advanced.html','boss-demo.html',
 'captain','captain-down','captain-sword','guardians','guardians-stop',
 'icon-192','icon-512','little-captain','skull-bay','fish-shop','food-shop'
].map(name=>name.endsWith('.html')?name:'art/'+name+'.png'),...pirateShopAssets];

let current,downloading;
async function active(){
 if(!current){
   const info=await (await caches.open(prefix)).match(meta);
   if(info)current=await info.json()
 }
 return current
}
async function complete(){
 const info=await active();
 if(!info)return false;
 const keys=await (await caches.open(info.slot)).keys();
 const urls=new Set(keys.map(key=>key.url));
 return info.files.every(file=>urls.has(file))
}
async function download(){
 const old=await active();
 const slot=prefix+(old?.slot===prefix+':a'?':b':':a');
 await caches.delete(slot);
 const cache=await caches.open(slot);
 try{
   async function store(url){
     const response=await fetch(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(90000)});
     const type=response.headers.get('Content-Type')||'';
     if(!response.ok||response.status===204||(!url.endsWith('.html')&&type.includes('text/html')))
       throw Error('Invalid game resource '+url);
     const html=url===index||url===naval?await response.clone().text():null;
     await cache.put(url,response);
     return html
   }
   const html=await store(index);
   if(!html.includes('id="battle"')||!html.includes('href="manifest.json"'))throw Error('Missing game');
   // Read the actual entry point so both local scripts and inlined ZIP builds work.
   const files=new Set([index,...extras.map(address)]);
   for(const [,file] of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)){
     const url=address(file);
     if(url.startsWith(root))files.add(url)
   }
   // Clash is a separate page. Its scripts may be inlined in the ZIP.
   const clash=await store(naval)
   const navalFiles=new Set()
   for(const [,file] of clash.matchAll(/<(?:script|image)\b[^>]*?\b(?:src|href)="([^"#]+)"/gi)){
     const url=new URL(file,naval).href
     if(url.startsWith(root))navalFiles.add(url)
   }
   for(const file of ['../art/broken-cannon.svg','c-navy-hit.svg',
     ...['left','center','right'].flatMap(side=>['normal','broken'].map(state=>'cannon-'+side+'-'+state+'.png'))]){
     navalFiles.add(new URL(file,naval).href)
   }
   for(const url of navalFiles)files.add(url)
   const next={slot,files:[...files]};
   for(let i=1;i<next.files.length;i+=6){
     const batch=await Promise.allSettled(next.files.slice(i,i+6).map(store));
     for(const task of batch)if(task.status==='rejected')throw task.reason;
     const progress={done:Math.min(i+6,files.size),total:files.size};
     for(const page of await self.clients.matchAll())page.postMessage({offlineProgress:progress})
   }
   next.files.push(naval);
   await (await caches.open(prefix)).put(meta,Response.json(next));
   current=next
 }catch(error){
   await caches.delete(slot);
   throw error
 }
 if(old)await caches.delete(old.slot)
}
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{
 const port=event.ports[0];
 if(!port||!['prepare','update'].includes(event.data))return;
 event.waitUntil((async()=>{
   try{
     if(event.data==='update'||!await complete()||!current.files.includes(naval)){
       downloading??=download().finally(()=>{downloading=null});
       await downloading
     }
     port.postMessage({ready:true})
   }catch(error){
     console.warn('Offline download failed',error);
     port.postMessage({error:true,ready:await complete().catch(()=>false)})
   }
 })())
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const url=new URL(req.url);
 url.search='';
 const file=url.href===root?index:url.href;
 event.respondWith((async()=>{
   const info=await active();
   if(info&&info.files.includes(file)){
     const copy=await (await caches.open(info.slot)).match(file,{ignoreVary:true});
     if(copy)return copy
   }
   // First visit or recovery after the browser removed site data.
   return fetch(req)
 })())
});
