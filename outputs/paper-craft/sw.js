// Two slots keep the current game playable until a complete update is ready.
const root=self.registration.scope;
const prefix='little-adventure:'+root;
const address=file=>new URL(file,root).href;
const index=address('index.html');
const naval=address('naval/index.html');
const meta=address('.offline-state');
const pirateShopAssets=[
 'weapons/hand-front','boots/solo-deckhand',
 ...['wooden','cutlass','legend'].flatMap(id=>['weapons/solo-'+id,...['back','shadow','guard-front'].map(part=>'weapons/'+id+'-'+part)]),
 ...['mate','captain','legend'].flatMap(id=>['boots/solo-'+id,...['left','right','shadow'].map(part=>'boots/'+id+'-'+part)]),
 'base-bare-head','captain-back','captain-floating','captain-front','captain-slim',
 'legend-floating','legend-full','legend-wearer','mate-fitted','mate-floating','mate-wearer',
 'outfit-captain','outfit-deckhand','outfit-legend','outfit-mate'
].map(name=>'art/pirate-shop/'+name+'.png');
const miniPages=['dragon-maze','merchant-chase','merchant-raid','treasure-dive'].map(id=>address('minigames/'+id+'.html'));
const extras=['demo.html','advanced.html','boss-demo.html',
 'naval/c-pirate-hit.svg','naval/pirate-empty.png','naval/pirate-three.png','naval/torch-stick-open.png',
 'art/royal-navy/cutter.svg','art/royal-navy/flagship.svg',
 ...['chocolate-cone','chocolate-donut','corn','excavator','monster-truck-box','passenger-jet','robot-kit-box','toy-target','water-slide'].map(id=>'art/redeem/'+id+'.png'),
 ...['deck','dinghy-wash','merchant-side','raid-water','rope-ladder','variants/dinghy-a','variants/dinghy-b','variants/dinghy-c','variants/dinghy-flag'].map(id=>'minigames/merchant-raid/art/'+id+'.svg'),
 ...['captain','captain-down','captain-sword','guardians','guardians-stop',
 'icon-192','icon-512','little-captain','skull-bay','fish-shop','food-shop'
].map(name=>'art/'+name+'.png'),...pirateShopAssets];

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
function stagingSlot(old){
 return prefix+(old?.slot===prefix+':a'?':b':':a')
}
async function pendingDownload(slot){
 const record=await caches.match(meta,{cacheName:slot});
 if(!record)return;
 const pending=await record.json();
 // รุ่นก่อนบันทึกเฉพาะรหัสรอบ ยังไม่มีรายชื่อไฟล์
 if(pending?.retry&&pending.failed?.length)return pending
}
async function download(refresh, retry){
 const old=await active();
 const slot=stagingSlot(old);
 if(retry&&(await pendingDownload(slot))?.retry!==retry)throw Error('Expired download');
 if(!retry)await caches.delete(slot);
 const cache=await caches.open(slot);
 // เก็บรหัสรอบในสล็อตที่ยังไม่เปิดใช้ เพื่อให้ลองใหม่ได้แม้ worker ถูกพัก
 const saved=new Set(retry?(await cache.keys()).map(key=>key.url):[]);
 const failed=new Set();
 const ttsIndexUrl=address('audio/tts-index.js');
 try{
   async function source(url,parse){
     try{
       const text=saved.has(url)?await (await cache.match(url,{ignoreVary:true})).text():await store(url);
       parse(text)
     }catch(error){
       if(!refresh)throw error;
       await cache.delete(url,{ignoreVary:true});
       failed.add(url)
     }
   }
   async function store(url){
     // Safari 15 รุ่นแรกยังไม่มี AbortSignal.timeout ให้จับเวลาจนเก็บเนื้อหาเสร็จ
     const controller=new AbortController();
     const timer=setTimeout(()=>controller.abort(),90000);
     try{
       return await fetchAndStore(url,controller.signal)
     }finally{
       clearTimeout(timer)
     }
   }
   async function fetchAndStore(url,signal){
     const response=await fetch(url,{cache:'no-store',redirect:'error',signal});
     const type=response.headers.get('Content-Type')||'';
     if(!response.ok||response.status===204||(!url.endsWith('.html')&&type.includes('text/html')))
       throw Error('Invalid game resource '+url);
     const html=url===index||url===naval||miniPages.includes(url)||url===ttsIndexUrl?await response.clone().text():null;
     await cache.put(url,response);
     return html
   }
   // Read the actual entry point so both local scripts and inlined ZIP builds work.
   const files=new Set([index,...miniPages,naval,...extras.map(address)]);
   function addResources(page,source){
     for(const [,file] of source.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)){
       const url=new URL(file,page).href;
       if(url.startsWith(root))files.add(url)
     }
   }
   await source(index,html=>{
     if(!html.includes('id="battle"')||!html.includes('href="manifest.json"'))throw Error('Missing game');
     addResources(index,html)
   });
   for(const page of miniPages)await source(page,html=>addResources(page,html));
   // Clash is a separate page. Its scripts may be inlined in the ZIP.
   const navalFiles=new Set()
   await source(naval,clash=>{
     for(const [,file] of clash.matchAll(/<(?:script|image)\b[^>]*?\b(?:src|href)="([^"#]+)"/gi)){
       const url=new URL(file,naval).href
       if(url.startsWith(root))navalFiles.add(url)
     }
   })
   for(const file of ['../art/broken-cannon.svg','c-navy-hit.svg',
     ...['left','center','right'].flatMap(side=>['normal','broken'].map(state=>'cannon-'+side+'-'+state+'.png'))]){
     navalFiles.add(new URL(file,naval).href)
   }
   for(const url of navalFiles)files.add(url)
   // อ่านรายชื่อไฟล์ MP3 จาก audio/tts-index.js เพื่อแคชออฟไลน์ในสล็อตเดียวกับเกมโดยไม่ต้องฝังชื่อไฟล์ซ้ำใน sw.js
   // หากพบ tts-index.js ในหน้าเกมแต่โหลดหรือ parse ไม่ได้ ต้อง fail เพื่อรักษา cache สล็อตเดิมไว้
   if(files.has(ttsIndexUrl))await source(ttsIndexUrl,src=>{
     const m=src.match(/"files":\[([^\]]*)\]/);
     if(!m)throw Error('Invalid TTS index format');
     const mp3s=[...m[1].matchAll(/"([^"]+\.mp3)"/g)];
     if(!mp3s.length)throw Error('Empty TTS index');
     for(const [,name] of mp3s)files.add(address('audio/tts/'+name))
   });
   const next={slot,files:[...files]};
   const sources=new Set([index,naval,...miniPages,ttsIndexUrl]);
   const pending=next.files.filter(url=>!sources.has(url)&&!saved.has(url));
   for(let i=0;i<pending.length;i+=6){
     const urls=pending.slice(i,i+6);
     const batch=await Promise.allSettled(urls.map(store));
     for(const [j,task] of batch.entries())if(task.status==='rejected'){
       if(!refresh)throw task.reason;
       failed.add(urls[j])
     }
     const progress={done:files.size-pending.length+i+urls.length-failed.size,total:files.size};
     for(const page of await self.clients.matchAll())page.postMessage({offlineProgress:progress})
   }
   if(failed.size){
     const token=retry||String(Date.now());
     const pending={retry:token,failed:[...failed].map(url=>url.slice(root.length))};
     await cache.put(meta,new Response(JSON.stringify(pending)));
     return {error:true,ready:await complete(),...pending}
   }
   if(retry)await cache.delete(meta);
   // Safari 15 อ่าน response.json() ได้ แต่ไม่มีเมธอด static Response.json()
   const state=new Response(JSON.stringify(next),{headers:{'Content-Type':'application/json'}});
   await (await caches.open(prefix)).put(meta,state);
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
 const refresh=event.data?.action==='refresh';
 if(!port||!refresh&&!['prepare','update'].includes(event.data))return;
 event.waitUntil((async()=>{
   try{
     if(event.data==='prepare'&&!downloading){
       const pending=await pendingDownload(stagingSlot(await active()));
       if(pending){
         const ready=await complete();
         port.postMessage({ready,error:!ready,...pending});
         return
       }
     }
     if(refresh||event.data==='update'||!await complete()||![naval,...miniPages].every(page=>current.files.includes(page))){
       downloading??=download(refresh,event.data.retry).finally(()=>{downloading=null});
       const failure=await downloading;
       if(failure){port.postMessage(failure);return}
     }
     port.postMessage({ready:true,total:current.files.length})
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
