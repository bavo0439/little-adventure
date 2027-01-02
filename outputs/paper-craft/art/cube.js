const CubeArt=(()=>{
 const ink='#21445b';
 const faceColors=['#fff2bc','#e0f6e9','#dceeff'];
 function sticker(key,turn=0){
   return '<g transform="rotate('+turn*90+' 50 50) translate(6 6) scale(.88)" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+QuizIcons.shape(key)+'</g>'
 }
 function net(q,solved=false,layout=null){
   const faces=CubeQuiz.fold(q.above,q.below);
   const squares=faces.map(({x,y},i)=>{
     const pos=solved?q.views[q.k].indexOf(i):-1;
     return '<g transform="translate('+x*100+' '+y*100+')"><rect width="100" height="100" stroke="'+ink+'" stroke-width="4" fill="'+(faceColors[pos]||'white')+'"/>'+sticker(q.stickers[layout?layout[i]:i])+'</g>'
   }).join('');
   return '<svg viewBox="-5 -5 410 310" aria-label="แผ่นคลี่กล่อง" role="img">'+squares+'</svg>'
 }
 function cube(q,i){
   const planes=['.92 .46 -.92 .46 100 5','.92 .46 0 1 8 51','.92 -.46 0 1 100 97'];
   return '<svg viewBox="0 0 200 203" aria-hidden="true">'+q.views[i].map((id,slot)=>
     '<g transform="matrix('+planes[slot]+')"><rect width="100" height="100" fill="'+faceColors[slot]+'" stroke="'+ink+'" stroke-width="3.6" stroke-linejoin="round"/>'+sticker(q.stickers[id],q.turns[slot])+'</g>'
   ).join('')+'</svg>'
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard cubeBoard','');
   el.innerHTML=q.reverse&&!solved?cube(q,q.k):net(q,solved);
   if(solved){
     el.classList.add('solvedCube');
     el.insertAdjacentHTML('beforeend',cube(q,q.k))
   }
   return el
 }
 function choice(q,i){return q.reverse?net(q,false,q.nets[i]):cube(q,i)}
 function canAnimate(q){
   return !!(q?.cube&&Array.isArray(q.stickers)&&Array.isArray(q.views)&&q.views[q.k]&&Number.isInteger(q.above)&&Number.isInteger(q.below))
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.cube
   const el=block(parent,'quizBoard topBoard cubeReveal','')
   const stage=block(el,'revealStage cubeRevealStage','')
   const status=block(el,'foldLegend','')
   const faces=CubeQuiz.fold(q.above,q.below)
   const pairColors=['#ef4444','#3b82f6','#a855f7']
   const oppPairs=[[0,2],[1,3],[4,5]]
   const targetIds=q.views[q.k]
   const netSvg=(showOpp,showMatch,oppStep)=>{
     const squares=faces.map(({x,y},i)=>{
       const pos=showMatch?targetIds.indexOf(i):-1
       const pairIdx=showOpp?oppPairs.findIndex(p=>p.includes(i)):-1
       const oppActive=showOpp&&pairIdx===oppStep
       const fill=pos>=0?faceColors[pos]:(oppActive?pairColors[pairIdx]+'22':'white')
       const stroke=pos>=0?'#0f766e':(oppActive?pairColors[pairIdx]:ink)
       const sw=pos>=0||oppActive?6:4
       const dash=oppActive?' stroke-dasharray="10 5"':''
       return '<g transform="translate('+x*100+' '+y*100+')"><rect width="100" height="100" stroke="'+stroke+'" stroke-width="'+sw+'"'+dash+' fill="'+fill+'"/>'+sticker(q.stickers[i])+'</g>'
     }).join('')
     return '<svg viewBox="-6 -6 412 312" aria-label="แผ่นคลี่กล่อง" role="img">'+squares+'</svg>'
   }
   const cubeSvg=cube(q,q.k)
   const renderFrame=t=>{
     const inOpp=t<cfg.oppEnd
     const inMatch=t>=cfg.oppEnd&&t<cfg.matchEnd
     const done=t>=cfg.matchEnd
     const oppStep=inOpp?Math.min(2,Math.floor((t/cfg.oppEnd)*3)):-1
     const rightPart=inOpp
       ?'<div class="cubeSlot">?</div>'
       :'<div class="cubeTarget'+(done?' isDone':'')+'">'+cubeSvg+'</div>'
     stage.innerHTML='<div class="cubePair"><div class="cubeNetWrap">'+netSvg(inOpp,inMatch||done,oppStep)+'</div>'+rightPart+'</div>'
     if(inOpp){
       const [a,b]=oppPairs[oppStep]
       status.textContent='ขั้นที่ 1: คู่ตรงข้ามจะไม่ติดกัน (คู่ที่ '+(oppStep+1)+'/3)'
     }else if(inMatch){
       status.textContent='ขั้นที่ 2: จับคู่ 3 ด้านที่เห็น (บน/ซ้าย/ขวา) จากแผ่นคลี่'
     }else{
       status.textContent=q.why||'3 ด้านที่เห็นต้องอยู่ติดกันและไม่เป็นคู่ตรงข้าม'
     }
   }
   if(typeof RevealPlayer!=='undefined'){
     RevealPlayer.mount(el,{
       durationMs:cfg.revealMs,
       onFrame:renderFrame,
       mandatory:!!options?.mandatory,
       lockTargets:options?.lockTargets,
       onFirstComplete:options?.onFirstComplete,
       startDelayMs:options?.startDelayMs,
       onStart:options?.onStart
     })
   }else renderFrame(1)
   return el
 }
 return {render,choice,net,canAnimate,animate}
})();
