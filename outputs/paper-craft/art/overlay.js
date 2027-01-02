const OverlayArt=(()=>{
 function grid(mask,x,side=3,fill='#172531',bg='white',opacity=1){
   const step=90/side
   let lines='M0 0H90V90H0Z'
   for(let i=1;i<side;i++)lines+=' M'+i*step+' 0V90 M0 '+i*step+'H90'
   let cells=''
   for(let i=0;i<side*side;i++)if(mask&(1<<i))cells+='<rect x="'+(i%side*step)+'" y="'+(Math.floor(i/side)*step)+'" width="'+step+'" height="'+step+'"/>'
   return '<g transform="translate('+x+' 0)" fill="'+fill+'"'+(opacity<1?' opacity="'+opacity+'"':'')+'>'+
     (bg?'<rect width="90" height="90" fill="'+bg+'"/>':'')+cells+
     '<path d="'+lines+'" stroke="#172531" stroke-width="2.4" fill="none"/></g>'
 }
 function svg(w,body){
   return '<svg viewBox="-2 -2 '+(w+4)+' 94" aria-hidden="true">'+body+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard','')
   const plus='<path d="M100 45h20M110 35v20" stroke="#186b71" stroke-width="5"/>'
   const next=q.reverse?'<text x="148" y="63" text-anchor="middle" font-size="52" font-weight="bold" fill="#186b71">?</text><path d="M175 39h22M175 51h22" stroke="#186b71" stroke-width="5"/>'+grid(q.result,210,q.side):grid(q.second,130,q.side)
   board.innerHTML=svg(q.reverse?300:220,grid(q.first,0,q.side)+plus+next)
   board.firstChild.style.cssText='display:block;width:100%;max-width:360px;margin:auto'
   return board
 }
 function canAnimate(q){
   return !!(q?.overlay&&Number.isInteger(q.first)&&Number.isInteger(q.second)&&Number.isInteger(q.result))
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.overlayReveal
   const side=q.side??3
   const board=block(parent,'quizBoard topBoard overlayReveal','')
   const stage=block(board,'revealStage overlayStage','')
   const cards=block(board,'answers','')
   const order=options?.order??q.a
   const cell=90/side
   order.forEach((answer,i)=>{
     const card=block(cards,'','')
     renderChoice(card,q,order,i)
     const choiceSvg=card.querySelector('svg')
     const mask=q.views[q.a.indexOf(answer)]
     if(q.reverse){
       const pad=1.6,s=cell-pad*2,step=s/3
       let hatch=''
       for(let j=0;j<side*side;j++){
         if(!(q.first&(1<<j))||(mask&(1<<j)))continue
         const x0=j%side*cell+pad,y0=Math.floor(j/side)*cell+pad
         for(let d=step;d<s*2-step/2;d+=step){
           hatch+='M'+(x0+Math.max(0,d-s)).toFixed(1)+' '+(y0+Math.min(s,d)).toFixed(1)+'L'+(x0+Math.min(s,d)).toFixed(1)+' '+(y0+Math.max(0,d-s)).toFixed(1)
         }
       }
       if(hatch)choiceSvg.insertAdjacentHTML('beforeend','<g class="overlayHatch" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"><path d="'+hatch+'"/></g>')
     }
     const diff=(q.reverse?q.first|mask:mask)^q.result
     if(!diff){
       card.classList.add('overlayCorrect')
       return
     }
     let crosses=''
     for(let j=0;j<side*side;j++){
       if(!(diff&(1<<j)))continue
       const x=(j%side+.5)*cell,y=(Math.floor(j/side)+.5)*cell
       crosses+='<path transform="translate('+x+' '+y+') scale('+cell/30+')" d="M-9 -9L9 9M-9 9L9 -9"/>'
     }
     choiceSvg.insertAdjacentHTML('beforeend','<g class="overlayErrors" stroke="#ef3038" stroke-width="5" stroke-linecap="round">'+crosses+'</g>')
   })
   const status=block(board,'foldLegend','')
   const span=Math.max(.01,cfg.slideEnd-cfg.slideStart)
   const renderFrame=t=>{
     const p=Math.max(0,Math.min(1,(t-cfg.slideStart)/span))
     const eased=p*p*(3-2*p)
     const leftX=Math.round(65*eased*10)/10
     const rightX=Math.round((130-65*eased)*10)/10
     const plusOp=Math.max(0,1-eased*2.2)
     const plus=plusOp>0.02?'<path d="M100 45h20M110 35v20" stroke="#186b71" stroke-width="5" opacity="'+Math.round(plusOp*100)/100+'"/>':''
     let body
     if(p>=1){
       const common=q.first&q.second
       const step=90/side
       let overlapRing=''
       for(let i=0;i<side*side;i++){
         if(common&(1<<i))overlapRing+='<rect x="'+(i%side*step+2)+'" y="'+(Math.floor(i/side)*step+2)+'" width="'+(step-4)+'" height="'+(step-4)+'" fill="none" stroke="#5eead4" stroke-width="2.4"/>'
       }
       body=grid(q.result,65,side,'#172531','white',1)+'<g transform="translate(65 0)">'+overlapRing+'</g>'
     }else{
       body=grid(q.first,leftX,side,'#172531','white',1)+plus+grid(q.second,rightX,side,'#0f766e',p>0.05?'none':'white',0.85)
     }
     stage.innerHTML=svg(220,body)
     cards.classList.toggle('overlayCompared',p>=1)
     status.textContent=p>=1
       ?(q.reverse?'นำภาพคำตอบมาซ้อนกับภาพแรก ได้ภาพทางขวาพอดี':'เมื่อซ้อนกันพอดี ช่องสีดำจากทั้งสองภาพจะรวมเป็นสีดำ')
       :'กำลังเลื่อนสองภาพมาซ้อนทับกัน...'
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
 return {render,canAnimate,animate,choice:(q,i)=>svg(90,grid(q.views[i],0,q.side))}
})()
