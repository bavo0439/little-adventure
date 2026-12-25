require('node:fs').mkdirSync('temp',{recursive:true})
const {spawn}=require('child_process'),path=require('path')
const profile=require('node:fs').mkdtempSync(path.resolve('temp/pwa-test-'));const c=spawn(process.argv[3]||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true})
const timer=setTimeout(()=>{c.kill();process.exit(1)},100000)
const check=setInterval(async()=>{
const f=profile+'/DevToolsActivePort';if(!require('fs').existsSync(f))return;clearInterval(check);const port=parseInt(require('fs').readFileSync(f,'utf8'));
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page')
 const ws=new WebSocket(page.webSocketDebuggerUrl);let i=0;let calls={}
 ws.onmessage=e=>{const m=JSON.parse(e.data);calls[m.id]?.(m.result||m.error)}
 const send=(method,params={})=>new Promise(r=>{calls[++i]=r;ws.send(JSON.stringify({id:i,method,params}))})
 ws.onopen=async()=>{
 console.log((await send('Browser.getVersion')).product)
 await send('Emulation.setDeviceMetricsOverride',{mobile:true,width:960,height:540,deviceScaleFactor:3})
await (async()=>{
 await send('Performance.enable')
 await send('Page.navigate',{url:require('url').pathToFileURL(path.resolve('outputs/paper-craft/index.html')).href})
 await new Promise(r=>setTimeout(r,1100))
 async function run(fn,...args){
 const v=await send('Runtime.evaluate',{expression:'('+fn+')(...'+JSON.stringify(args)+')',awaitPromise:true,returnByValue:true})
 if(v.exceptionDetails)throw Error(v.exceptionDetails.exception.description)
 return v.result.value
 }
 console.log(await run(()=>{
 gate.close();state=fresh('normal');state.ready=true;init();zoom=false;camera()
 const style=document.createElement('style');style.id='trial';document.head.append(style)
 window.origCamera=camera
 window.seen0=state.seen.slice()
 window.seenFull=Array.from({length:126},(_,i)=>[70+i%14*180,70+Math.floor(i/14)*165])
 return [state.islands.length,sea.querySelectorAll('*').length,document.querySelectorAll('#world *').length,document.getAnimations().map(a=>a.animationName),innerWidth,innerHeight,devicePixelRatio,cam]
 }))
 const metrics=async()=>Object.fromEntries((await send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
 const cases={full:'',guard:'guard',maskOnly:'mask',patternOnly:'cloud',dense:'',denseGuard:'guard',repeat:''}
 for(const [key,css] of Object.entries(cases)){
 const before=await metrics()
 const events=[]
 let complete
 const end=new Promise(r=>complete=r)
 const listener=e=>{const m=JSON.parse(e.data);if(m.method==='Tracing.dataCollected')events.push(...m.params.value);if(m.method==='Tracing.tracingComplete')complete()}
 ws.addEventListener('message',listener)
 await send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing',transferMode:'ReportEvents'})
 const result=await run(async(key,css)=>{
 if(!window.origSet)window.origSet=sea.setAttribute.bind(sea)
 sea.setAttribute=(k,v)=>{if(css==='guard'&&k==='viewBox'&&sea.getAttribute(k)===v)return;origSet(k,v)}
 zoom=false;camera=origCamera;state.x=1120;state.y=746
 state.seen=key.startsWith('dense')?Array.from({length:300},(_,i)=>[50+i%23*106,60+Math.floor(i/23)*108]):(key==='freshFog'?seen0:seenFull).slice()
 $('holes').innerHTML=state.seen.map(([x,y])=>hole(x,y)).join('')
 position();ship.classList.toggle('moving',key!=='idle')
 $('trial').textContent=css==='mask'?'#fog{fill:#ddd!important}':css==='cloud'?'#fog{mask:none!important}':css==='filter'?'#sea *{filter:none!important}':css==='pause'?'#sea *{animation:none!important}':css==='islands'?'#world *{animation:none!important}':css.startsWith('#')?css+'{display:none!important}':''
 if(css==='skip')camera=()=>{}
 const raf=()=>new Promise(r=>requestAnimationFrame(r))
 await new Promise(r=>setTimeout(r,300))
 performance.mark('testStart');let start=await raf(),last=start,frames=[],cost=0
 while(last-start<1450){
 const t=performance.now()
 if(key!=='idle'){state.x=1120+Math.sin((last-start)/410)*210;position();$('direction').setAttribute('transform','scale(1 1)')}
 cost+=performance.now()-t
 const now=await raf();frames.push(now-last);last=now
 }
 performance.mark('testEnd');frames.sort((a,b)=>a-b)
 return [Math.round(frames.length*1000/(last-start)),Math.round(frames[Math.floor(.9*frames.length)]),+(cost/frames.length).toFixed(2)]
 },key,css)
 const after=await metrics()
 await send('Tracing.end'); await end;ws.removeEventListener('message',listener)
 const a=events.find(e=>e.name==='testStart')?.ts,b=events.find(e=>e.name==='testEnd')?.ts
 const trace=events.filter(e=>e.ts>=a&&e.ts<=b)
 const stats=['DrawFrame','DroppedFrame','RasterTask','Paint','PrePaint','Layerize'].map(n=>{const t=trace.filter(e=>e.name===n);return n+':'+t.length+'/'+Math.round(t.reduce((p,e)=>p+(e.dur||0),0)/1000)})
 console.log(stats.join(' '))
 console.log(key,...result,...['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration'].map(k=>Math.round(1000*(after[k]-before[k]))))
 }
 console.log('path',await run(()=>{let times=[];for(let y=150;y<1450;y+=320)for(let x=110;x<2400;x+=500)if(safe(x,y)){const start=performance.now();const pts=path({x,y},{x:state.navigation.x,y:state.navigation.y});times.push([pts?.length,Math.round(performance.now()-start)])}return times}))
})()
 await send('Browser.close');clearTimeout(timer)
 }
},500)
