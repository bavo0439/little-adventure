const AnalogyArt=(()=>{
 const shapes={
   circle:'<circle r="31"/>',box:'<rect x="-31" y="-31" width="62" height="62"/>',
   diamond:'<path d="M0 -31L31 0 0 31 -31 0Z"/>',
   tri:'<path d="M0 -31L33 31H-33Z"/>',hex:'<path d="M-18 -31H18L36 0 18 31H-18L-36 0Z"/>'
 }
 function figure(type,[a,b,c]){
   const ink='#202e39'
   let content
   if(type==='line'){
     content=shapes[a]+'<path transform="rotate('+90*b+')" d="M-39 '+31*c+'h78"/>'
   }else if(type==='arrow'){
     content='<g transform="rotate('+90*a+')"><path d="M0 31V-31M-16 -15L0 -31 16 -15"/>'+
       (c?'<circle cx="'+20*b+'" cy="12" r="6" fill="'+(c===1?ink:'white')+'"/>':'')+'</g>'
   }else{
     content='<g fill="'+(c===1?ink:'white')+'">'+shapes[a]+'</g>'+
       '<g transform="translate(0 '+(a==='tri'?10:0)+') scale(.38)" stroke-width="6" fill="'+(c===0?ink:'white')+'">'+shapes[b]+'</g>'
   }
   return '<svg aria-hidden="true" viewBox="-44 -44 88 88" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round">'+content+'</svg>'
 }
 function render(parent,q,solved=false){
   const board=block(parent,'quizBoard analogyBoard','')
   for(const item of q.grid)block(board,'','').innerHTML=figure(q.type,item)
   const cell=block(board,'','?')
   if(solved)cell.innerHTML=figure(q.type,q.views[q.k])
   return board
 }
 function canAnimate(q){
   return !!(q?.analogy&&Array.isArray(q.grid)&&q.grid.length===3&&Array.isArray(q.views)&&q.views[q.k]&&q.rule)
 }
 function lerp(a,b,t){return a+(b-a)*t}
 function mixHex(c1,c2,t){
   const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
   const a=p(c1),b=p(c2)
   return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'
 }
 function tweenFigure(q,from,p){
   const ink='#202e39',rule=q.rule,turn=q.turn||0
   const e=p*p*(3-2*p)
   let content=''
   if(rule==='line'){
     const [shape,orient,offset]=from
     const curOffset=lerp(offset,0,e)
     content=shapes[shape]+'<path transform="rotate('+90*orient+')" d="M-39 '+(31*curOffset).toFixed(1)+'h78" stroke="'+(p>0&&p<1?'#0f766e':ink)+'"/>'
   }else if(rule==='rotate'){
     const [dir,side,dot]=from
     const curDeg=90*dir+90*turn*e
     content='<g transform="rotate('+curDeg.toFixed(1)+')"><path d="M0 31V-31M-16 -15L0 -31 16 -15"/>'+
       (dot?'<circle cx="'+20*side+'" cy="12" r="6" fill="'+(dot===1?ink:'white')+'"/>':'')+'</g>'
   }else if(rule==='dot'){
     const [dir,side,dot]=from
     const op=dot?1-e:e
     content='<g transform="rotate('+90*dir+')"><path d="M0 31V-31M-16 -15L0 -31 16 -15"/>'+
       '<circle cx="'+20*side+'" cy="12" r="6" fill="'+ink+'" opacity="'+op.toFixed(2)+'"/></g>'
   }else if(rule==='turnDot'){
     // Compound 2-beat: Beat 1 rotate, Beat 2 toggle solid/hollow dot
     const [dir,side,dot]=from
     const p1=Math.max(0,Math.min(1,p/0.5))
     const p2=Math.max(0,Math.min(1,(p-0.5)/0.5))
     const e1=p1*p1*(3-2*p1),e2=p2*p2*(3-2*p2)
     const curDeg=90*dir+90*turn*e1
     const cFrom=dot===1?ink:'#ffffff',cTo=dot===1?'#ffffff':ink
     const dotFill=mixHex(cFrom,cTo,e2)
     content='<g transform="rotate('+curDeg.toFixed(1)+')"><path d="M0 31V-31M-16 -15L0 -31 16 -15"/>'+
       '<circle cx="'+20*side+'" cy="12" r="6" fill="'+dotFill+'"/></g>'
   }else if(rule==='swap'){
     const [outer,inner,color]=from
     const sOuter=lerp(1,0.38,e),sInner=lerp(0.38,1,e)
     const yOuter=lerp(0,inner==='tri'?10:0,e),yInner=lerp(outer==='tri'?10:0,0,e)
     const outFill=color===1?ink:'white',inFill=color===0?ink:'white'
     content='<g transform="translate(0 '+yOuter.toFixed(1)+') scale('+sOuter.toFixed(3)+')" stroke-width="'+(3/sOuter).toFixed(2)+'" fill="'+outFill+'">'+shapes[outer]+'</g>'+
       '<g transform="translate(0 '+yInner.toFixed(1)+') scale('+sInner.toFixed(3)+')" stroke-width="'+(3/sInner).toFixed(2)+'" fill="'+inFill+'">'+shapes[inner]+'</g>'
   }else if(rule==='invert'){
     const [outer,inner,color]=from
     const outFrom=color===1?ink:'#ffffff',outTo=color===1?'#ffffff':ink
     const inFrom=color===0?ink:'#ffffff',inTo=color===0?'#ffffff':ink
     content='<g fill="'+mixHex(outFrom,outTo,e)+'">'+shapes[outer]+'</g>'+
       '<g transform="translate(0 '+(outer==='tri'?10:0)+') scale(.38)" stroke-width="6" fill="'+mixHex(inFrom,inTo,e)+'">'+shapes[inner]+'</g>'
   }else if(rule==='swapInk'){
     // Compound 2-beat: Beat 1 swap outer/inner, Beat 2 invert black/white
     const [outer,inner,color]=from
     const p1=Math.max(0,Math.min(1,p/0.5))
     const p2=Math.max(0,Math.min(1,(p-0.5)/0.5))
     const e1=p1*p1*(3-2*p1),e2=p2*p2*(3-2*p2)
     const sOuter=lerp(1,0.38,e1),sInner=lerp(0.38,1,e1)
     const yOuter=lerp(0,inner==='tri'?10:0,e1),yInner=lerp(outer==='tri'?10:0,0,e1)
     const fillStart=mixHex(color===1?ink:'#ffffff',color===1?'#ffffff':ink,e2)
     const fillOther=mixHex(color===0?ink:'#ffffff',color===0?'#ffffff':ink,e2)
     content='<g transform="translate(0 '+yOuter.toFixed(1)+') scale('+sOuter.toFixed(3)+')" stroke-width="'+(3/sOuter).toFixed(2)+'" fill="'+fillStart+'">'+shapes[outer]+'</g>'+
       '<g transform="translate(0 '+yInner.toFixed(1)+') scale('+sInner.toFixed(3)+')" stroke-width="'+(3/sInner).toFixed(2)+'" fill="'+fillOther+'">'+shapes[inner]+'</g>'
   }
   return '<svg aria-hidden="true" viewBox="-44 -44 88 88" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round">'+content+'</svg>'
 }
 function ruleLabel(q,phase){
   const turnName=['','ตามเข็ม 90°','ครึ่งรอบ','ทวนเข็ม 90°'][q.turn||0]
   switch(q.rule){
     case 'line':return 'เลื่อนเส้นมาไว้กลางรูป'
     case 'swap':return 'สลับรูปด้านนอก ↔ ด้านใน'
     case 'rotate':return 'หมุนลูกศรและจุด '+turnName
     case 'invert':return 'สลับสีดำ ↔ สีขาว'
     case 'dot':return q.grid[0][2]?'เอาจุดออก':'เพิ่มจุดทึบ'
     case 'turnDot':return phase<0.5?'จังหวะ 1/2: หมุนลูกศร '+turnName:'จังหวะ 2/2: สลับจุดทึบ ↔ โปร่ง'
     case 'swapInk':return phase<0.5?'จังหวะ 1/2: สลับนอก ↔ ใน':'จังหวะ 2/2: สลับดำ ↔ ขาว'
     default:return ''
   }
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.analogy
   const board=block(parent,'quizBoard topBoard analogyReveal','')
   const gridWrap=block(board,'analogyBoard analogyRevealGrid','')
   const cells=[0,1,2,3].map(()=>block(gridWrap,'',''))
   const status=block(board,'foldLegend','')
   cells[0].innerHTML=figure(q.type,q.grid[0])
   cells[2].innerHTML=figure(q.type,q.grid[2])
   const topSpan=Math.max(.01,cfg.topEnd-cfg.topStart)
   const botSpan=Math.max(.01,cfg.botEnd-cfg.botStart)
   const renderFrame=t=>{
     const topP=Math.max(0,Math.min(1,(t-cfg.topStart)/topSpan))
     const botP=Math.max(0,Math.min(1,(t-cfg.botStart)/botSpan))
     const topActive=t>=cfg.topStart&&t<cfg.topEnd
     const botActive=t>=cfg.botStart&&t<cfg.botEnd
     const done=t>=cfg.botEnd
     cells[0].classList.toggle('isActive',topActive)
     cells[1].classList.toggle('isActive',topActive)
     cells[2].classList.toggle('isActive',botActive)
     cells[3].classList.toggle('isActive',botActive||done)
     cells[3].classList.toggle('isAnswer',done)
     cells[1].innerHTML=topP<=0?figure(q.type,q.grid[0]):topP>=1?figure(q.type,q.grid[1]):tweenFigure(q,q.grid[0],topP)
     cells[3].innerHTML=botP<=0?'?':botP>=1?figure(q.type,q.views[q.k]):tweenFigure(q,q.grid[2],botP)
     if(t<cfg.topStart){
       status.textContent='สังเกตคู่บน: ซ้ายบน → ขวาบน'
     }else if(topActive){
       status.textContent='คู่บน: '+ruleLabel(q,topP)
     }else if(t<cfg.botStart){
       status.textContent='ใช้กฎเดียวกันกับคู่ล่าง...'
     }else if(botActive){
       status.textContent='คู่ล่าง: '+ruleLabel(q,botP)
     }else{
       status.textContent=q.why||'ทำตามกฎเดียวกับคู่บนได้ภาพนี้'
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
 return {render,choice:(q,i)=>figure(q.type,q.views[i]),canAnimate,animate}
})()
