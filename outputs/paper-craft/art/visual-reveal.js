// Shared animated reveals for the 5 VisualKit categories (Phase 2C): pattern, instruction, counting, comparison, memory.
const VisualRevealArt=(()=>{
 function canAnimate(q){
   const r=q?.reveal
   return !!(r&&['pattern','instruction','counting','comparison','memory'].includes(r.kind))
 }
 function animate(parent,q,options){
   const r=q.reveal
   const cfg=QuestionConfig.visualReveal
   const board=block(parent,'quizBoard topBoard visualReveal vr-'+r.kind,'')
   const stage=block(board,'revealStage vrStage','')
   const status=block(board,'foldLegend','')
   let renderFrame,durationMs

   if(r.kind==='pattern'){
     durationMs=cfg.patternMs
     const groups=[]
     for(let i=0;i<r.seq.length;i+=r.cycleLen)groups.push(r.seq.slice(i,i+r.cycleLen))
     const totalSteps=groups.length+1
     const lastIdx=r.fill.length-1
     renderFrame=t=>{
       const step=Math.min(totalSteps,Math.floor(t*totalSteps+0.001))
       const done=t>=0.90
       const groupHtml=groups.map((g,gi)=>{
         const active=gi<step||done
         return '<span class="vrGroup'+(active?' isActive':'')+'">'+g.map(ic=>'<span class="vrTile">'+ic+'</span>').join('')+'</span>'
       }).join('')
       const fillTiles=r.fill.map((ic,fi)=>{
         const isTarget=fi===lastIdx
         const cls='vrTile'+(done?(isTarget?' isTarget':' isLead'):'')
         const badge=done&&isTarget&&r.fill.length>1?'<b class="vrNum">?</b>':''
         return '<span class="'+cls+'">'+(done?ic:(isTarget?'❔':'·'))+badge+'</span>'
       }).join('')
       const fillHtml='<span class="vrGroup vrFill'+(done?' isDone':'')+'">'+fillTiles+'</span>'
       stage.innerHTML='<div class="vrRow">'+groupHtml+fillHtml+'</div>'
       status.textContent=done
         ?(r.fill.length>1?'คำตอบลำดับที่ '+(lastIdx+1)+': '+r.fill[lastIdx]:'ภาพถัดไป: '+r.fill[lastIdx])
         :'ดูชุดที่ซ้ำรอบที่ '+Math.max(1,Math.min(groups.length,step))+' / '+groups.length
     }
   }else if(r.kind==='instruction'){
     durationMs=cfg.instructionMs
     const path=[r.start]
     const d1=Math.sign(r.end-r.start)
     for(let p=r.start+d1;d1&&p!==r.end+d1;p+=d1)path.push(p)
     if(r.back){
       const d2=Math.sign(r.target-r.end)
       for(let p=r.end+d2;d2&&p!==r.target+d2;p+=d2)path.push(p)
     }
     renderFrame=t=>{
       const idx=Math.min(path.length-1,Math.floor(t*path.length))
       const cur=path[idx]
       const done=t>=0.90
       const cells=r.steps.map((ic,i)=>{
         const isCur=i===cur
         const isStart=i===r.start
         const isGoal=done&&i===r.target
         const cls='vrCell'+(isGoal?' isDone':isCur?' isActive':isStart?' isStart':'')
         return '<div class="'+cls+'"><span class="vrCellIcon">'+ic+'</span><small>'+(i+1)+'</small>'+(isCur?'<span class="vrPin">▼</span>':'')+'</div>'
       }).join('')
       stage.innerHTML='<div class="vrSteps">'+cells+'</div>'
       if(done){
         status.textContent='หยุดที่ช่องที่ '+(r.target+1)+' • '+r.steps[r.target]
       }else if(idx===0){
         status.textContent='เริ่มที่ช่องที่ '+(r.start+1)
       }else if(r.back&&idx>Math.abs(r.end-r.start)){
         status.textContent='เดินย้อนกลับมาช่องที่ '+(cur+1)
       }else{
         status.textContent='เลื่อนไปช่องที่ '+(cur+1)
       }
     }
   }else if(r.kind==='counting'){
     durationMs=cfg.countingMs
     const isDiff=r.mode==='diff'&&r.targets.length===2
     if(isDiff){
       const [tA,tB]=r.targets
       const idxA=[],idxB=[]
       r.icons.forEach((ic,i)=>{if(ic===tA)idxA.push(i);else if(ic===tB)idxB.push(i)})
       renderFrame=t=>{
         const pA=Math.max(0,Math.min(1,t/0.40))
         const pB=Math.max(0,Math.min(1,(t-0.40)/0.40))
         const sA=t>=0.40?idxA.length:Math.min(idxA.length,Math.floor(pA*idxA.length+0.001))
         const sB=t>=0.80?idxB.length:Math.min(idxB.length,Math.floor(pB*idxB.length+0.001))
         const done=t>=0.86
         const tiles=r.icons.map((ic,i)=>{
           const a=idxA.indexOf(i),b=idxB.indexOf(i)
           if(a>=0)return '<span class="vrTile'+(a<sA?' isCounted':' isDim')+'">'+ic+(a<sA?'<b class="vrNum">'+(a+1)+'</b>':'')+'</span>'
           if(b>=0)return '<span class="vrTile'+(b<sB?' isCountedAlt':' isDim')+'">'+ic+(b<sB?'<b class="vrNum isAlt">'+(b+1)+'</b>':'')+'</span>'
           return '<span class="vrTile isDim">'+ic+'</span>'
         }).join('')
         const diffBar=done
           ?'<div class="vrDelta isDone">'+tA+' '+idxA.length+' รูป · '+tB+' '+idxB.length+' รูป → ต่างกัน '+r.total+' รูป</div>'
           :'<div class="vrDelta">'+tA+' '+sA+'/'+idxA.length+' · '+tB+' '+sB+'/'+idxB.length+'</div>'
         stage.innerHTML='<div class="vrWrap">'+tiles+'</div>'+diffBar
         status.textContent=done?'ต่างกัน '+Math.max(idxA.length,idxB.length)+' − '+Math.min(idxA.length,idxB.length)+' = '+r.total+' รูป':'นับแยกทีละชนิดเพื่อหาผลต่าง...'
       }
     }else{
       const matchIdx=[]
       r.icons.forEach((ic,i)=>{if(r.targets.includes(ic))matchIdx.push(i)})
       const baseCount=matchIdx.length
       const showDelta=r.delta!==0
       renderFrame=t=>{
         const countEnd=showDelta?0.68:0.86
         const countP=Math.max(0,Math.min(1,t/countEnd))
         const shown=t>=countEnd?baseCount:Math.min(baseCount,Math.floor(countP*baseCount+0.001))
         const done=t>=0.88
         const tiles=r.icons.map((ic,i)=>{
           const mi=matchIdx.indexOf(i)
           const isMatch=mi>=0
           const counted=isMatch&&mi<shown
           const removed=showDelta&&r.delta<0&&done&&isMatch&&mi>=baseCount-Math.abs(r.delta)
           const cls='vrTile'+(removed?' isRemoved':counted?' isCounted':isMatch?'':' isDim')
           return '<span class="'+cls+'">'+ic+(counted&&!removed?'<b class="vrNum">'+(mi+1)+'</b>':'')+'</span>'
         }).join('')
         let extra=''
         if(showDelta&&t>=countEnd){
           if(r.delta>0){
             extra='<div class="vrDelta isAdd">เพิ่ม '+Array.from({length:r.delta},()=>'<span class="vrTile isAdded">'+r.targets[0]+'</span>').join('')+' = '+r.total+'</div>'
           }else{
             extra='<div class="vrDelta isSub">เอาออก '+Math.abs(r.delta)+' เหลือ '+r.total+'</div>'
           }
         }else if(done){
           extra='<div class="vrDelta isDone">รวม '+r.total+' รูป</div>'
         }
         stage.innerHTML='<div class="vrWrap">'+tiles+'</div>'+extra
         status.textContent=done?'คำตอบ: '+r.total+' รูป':'นับเฉพาะเป้าหมาย: '+shown+' / '+baseCount
       }
     }
   }else if(r.kind==='comparison'){
     durationMs=cfg.comparisonMs
     renderFrame=t=>{
       const p=Math.min(1,t/0.82)
       const totalItems=r.sizes.reduce((a,b)=>a+b,0)
       const budget=t>=0.82?totalItems:Math.floor(p*totalItems+0.001)
       const done=t>=0.84
       let used=0
       const rowsHtml=r.rows.map((icons,ri)=>{
         const hit=done&&ri===r.target
         let rowShown=0
         const cells=icons.map(ic=>{
           const lit=used<budget
           used++
           if(lit)rowShown++
           return '<span class="vrTile vrCompTile'+(lit?' isCounted':' isDim')+'">'+ic+'</span>'
         }).join('')
         return '<div class="vrCompRow'+(hit?' isDone':'')+'"><span class="vrRowTag">'+r.names[ri]+'</span><span class="vrRowIcons">'+cells+'</span><b class="vrRowNum">'+(rowShown||'')+'</b></div>'
       }).join('')
       stage.innerHTML='<div class="vrCompList">'+rowsHtml+'</div>'
       status.textContent=done?'คำตอบ: '+r.names[r.target]+' ('+r.sizes[r.target]+' รูป)':'นับทีละแถวเทียบจำนวนภาพ...'
     }
   }else{
     durationMs=cfg.memoryMs
     renderFrame=t=>{
       const done=t>=0.75
       let html='',caption=''
       if(r.mode==='grid'){
         const open=t>=0.25
         const cells=Array.from({length:6},(_,i)=>{
           const isGem=i===r.place
           const showGem=open&&isGem
           return '<div class="vrMemCell'+(showGem?' isDone':done?' isDim':'')+'"><span class="vrCellIcon">'+(showGem?'💎':(i+1))+'</span>'+(showGem?'<small>ช่อง '+(i+1)+'</small>':'')+'</div>'
         }).join('')
         html='<div class="vrMemGrid">'+cells+'</div>'
         caption=done?'คำตอบ: ช่องที่ '+(r.place+1):'เปิดภาพเดิมหาตำแหน่งเพชร...'
       }else if(r.mode==='pair'){
         const opened=Math.min(r.pairs.length,Math.floor((t/0.65)*r.pairs.length+0.001))
         const cells=r.pairs.map((pair,i)=>{
           const isOpen=i<opened||done
           const hit=done&&i===r.target
           const cls='vrPairCard'+(hit?' isDone':done?' isDim':isOpen?' isActive':'')
           return '<div class="'+cls+'"><span class="vrTile">'+(isOpen?pair.dot:'❔')+'</span><span class="vrTile">'+pair.animal+'</span>'+(hit?'<b class="vrAnsTag">คำตอบ</b>':'')+'</div>'
         }).join('')
         html='<div class="vrRow">'+cells+'</div>'
         caption=done?'คำตอบ: สีที่คู่กับ'+r.pairs[r.target].name:'เปิดคู่ภาพทีละคู่...'
       }else{
         const opened=Math.min(r.seq.length,Math.floor((t/0.65)*r.seq.length+0.001))
         const cells=r.seq.map((ic,i)=>{
           const isOpen=i<opened||done
           const hit=done&&i===r.target
           const cls='vrCell'+(hit?' isDone':done?' isDim':isOpen?' isActive':'')
           return '<div class="'+cls+'"><span class="vrCellIcon">'+(isOpen?ic:'❔')+'</span><small>'+(i+1)+'</small>'+(hit?'<b class="vrAnsTag">คำตอบ</b>':'')+'</div>'
         }).join('')
         html='<div class="vrSteps">'+cells+'</div>'
         caption=done?'คำตอบ: ช่องที่ '+(r.target+1)+' คือ '+r.seq[r.target]:'เปิดทีละช่องตามลำดับ...'
       }
       stage.innerHTML=html
       status.textContent=caption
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
   }else renderFrame(1)
   return board
 }
 return {canAnimate,animate}
})()
