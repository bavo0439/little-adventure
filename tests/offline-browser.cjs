require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const base=path.resolve(process.argv[2]||'outputs/paper-craft')
const files=fs.readdirSync(base,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(base,f)).isFile())
let fail=false,origin
const missing=new Set(),requests=[]
const server=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html'
 requests.push(f)
 if(missing.has(f)){res.writeHead(404).end();return}
 if(!files.includes(f)||fail&&f==='art/guardians.png'){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream')
 res.setHeader('Cache-Control','no-store')
 // Simulate missing worker APIs only. This does not emulate the Safari engine.
 if(f==='sw.js'&&process.argv.includes('--safari15')){
   res.write('Response.json=undefined;AbortSignal.timeout=undefined;\n')
 }
 fs.createReadStream(path.join(base,f)).pipe(res)
})
const profile=fs.mkdtempSync(path.resolve('temp/offline-profile-'))
async function browser(){
 const portFile=path.join(profile,'DevToolsActivePort')
 if(fs.existsSync(portFile))fs.unlinkSync(portFile)
 const child=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--no-first-run','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true})
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100)
 const port=parseInt(fs.readFileSync(portFile,'utf8'))
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page')
 const ws=new WebSocket(page.webSocketDebuggerUrl);let i=0,calls={}
 ws.onmessage=e=>{const m=JSON.parse(e.data);calls[m.id]?.(m.result||m.error);if(m.method==='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception.description)}
 await new Promise(r=>ws.onopen=r)
 const send=(method,params={})=>new Promise(r=>{calls[++i]=r;ws.send(JSON.stringify({id:i,method,params}))})
 await send('Runtime.enable')
 await send('Emulation.setDeviceMetricsOverride',{mobile:true,width:390,height:840,deviceScaleFactor:1})
 async function run(expression){
 const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(value.exceptionDetails)throw Error(value.exceptionDetails.exception.description)
 return value.result?.value
 }
 async function expect(exp){
 for(let i=0;i<100;i++){if(await run(exp))return;await wait(150)}
 throw Error(exp+' '+await run('document.body?.innerText.slice(-350)'))
 }
 async function visit(file){console.log('Visit',file||'/');const result=await send('Page.navigate',{url:origin+file});assert(!result.errorText,result.errorText);await wait(400)}
 async function close(){const end=new Promise(r=>ws.onclose=r);send('Browser.close');await end;await wait(1200)}
 return {send,run,visit,expect,close}
}
async function test(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 origin='http://127.0.0.1:'+server.address().port+'/'
 const ready="document.querySelector('.offlineStatus')?.textContent==='พร้อมเล่นออฟไลน์'"
 const advancedReload=ready+"&&document.querySelectorAll('.offlinePanel button').length===1&&document.querySelector('.offlinePanel button').textContent.includes('ล้างแคชและโหลดใหม่')"
 const fits="Array.from(document.querySelectorAll('.offlinePanel button')).every(el=>el.offsetWidth&&el.getBoundingClientRect().right<=innerWidth&&el.getBoundingClientRect().left>=0)"
 async function openFromLevels(from){
   await b.run("Array.from(document.querySelectorAll('#gate button')).find(el=>el.textContent.includes('Advanced')).click()")
   await wait(500)
   await b.expect("location.search.includes('from="+from+"')&&"+advancedReload)
   assert.ok(await b.run(fits))
 }
 let b=await browser()
 try{
 await b.visit('');await b.expect(ready)
 const cached=await b.run("(async()=>{const c=await caches.open((await caches.keys()).find(s=>s.endsWith(':a')));return (await c.keys()).map(r=>new URL(r.url).pathname.slice(1))})()")
 assert.deepEqual(files.filter(f=>f!=='sw.js'&&!cached.includes(f)),[])
 console.log('Ready:',cached.length,'files')
 fs.writeFileSync(path.join(profile,'offline-menu.png'),Buffer.from((await b.send('Page.captureScreenshot')).data,'base64'))
 fail=true
 await b.run("document.querySelector('.offlinePanel button').click()")
 await b.expect("document.body.innerText.includes('ยังเล่นเวอร์ชันเดิมได้')")
 assert.equal(await b.run('caches.keys().then(keys=>keys.length)'),2)
 console.log('Partial update discarded')
 fail=false
 await b.run("document.querySelector('.offlinePanel button').click()")
 await b.expect("document.body.innerText.includes('อัปเดตสำเร็จ')")
 await b.run("document.querySelector('.offlinePanel button').click()")
 await wait(700);await b.expect(ready)
 const resetCache="document.querySelector('.offlinePanel button:last-child').click()"
 const slot="caches.keys().then(keys=>keys.find(k=>k.endsWith(':a')||k.endsWith(':b')))"
 const before=await b.run(slot)
 const closeReport="document.querySelector('.offlineDownload button').click()"
 const download="document.querySelector('.offlineDownload button:last-child').click()"
 const success="document.querySelector('.offlineDownload [role=status]')?.textContent.includes('ครบ "+cached.length+" ไฟล์')"
 const reportFits="Array.from(document.querySelectorAll('.offlineDownload button:not([hidden])')).every(el=>el.offsetWidth&&el.getBoundingClientRect().right<=innerWidth&&el.getBoundingClientRect().left>=0)"
 const restart="document.querySelector('.offlineRestart')"
 await b.run("localStorage.setItem('offline-test','keep');"+resetCache)
 await b.run(closeReport)
 await b.expect("!document.querySelector('.offlineDownload')")
 assert.equal(await b.run(ready),true)
 missing.add('art/guardians.png')
 missing.add('art/icon-512.png')
 missing.add('minigames/dragon-maze.html')
 requests.length=0
 await b.run(resetCache+';'+download)
 await b.expect("document.querySelector('.offlineDownload progress').value>0 && document.querySelector('.offlineDownload button:last-child').disabled")
 await b.expect("document.querySelector('.offlineDownload [role=status]').textContent.includes('ยังเล่นเวอร์ชันเดิมได้')")
 assert.ok(await b.run(reportFits))
 assert.equal(await b.run(slot),before)
 const failures="Array.from(document.querySelectorAll('.offlineFailures div:not(:first-child)'),el=>el.textContent).sort()"
 assert.deepEqual(await b.run(failures),[...missing].sort())
 const firstRetry=cached.filter(file=>missing.has(file)||!requests.includes(file))
 async function reopenDownload(revisit){
   await b.run(closeReport)
   await b.expect("!document.querySelector('.offlineDownload')")
   if(revisit){await b.visit('');await b.expect(ready)}
   await b.run(resetCache)
   assert.deepEqual(await b.run(failures),[...missing].sort())
   assert.ok(await b.run(restart+".offsetWidth>0"))
   assert.ok(await b.run("document.querySelector('.offlineDownload button:last-child').textContent.includes('ลองอีกครั้ง')"))
 }
 await reopenDownload(false)
 missing.delete('art/guardians.png')
 missing.delete('minigames/dragon-maze.html')
 requests.length=0
 await b.run(download)
 await b.expect("!document.querySelector('.offlineFailures').hidden && "+failures+".length===1")
 assert.deepEqual(await b.run(failures),[...missing])
 assert.deepEqual(requests.sort(),firstRetry.sort())
 assert.equal(await b.run(slot),before)
 await reopenDownload(true)
 missing.clear()
 requests.length=0
 await b.send('Emulation.setDeviceMetricsOverride',{mobile:false,width:1280,height:800,deviceScaleFactor:1})
 assert.ok(await b.run(fits))
 await b.run("window.waitingForReload=true;"+download)
 await b.expect(success)
 assert.deepEqual(requests,['art/icon-512.png'])
 assert.ok(await b.run(reportFits))
 await b.run(closeReport)
 await wait(500)
 await b.expect("!window.waitingForReload&&"+ready)
 assert.notEqual(await b.run(slot),before)
 assert.equal(await b.run('caches.keys().then(keys=>keys.length)'),2)
 assert.equal(await b.run("localStorage.getItem('offline-test')"),'keep')
 await b.send('Emulation.setDeviceMetricsOverride',{mobile:true,width:390,height:840,deviceScaleFactor:1})
 assert.ok(await b.run(fits))
 console.log('Cache refresh cancelled, recovered, replaced and reloaded')
 await openFromLevels('start')
 await b.visit('');await b.expect(ready)
 await b.run("document.querySelector('.levelList button').click()")
 await b.expect("document.querySelector('#briefing').open")
 console.log('Updated, started voyage')
 await b.run("$('setSail').click();$('advancedMenu').click()")
 await wait(500)
 await b.expect(ready)
 const mapReload="location.search.includes('from=map')&&"+advancedReload
 await b.expect(mapReload)
 assert.ok(await b.run(fits))
 assert.ok(await b.run(resetCache+";document.querySelector('.offlineFailures').hidden"))
 assert.equal(await b.run(restart+".offsetWidth"),0)
 missing.add('art/icon-512.png')
 await b.run(download)
 await b.expect(restart+".offsetWidth>0")
 assert.ok(await b.run(reportFits))
 await b.send('Emulation.setDeviceMetricsOverride',{mobile:false,width:1280,height:800,deviceScaleFactor:1})
 assert.ok(await b.run(reportFits))
 missing.clear()
 requests.length=0
 await b.run("window.waitingForReload=true;"+restart+".click()")
 await b.expect(success)
 assert.equal(await b.run(restart+".offsetWidth"),0)
 assert.deepEqual(cached.filter(file=>!requests.includes(file)),[])
 assert.ok(await b.run(reportFits))
 await b.run(closeReport)
 await wait(500)
 await b.expect("!window.waitingForReload&&"+ready+"&&"+mapReload)
 await b.send('Emulation.setDeviceMetricsOverride',{mobile:false,width:1280,height:800,deviceScaleFactor:1})
 assert.ok(await b.run(fits))
 console.log('Map gear opened Advanced and refreshed offline files')
 }finally{await b.close()}
 console.log('Stopping server');server.closeAllConnections();await new Promise(r=>server.close(r))
 b=await browser()
 try{
 await b.visit('index.html')
 await b.expect("document.querySelector('#briefing')?.open")
 await b.expect("document.querySelector('#briefing img').naturalWidth>0")
 await b.visit('');await b.expect("document.querySelector('#briefing')?.open")
 await b.run("$('setSail').click();$('reset').click()");await b.expect(ready)
 assert.equal(await b.run('state.difficulty'),'easy')
 await openFromLevels('levels')
 await b.visit('advanced.html');await b.expect("document.body.innerText.includes('ทดสอบเปิดหีบสมบัติ')")
 await b.expect(advancedReload)
 assert.ok(await b.run(fits))
 await b.visit('boss-demo.html');await b.expect("document.body.innerText.includes('ฝึกสู้มังกร')")
 for(const page of ['dragon-maze','merchant-chase','merchant-raid','treasure-dive']){
   await b.visit('minigames/'+page+'.html')
   await b.expect("document.title.includes('Little Adventure') && document.querySelector('link[rel=stylesheet]')?.sheet!=null")
 }
 console.log('PASS server stopped, fresh browser process, saved voyage, captain, advanced, boss, root')
 }finally{await b.close()}
}
const timeout=setTimeout(()=>process.exit(2),90000)
test().then(()=>{clearTimeout(timeout)}).catch(e=>{console.error(e);process.exit(1)})

