const FoldSymmetryArt=(()=>{
 function choice(q,i){
   const [x,y]=q.axisVector,len=Math.hypot(x,y)
   const xy=([u,v])=>[50+(x*u-y*v)/len,50+(y*u+x*v)/len].map(n=>n.toFixed(3)).join(',')
   const shapes=q.views[i].map(poly=>'<polygon points="'+poly.map(xy).join(' ')+'"/>').join('')
   const lines=(q.foldLines?.[i]||[]).map(line=>'<polyline points="'+line.map(xy).join(' ')+'" stroke="#141c26" stroke-width="1.9"/>').join('')
   const crease='M'+(50-x)+' '+(50-y)+' L'+(50+x)+' '+(50+y)
   return '<svg viewBox="-2 -2 104 104" aria-hidden="true">'+
     '<rect width="100" height="100" stroke="#203646" stroke-width="2" fill="#fff"/>'+
     '<g fill="#141c26">'+shapes+'</g>'+
     '<path d="'+crease+'" stroke="white" stroke-width="3.6"/>'+
     '<path d="'+crease+'" stroke="#253548" stroke-width="1.8" stroke-dasharray="4 3"/>'+
     lines+'<rect width="100" height="100" fill="none" stroke="#203646" stroke-width="2"/></svg>'
 }
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=choice(q,q.k)
   return el
 }
 function canAnimate(q){
   return !!(q?.foldSymmetry&&Array.isArray(q.axisVector)&&q.axisVector.length===2&&Array.isArray(q.views)&&q.views[q.k])
 }
 function describeDiff(q,wrongIndex){
   if(!Number.isInteger(wrongIndex)||wrongIndex===q.k||!q.views[wrongIndex])return ''
   const pair=q.views[wrongIndex]
   const polyOK=pair.length===2&&pair[0].every(([u,v],j)=>u===pair[1][j][0]&&v===-pair[1][j][1])
   const line=q.foldLines?.[wrongIndex]?.[0]
   const lineOK=line&&line.length===2&&line[0][0]===line[1][0]&&line[0][1]===-line[1][1]
   if(!polyOK&&!lineOK)return 'ข้อที่เลือก: ทั้งลายดำและเส้นทึบพับแล้วไม่ทับกัน'
   if(!polyOK)return 'ข้อที่เลือก: ลายสีดำพับแล้วไม่ทับกัน'
   if(!lineOK)return 'ข้อที่เลือก: เส้นทึบพับแล้วไม่ทับกัน'
   return ''
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.foldSymmetry
   const [ax,ay]=q.axisVector,len=Math.hypot(ax,ay)
   const toXY=([u,v])=>[50+(ax*u-ay*v)/len,50+(ay*u+ax*v)/len]
   const fmt=([x,y])=>x.toFixed(2)+','+y.toFixed(2)
   const polyPoints=poly=>poly.map(pt=>fmt(toXY(pt))).join(' ')
   const reflected=(left,right)=>left.length===right.length&&left.every(([u,v])=>
     right.some(([p,r])=>Math.hypot(u-p,v+r)<.01))
   const order=Array.isArray(options?.order)&&options.order.length===q.views.length?options.order:q.a
   const crease='M'+(50-ax)+' '+(50-ay)+' L'+(50+ax)+' '+(50+ay)
   const el=block(parent,'quizBoard topBoard foldSymmetryReveal','')
   const cards=block(el,'answers foldSymmetryGrid','')
   const status=block(el,'foldLegend','')
   const items=order.map((answer,slot)=>{
     const idx=q.a.indexOf(answer)
     const [polyA,polyB]=q.views[idx]
     const line=(q.foldLines?.[idx]||[])[0]||null
     const sideSign=Math.sign(polyB.reduce((s,p)=>s+p[1],0))||1
     let segA=null,segB=null
     if(line&&line.length===2){
       const [[u1,v1],[u2,v2]]=line
       if((v1>0)!==(v2>0)){
         const ratio=v1/(v1-v2)
         const mid=[u1+(u2-u1)*ratio,0]
         if(v1*sideSign>=0){segB=[line[0],mid];segA=[mid,line[1]]}
         else{segA=[line[0],mid];segB=[mid,line[1]]}
       }else if(v1*sideSign>=0)segB=line
       else segA=line
     }
     const polyRef=polyB.map(([u,v])=>[u,-v])
     const polyOK=reflected(polyA,polyB)
     const lineOK=!!(segA&&segB&&reflected(segA,segB))
     const card=block(cards,'imageChoice','')
     if(idx===q.k)card.classList.add('overlayCorrect')
     block(card,'choiceLetter','กขคง'[slot]||String(slot+1))
     const wrap=block(card,'foldSymmetryCell','')
     const uid='fs'+Math.floor(Math.random()*1e9)+'_'+slot
     const defs=!polyOK?'<defs>'+
       '<pattern id="'+uid+'p" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'+
       '<line x1="0" y1="0" x2="0" y2="6" stroke="#ef3038" stroke-width="2.6"/></pattern>'+
       '<mask id="'+uid+'na"><rect width="100" height="100" fill="white"/><polygon points="'+polyPoints(polyA)+'" fill="black"/></mask>'+
       '<mask id="'+uid+'nb"><rect width="100" height="100" fill="white"/><polygon points="'+polyPoints(polyRef)+'" fill="black"/></mask>'+
       '</defs>':''
     const diffHatch=!polyOK
       ?'<g class="foldSymmetryHatch">'+
        '<polygon points="'+polyPoints(polyA)+'" fill="url(#'+uid+'p)" mask="url(#'+uid+'nb)"/>'+
        '<polygon points="'+polyPoints(polyRef)+'" fill="url(#'+uid+'p)" mask="url(#'+uid+'na)"/>'+
        '</g>'
       :''
     return {wrap,polyA,polyB,segA,segB,polyOK,lineOK,defs,diffHatch}
   })
   const diffText=describeDiff(q,options?.wrongIndex)
   const span=Math.max(.01,cfg.foldEnd-cfg.foldStart)
   const renderFrame=t=>{
     const p=Math.max(0,Math.min(1,(t-cfg.foldStart)/span))
     const e=p*p*(3-2*p)
     const foldScale=1-2*e
     const foldPt=([u,v])=>[u,v*foldScale]
     if(cards.classList)cards.classList.toggle('overlayCompared',p>=1)
     for(const item of items){
       const {wrap,polyA,polyB,segA,segB,polyOK,lineOK,defs,diffHatch}=item
       const shapeA='<polygon points="'+polyPoints(polyA)+'" fill="#141c26"/>'
       const folded=polyB.map(foldPt)
       const shapeB='<polygon points="'+polyPoints(folded)+'" fill="'+(p>=1?'#0f766e':p>0?'#0d9488':'#141c26')+'" opacity="'+(p>=1?'0.82':p>0?'0.65':'1')+'"/>'
       const outlineB=p>0&&p<1?'<polygon points="'+polyPoints(folded)+'" fill="none" stroke="#134e4a" stroke-width="1.2"/>':''
       const lineColor=p>=1?(lineOK?'#0f766e':'#ef3038'):'#141c26'
       const lineA=segA?'<polyline points="'+segA.map(pt=>fmt(toXY(pt))).join(' ')+'" stroke="'+(p>=1&&!lineOK?'#ef3038':'#141c26')+'" stroke-width="2.2" fill="none"/>':''
       const lineB=segB?'<polyline points="'+segB.map(pt=>fmt(toXY(foldPt(pt)))).join(' ')+'" stroke="'+lineColor+'" stroke-width="2.2" fill="none"/>':''
       const matchRing=p>=1&&polyOK&&lineOK
         ?polyA.map(pt=>{const [px,py]=toXY(pt);return '<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="2.6" fill="#5eead4" stroke="#0f766e" stroke-width="1"/>'}).join('')
         :''
       wrap.innerHTML='<svg viewBox="-2 -2 104 104" aria-hidden="true">'+defs+
         '<rect width="100" height="100" stroke="#203646" stroke-width="2" fill="#fff"/>'+
         shapeA+shapeB+outlineB+(p>=1?diffHatch:'')+
         '<path d="'+crease+'" stroke="white" stroke-width="3.6"/>'+
         '<path d="'+crease+'" stroke="'+(p>0&&p<1?'#0f766e':'#253548')+'" stroke-width="1.9" stroke-dasharray="4 3"/>'+
         lineA+lineB+matchRing+
         '<rect width="100" height="100" fill="none" stroke="#203646" stroke-width="2"/></svg>'
     }
     if(p<=0){
       status.textContent='เตรียมพับกระดาษตามเส้นประทั้ง 4 ตัวเลือก...'
     }else if(p<1){
       status.textContent='กำลังพับครึ่งตามเส้นประทุกตัวเลือก...'
     }else{
       status.textContent='ส่วนที่ไม่ทับกันแสดงด้วยลายแรเงาแดง และเส้นที่ไม่ทับกันเป็นสีแดง'+(diffText?' • '+diffText:'')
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
 return {choice,render,canAnimate,animate}
})()
