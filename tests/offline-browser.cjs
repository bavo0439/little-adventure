require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const base=path.resolve(process.argv[2]||'outputs/paper-craft')
const files=fs.readdirSync(base,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(base,f)).isFile())
let fail=false,origin
const server=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html'
 if(!files.includes(f)||fail&&f==='art/guardians.png'){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png'})[path.extname(f)])
 res.setHeader('Cache-Control','no-store')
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
 let b=await browser()
 try{
 await b.visit('');await b.expect(ready)
 const cached=await b.run("(async()=>{const c=await caches.open((await caches.keys()).find(s=>s.endsWith(':a')));return (await c.keys()).map(r=>new URL(r.url).pathname.slice(1))})()")
 assert.deepEqual(files.filter(f=>f!=='sw.js'&&!cached.includes(f)),[])
 console.log('Ready:',cached.length,'files')
 fs.writeFileSync('temp/offline-menu.png',Buffer.from((await b.send('Page.captureScreenshot')).data,'base64'))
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
 await b.run("document.querySelector('.levelList button').click()")
 await b.expect("document.querySelector('#briefing').open")
 console.log('Updated, started voyage')
 }finally{await b.close()}
 console.log('Stopping server');server.closeAllConnections();await new Promise(r=>server.close(r))
 b=await browser()
 try{
 await b.visit('index.html')
 await b.expect("document.querySelector('#briefing')?.open")
 await b.expect("document.querySelector('#briefing img').naturalWidth>0")
 await b.run("$('setSail').click();menu()");await b.expect(ready)
 assert.equal(await b.run('state.difficulty'),'easy')
 await b.visit('advanced.html');await b.expect("document.body.innerText.includes('ทดสอบเปิดหีบสมบัติ')")
 await b.visit('boss-demo.html');await b.expect("document.body.innerText.includes('ฝึกสู้มังกร')")
 await b.visit('');await b.expect("document.querySelector('#briefing')?.open")
 console.log('PASS server stopped, fresh browser process, saved voyage, captain, advanced, boss, root')
 }finally{await b.close()}
}
const timeout=setTimeout(()=>process.exit(2),90000)
test().then(()=>{clearTimeout(timeout)}).catch(e=>{console.error(e);process.exit(1)})

