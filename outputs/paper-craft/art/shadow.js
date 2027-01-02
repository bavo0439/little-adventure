const ShadowArt=(()=>{
 const svg=id=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'+Illustrations.animal(id)+'</svg>'
 // Decode only the silhouettes in this question. Keep the inline fallback on decode failure.
 function load(id){
   return new Promise((resolve,reject)=>{
     const im=new Image()
     im.onload=()=>resolve(im)
     im.onerror=reject
     const source=svg(id).replace('<svg ','<svg width="438" height="438" ')
     im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
   })
 }
 async function raster(board,parts){
   const images=await Promise.all(parts.map(p=>load(p.id)))
   if(!board.isConnected)return
   const canvas=document.createElement('canvas'),mask=document.createElement('canvas')
   canvas.width=1350
   canvas.height=552
   mask.width=mask.height=438
   const c=canvas.getContext('2d'),m=mask.getContext('2d')
   if(!c||!m)return
   c.scale(3,3)
   c.shadowColor='#b8bbc2'
   c.shadowBlur=1
   parts.forEach(({x,y,size},i)=>{
     m.globalCompositeOperation='source-over'
     m.clearRect(0,0,438,438)
     m.drawImage(images[i],0,0)
     m.globalCompositeOperation='source-in'
     m.fillStyle='#090b0e'
     m.fillRect(0,0,438,438)
     for(const [dx,dy] of [[-3,0],[3,0],[0,3],[0,-3]]){
       c.shadowOffsetX=dx
       c.shadowOffsetY=dy
       c.drawImage(mask,x-size/2,y-size/2,size,size)
     }
   })
   board.replaceChildren(canvas)
 }
 function render(parent,q,solved=false){
   const board=block(parent,'quizBoard shadowBoard','')
   board.innerHTML='<svg viewBox="0 0 450 184" aria-hidden="true">'+q.shadow.map(({id,x,y,size},i)=>{
     if(solved){size=450/q.shadow.length;x=size*(i+.5);y=92;size=Math.min(size,166)}
     return '<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+size/120+')">'+Illustrations.animal(id)+'</g>'
   }).join('')+'</svg>'
   if(!solved){
     board.firstChild.style.filter='brightness(0)'
     raster(board,q.shadow).catch(()=>{/* The inline silhouette remains playable offline. */})
   }
   return board
 }
 function canAnimate(q){
   return !!(q?.shadow&&Array.isArray(q.shadow)&&Array.isArray(q.choices)&&q.choices[q.k])
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.shadow
   const board=block(parent,'quizBoard topBoard shadowReveal','')
   const stage=block(board,'revealStage shadowRevealStage','')
   const absentBox=block(board,'shadowAbsentBox','')
   const status=block(board,'foldLegend','')
   const targetId=q.choices[q.k]
   const count=q.shadow.length
   const renderFrame=t=>{
     const p=Math.min(1,t/cfg.revealEnd)
     const shown=Math.min(count,Math.floor(p*count+0.001))
     const done=t>=cfg.revealEnd
     const groups=q.shadow.map(({id,x,y,size},i)=>{
       const revealed=i<shown||done
       const isTarget=!q.negation&&id===targetId
       const filter=revealed?'':'filter="brightness(0)" opacity=".88"'
       const ring=done&&isTarget
         ?'<circle cx="'+x+'" cy="'+y+'" r="'+(size*0.52).toFixed(1)+'" fill="none" stroke="#0f766e" stroke-width="5"/>'
         :done&&q.negation&&revealed
           ?'<circle cx="'+(x+size*0.32).toFixed(1)+'" cy="'+(y-size*0.32).toFixed(1)+'" r="13" fill="#0f766e"/><path d="M'+(x+size*0.32-6).toFixed(1)+' '+(y-size*0.32)+'l4 4 8-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
           :''
       const g='<g transform="translate('+(x-size/2).toFixed(1)+' '+(y-size/2).toFixed(1)+') scale('+(size/120).toFixed(3)+')"'+(revealed?'':' style="filter:brightness(0)"')+'>'+Illustrations.animal(id)+'</g>'
       return '<g '+filter+'>'+g+'</g>'+ring
     }).join('')
     stage.innerHTML='<svg viewBox="0 0 450 184" aria-hidden="true">'+groups+'</svg>'
     if(q.negation&&done){
       absentBox.innerHTML='<span class="shadowAbsentChip">'+svg(targetId)+'<strong>'+q.a[q.k]+' • ไม่มีในภาพ</strong></span>'
     }else{
       absentBox.innerHTML=''
     }
     if(!done){
       status.textContent='เปิดภาพสีเทียบเงาดำทีละตัว: '+shown+' / '+count
     }else if(q.negation){
       status.textContent='มีครบ '+count+' ตัวนี้ในภาพ • ตัวที่ไม่อยู่คือ '+q.a[q.k]
     }else{
       status.textContent='พบ '+q.a[q.k]+' อยู่ในภาพนี้ ✓'
     }
   }
   if(typeof RevealPlayer!=='undefined'){
     RevealPlayer.mount(board,{
       durationMs:cfg.revealMs,
       onFrame:renderFrame,
       mandatory:!!options?.mandatory,
       lockTargets:options?.lockTargets,
       onFirstComplete:options?.onFirstComplete,
       startDelayMs:options?.startDelayMs,
       onStart:options?.onStart
     })
   }else renderFrame(1)
   return board
 }
 return {render,choice:(q,i)=>svg(q.choices[i]),canAnimate,animate}
})()
