// One preference per game origin, separate from voyage and Advanced saves.
const FpsMonitor=window.FpsMonitor=(()=>{
 // Embedded game screens share the outer overlay, even when loaded directly in a dialog.
 try{
   if(window.parent!==window&&window.parent?.FpsMonitor)return window.parent.FpsMonitor
 }catch{} // An unrelated cross-origin host cannot supply the game monitor.
 const key='little-adventure.fps', {interval,good,normal,low}=UiConfig.fps
 let enabled=false,panel,readout,stats,observer,frame=null
 let start,sample,frames,count,minimum
 function reset(){
   start=sample=null
   frames=count=0
   minimum=Infinity
   readout.textContent='— FPS'
   readout.style.color='white'
   stats.textContent='AVG —  MIN —'
 }
 function tick(now){
   if(!panel.isConnected){
     frame=null
     sync()
     return
   }
   if(start===null)start=sample=now
   else{
     frames++
     count++
     const elapsed=now-sample
     if(elapsed>=interval){
       const fps=count*1000/elapsed
       minimum=Math.min(minimum,fps)
       readout.textContent=Math.round(fps)+' FPS'
       readout.style.color=fps>=good?'#75efaa':fps>=normal?'#ffe16b':fps>=low?'#ffab62':'#ff7777'
       stats.textContent='AVG '+Math.round(frames*1000/(now-start))+'  MIN '+Math.round(minimum)
       sample=now
       count=0
     }
   }
   frame=requestAnimationFrame(tick)
 }
 function stop(){
   if(frame!==null)cancelAnimationFrame(frame)
   frame=null
   panel?.remove()
 }
 function place(){
   // Leave the map controls and Clash counter visible, including after rotation.
   let top=6
   if(!document.querySelector('dialog[open]')){
     const header=document.querySelector('header')
     if(header)top=Math.max(6,Math.ceil(header.getBoundingClientRect().bottom)+5)
     else if((innerHeight-innerWidth*9/16)/2<48)top=Math.ceil(Math.min(innerHeight,innerWidth*9/16)*.1)+6
   }
   panel.style.top='max('+top+'px, env(safe-area-inset-top))'
 }
 function sync(){
   if(!enabled||document.hidden){
     stop()
     return
   }
   const dialogs=document.querySelectorAll('dialog[open]')
   const modal=dialogs[dialogs.length-1]
   // A regular z-index cannot cross a modal dialog's top layer.
   if(panel.showPopover){
     if(!panel.isConnected)document.body.append(panel)
     if(panel.matches(':popover-open'))panel.hidePopover()
     panel.showPopover()
   }else{
     const host=modal||document.fullscreenElement||document.body
     if(panel.parentNode!==host)host.append(panel)
   }
   place()
   if(frame===null){
     reset()
     frame=requestAnimationFrame(tick)
   }
 }
 function onToggle(event){
   if(event.target!==panel&&event.newState==='open'&&event.target.hasAttribute('popover'))sync()
 }
 function set(value,save=true){
   if(save){
     try{localStorage.setItem(key,value?'1':'0')}catch{}
   }
   if(enabled===value)return
   enabled=value
   if(!enabled){
     observer.disconnect()
     document.removeEventListener('toggle',onToggle,true)
     document.removeEventListener('visibilitychange',sync)
     document.removeEventListener('fullscreenchange',sync)
     window.removeEventListener('resize',place)
     window.removeEventListener('pagehide',stop)
     window.removeEventListener('pageshow',sync)
     stop()
     return
   }
   if(!panel){
     panel=document.createElement('div')
     panel.id='fpsMonitor'
     panel.setAttribute('aria-hidden','true')
     panel.setAttribute('popover','manual')
     panel.style.cssText='position:fixed;inset:auto;top:6px;right:6px;top:max(6px,env(safe-area-inset-top));right:max(6px,env(safe-area-inset-right));margin:0;padding:4px 7px;border:none;border-radius:7px;background:rgba(5,14,24,.82);color:white;z-index:2147483647;pointer-events:none;user-select:none;white-space:pre;text-align:right;font:600 10px/1.3 monospace;width:max-content;height:auto;box-shadow:none'
     readout=document.createElement('div')
     readout.style.font='bold 15px/1.15 monospace'
     stats=document.createElement('div')
     panel.append(readout,stats)
     observer=new MutationObserver(records=>{
       for(const record of records){
         if(record.type==='attributes'||(!panel.isConnected&&record.target.tagName==='DIALOG')||
            Array.from(record.removedNodes).some(node=>node.tagName==='DIALOG')){
           sync()
           break
         }
       }
     })
   }
   // Watch new dialogs without observing every gameplay DOM update.
   observer.observe(document.documentElement,{subtree:true,attributeFilter:['open']})
   observer.observe(document.body,{childList:true})
   if(!panel.showPopover){
     for(const dialog of document.querySelectorAll('dialog'))observer.observe(dialog,{childList:true})
   }
   document.addEventListener('toggle',onToggle,true)
   document.addEventListener('visibilitychange',sync)
   document.addEventListener('fullscreenchange',sync)
   window.addEventListener('resize',place)
   window.addEventListener('pagehide',stop)
   window.addEventListener('pageshow',sync)
   sync()
 }
 function restore(){
   let value
   try{value=localStorage.getItem(key)}catch{return}
   set(value==='1',false)
 }
 window.addEventListener('storage',event=>{if(event.key===key||event.key===null)restore()})
 restore()
 return {get enabled(){return enabled},toggle(){set(!enabled)}}
})()
