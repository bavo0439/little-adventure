const BoxCountArt=(()=>{
 function targetModel(q){
   return q?.reverse?q.views?.[q.k]:q?.model
 }
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=CubeStackArt.picture(targetModel(q))
   return el
 }
 function canAnimate(q){
   const m=targetModel(q)
   return !!(q?.boxCount&&m?.kind==='blocks'&&(m.countMode==='touching'||m.countMode==='total')&&Array.isArray(m.stacks)&&m.stacks.length>0)
 }
 function animate(parent,q,options){
   const model=targetModel(q)
   const touching=model.countMode==='touching'
   const cfg=QuestionConfig.boxCount
   const phases=touching?cfg.revealPhases.touching:cfg.revealPhases.total
   const board=block(parent,'quizBoard topBoard boxReveal','')
   const stage=block(board,'boxRevealStage','')
   const status=block(board,'foldLegend boxRevealLegend','')
   const letter=q.reverse&&'กขคง'[(options?.order||q.choiceOrder||q.a).indexOf(q.a[q.k])]
   const prefix=letter?'ภาพ '+letter+' • ':''
   const sortedStacks=model.stacks.slice().sort((a,b)=>b[1]-a[1]||a[0]-b[0])
   let renderFrame,durationMs
   if(touching){
     durationMs=cfg.touchingRevealMs
     const neighbourSet=CubeStacks.neighbours(model)
     const ordered=[]
     const maxH=Math.max(...model.stacks.map(p=>p[2]))
     for(let z=0;z<maxH;z++){
       for(const [x,y,h] of sortedStacks){
         const key=[x,y,z].join()
         if(z<h&&neighbourSet.has(key))ordered.push(key)
       }
     }
     const total=ordered.length
     const orderMap=new Map(ordered.map((key,idx)=>[key,idx]))
     const countSpan=phases.countEnd-phases.openEnd
     renderFrame=t=>{
       const openT=Math.min(1,t/phases.openEnd)
       const easedOpen=openT*openT*(3-2*openT)
       const countT=Math.max(0,Math.min(1,(t-phases.openEnd)/countSpan))
       const shown=t>=phases.countEnd?total:Math.min(total,Math.floor(countT*total+1e-6))
       const gap=cfg.touchingLayerGap*easedOpen
       const fadeOp=1-(1-cfg.fadeOpacity)*easedOpen
       stage.innerHTML=CubeStackArt.renderReveal(model,{
         layerGap:gap,
         maxLayerGap:cfg.touchingLayerGap,
         cubeStyle:(x,y,z,marked)=>{
           if(marked){
             return {fill:'#303943',front:'#171e27',side:'#080d14',stroke:'#f59e0b',strokeWidth:.085,opacity:1}
           }
           const key=[x,y,z].join()
           const idx=orderMap.get(key)
           if(idx!==undefined){
             if(idx<shown){
               return {fill:'#5eead4',front:'#14b8a6',side:'#0f766e',stroke:'#134e4a',strokeWidth:.06,opacity:1,label:idx+1,labelBg:'#0f766e'}
             }
             return {fill:'#fffdf4',front:'#f2d6a2',side:'#d69e65',opacity:phases.idleOpacity+(1-phases.idleOpacity)*(1-easedOpen)}
           }
           return {fill:'#fffdf4',front:'#f2d6a2',side:'#d69e65',opacity:fadeOp}
         }
       })
       status.textContent=shown>=total
         ?prefix+'กล่องสีอ่อนที่แนบกล่องสีดำครบ '+total+' กล่อง (นับแต่ละกล่องครั้งเดียว)'
         :t<phases.openEnd
           ?'เปิดช่องให้เห็นกล่องใต้กล่องสีดำและกล่องที่ถูกบัง...'
           :'นับกล่องสีอ่อนที่แนบกล่องสีดำ: '+shown+' / '+total+' กล่อง'
     }
   }else{
     durationMs=cfg.totalRevealMs
     const ordered=[]
     const colCounts=[]
     sortedStacks.forEach(([x,y,h],colIdx)=>{
       for(let z=0;z<h;z++){
         ordered.push({key:[x,y,z].join(),colIdx,colHeight:h,z})
       }
       colCounts.push(h)
     })
     const total=ordered.length
     const orderMap=new Map(ordered.map((item,idx)=>[item.key,idx]))
     const colMap=new Map(ordered.map(item=>[item.key,item]))
     const countSpan=phases.countEnd-phases.openEnd
     const palettes=cfg.layerPalettes
     const maxRowGap=cfg.totalRowGap
     const innerOp=cfg.innerLabelOpacity
     renderFrame=t=>{
       const openT=Math.min(1,t/phases.openEnd)
       const easedOpen=openT*openT*(3-2*openT)
       const countT=Math.max(0,Math.min(1,(t-phases.openEnd)/countSpan))
       const shown=t>=phases.countEnd?total:Math.min(total,Math.floor(countT*total+1e-6))
       const activeCol=shown>0?ordered[Math.min(shown-1,total-1)].colIdx:0
       const rowGap=maxRowGap*easedOpen
       stage.innerHTML=CubeStackArt.renderReveal(model,{
         layerGap:0,
         maxLayerGap:0,
         rowGap,
         maxRowGap,
         cubeStyle:(x,y,z)=>{
           const key=[x,y,z].join()
           const idx=orderMap.get(key)
           const info=colMap.get(key)
           const colIdx=info?.colIdx??0
           const isTop=info?z===info.colHeight-1:true
           const pal=palettes[colIdx%palettes.length]
           if(idx!==undefined&&idx<shown){
             return {fill:pal.fill,front:pal.front,side:pal.side,stroke:'#1e3a5f',strokeWidth:.055,opacity:1,label:idx+1,labelBg:pal.badge,labelOpacity:isTop?1:innerOp}
           }
           return {fill:'#fffdf4',front:'#f2d6a2',side:'#d69e65',opacity:phases.idleOpacity+(1-phases.idleOpacity)*(1-easedOpen)}
         }
       })
       if(t<phases.openEnd){
         status.textContent='แยกคอลัมน์ให้เห็นกล่องแต่ละแท่ง...'
       }else if(shown>=total){
         status.textContent=prefix+'นับทีละคอลัมน์: '+colCounts.join(' + ')+' = '+total+' กล่อง'
       }else{
         status.textContent='กำลังนับคอลัมน์ที่ '+(activeCol+1)+' (สูง '+colCounts[activeCol]+' กล่อง) • รวม '+shown+' / '+total+' กล่อง'
       }
     }
   }
   if(typeof RevealPlayer!=='undefined'){
     RevealPlayer.mount(board,{
       durationMs,
       onFrame:renderFrame,
       mandatory:!!options?.mandatory,
       lockTargets:options?.lockTargets,
       onFirstComplete:options?.onFirstComplete,
       startDelayMs:options?.startDelayMs,
       onStart:options?.onStart
     })
   }else{
     renderFrame(1)
   }
   return board
 }
 return {render,canAnimate,animate,choice:(q,i)=>CubeStackArt.picture(q.views[i])}
})()
