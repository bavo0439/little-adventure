require('node:fs').mkdirSync('temp',{recursive:true})
const {spawn}=require('child_process'),path=require('path')
const profile=require('node:fs').mkdtempSync(path.resolve('temp/pwa-test-'));const c=spawn(process.argv[3]||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true})
const timer=setTimeout(()=>{c.kill();process.exit(1)},55000)
const check=setInterval(async()=>{
const f=profile+'/DevToolsActivePort';if(!require('fs').existsSync(f))return;clearInterval(check);const port=parseInt(require('fs').readFileSync(f,'utf8'));
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page')
 const ws=new WebSocket(page.webSocketDebuggerUrl);let i=0;let calls={}
 ws.onmessage=e=>{const m=JSON.parse(e.data);calls[m.id]?.(m.result||m.error)}
 const send=(method,params={})=>new Promise(r=>{calls[++i]=r;ws.send(JSON.stringify({id:i,method,params}))})
 ws.onopen=async()=>{
 console.log((await send('Browser.getVersion')).product)
 await send('Emulation.setDeviceMetricsOverride',{mobile:true,width:390,height:840,deviceScaleFactor:2})

 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
 await send('Page.navigate',{url:require('url').pathToFileURL(path.resolve('outputs/paper-craft/index.html')).href+'?advanced=1'})
 const wait=t=>new Promise(r=>setTimeout(r,t))
 const read=async expression=>(await send('Runtime.evaluate',{expression})).result?.value
 await wait(1200)
 const click=async text=>read('[...gate.querySelectorAll("button")].find(b=>b.textContent.includes("'+text+'")).click()')
 const touch=async(type,points)=>{await send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});await wait(24)}
 const swipe=async(dx,dy)=>{
   const x=195-dx/2,y=420-dy/2
   await touch('touchStart',[[x,y]])
   for(let i=1;i<=10;i++)await touch('touchMove',[[x+dx*i/10,y+dy*i/10]])
   await touch('touchEnd',[]);await wait(350)
 }
 const pos=async()=>JSON.parse(await read('JSON.stringify([visualViewport.scale,visualViewport.offsetLeft,visualViewport.offsetTop,gate.scrollTop,getComputedStyle(gate).overscrollBehaviorX])'))
 await click('เลือกหมวดโจทย์')
 for(const stage of ['after','mixed']){
   if(stage==='after')await click('กล่องและด้าน')
   if(stage==='mixed'){await click('Back');await click('Back');await click('สุ่มคละ')}
   await read('gate.style.overscrollBehaviorX="'+(stage==='before'?'contain':'')+'";gate.scrollTop=0')
   await send('Emulation.setPageScaleFactor',{pageScaleFactor:1});await wait(250)
   await send('Emulation.setPageScaleFactor',{pageScaleFactor:2})
   await wait(200)
   await read('gate.scrollTop=gate.scrollHeight/2')
   await wait(200)
   await read('(()=>{const btn=[...gate.querySelectorAll(".answers button")].find(el=>el.getBoundingClientRect().y>=210);gate.scrollTop+=btn.getBoundingClientRect().y+btn.offsetHeight/2-210})()')
   await wait(300)
   console.log(await read('document.elementFromPoint(135+visualViewport.offsetLeft,210+visualViewport.offsetTop).closest("button")?.className'))
   await swipe(-100,0);await swipe(190,0);const a=await pos()
   await swipe(-150,0);const b=await pos()
   await swipe(150,0);const c=await pos()
   await swipe(0,-200);const d=await pos()
   console.log(stage,JSON.stringify([a,b,c,d]))
   if(stage!=='before'&&!(a[0]>1&&b[1]>a[1]&&c[1]<b[1]&&(d[3]>c[3]||d[2]>c[2])))process.exitCode=1
 }
 await send('Browser.close');clearTimeout(timer)
 }
},500)
