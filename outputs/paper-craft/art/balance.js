const BalanceArt=(()=>{
 function pan(images,ids,x,y,cancelledIndices=[]){
   const width=ids.length===1?56:40
   const icons=ids.map((id,i)=>{
     const offset=(i-ids.length/2)*width
     const cross=cancelledIndices.includes(i)
     const op=cross?' opacity=".32"':''
     const mark=cross?'<path d="M12 12L88 88M88 12L12 88" stroke="#dc2626" stroke-width="11" stroke-linecap="round"/>':''
     return '<g transform="translate('+offset+' '+(-width-3)+') scale('+width/100+')" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><g'+op+'>'+QuizIcons.shape(images[id])+'</g>'+mark+'</g>'
   }).join('')
   return '<g transform="translate('+x+' '+y+')"><path d="M-41 -5H41Q37 6 26 6H-26Q-37 6 -41 -5Z" fill="#54cbb9" stroke="#164456" stroke-width="3"/>'+icons+'</g>'
 }
 function scale(images,row,opts={}){
   const l=row.leftDown?113:67,r=180-l
   const stroke=opts.active?'#0f766e':'#164456'
   const ring=opts.active?'<rect x="4" y="4" width="214" height="144" rx="14" fill="#ccfbf1" fill-opacity=".28" stroke="#0f766e" stroke-width="4"/>':''
   const heavySide=row.leftDown?46:176
   const heavyY=row.leftDown?123:123
   const badge=opts.showHeavy?'<text x="'+heavySide+'" y="'+(heavyY+14)+'" text-anchor="middle" font-size="13" font-weight="700" font-family="system-ui,sans-serif" fill="#b45309">หนักกว่า</text>':''
   return '<svg viewBox="0 0 222 152" aria-hidden="true" style="width:100%;display:block">'+ring+
     '<path d="M87 141L111 87L135 141Z" fill="#ffc75a" stroke="#99592d" stroke-width="3"/>'+
     '<path d="M78 142H144" stroke="#99592d" stroke-width="8" stroke-linecap="round"/>'+
     '<path d="M46 '+l+'L176 '+r+'" stroke="'+stroke+'" stroke-width="9"/>'+
     '<circle cx="111" cy="90" r="10" fill="#fff4cf" stroke="'+stroke+'" stroke-width="4"/>'+
     pan(images,row.left,46,l,opts.cancelLeft)+pan(images,row.right,176,r,opts.cancelRight)+badge+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard balanceBoard','')
   board.style.gridTemplateColumns='repeat(auto-fit,minmax(min(145px,100%),1fr))'
   board.innerHTML=q.scales.map(row=>scale(q.images,row)).join('')
   return board
 }
 function canAnimate(q){
   return !!(q?.balance&&Array.isArray(q.scales)&&q.scales.length===3&&Array.isArray(q.images)&&q.images.length===4)
 }
 function analyze(q){
   const beats=Array.from({length:4},()=>new Set())
   const reduced=q.scales.map((row,idx)=>{
     const left=row.left.slice(),right=row.right.slice()
     const cancelLeft=[],cancelRight=[]
     for(let i=0;i<left.length;i++){
       const j=right.findIndex((id,rj)=>id===left[i]&&!cancelRight.includes(rj))
       if(j>=0){cancelLeft.push(i);cancelRight.push(j)}
     }
     const remLeft=left.filter((_,i)=>!cancelLeft.includes(i))
     const remRight=right.filter((_,j)=>!cancelRight.includes(j))
     const down=row.leftDown?remLeft:remRight
     const up=row.leftDown?remRight:remLeft
     for(const v of up)if(down[0]!==undefined&&beats[down[0]])beats[down[0]].add(v)
     return {idx,row,cancelLeft,cancelRight,hasCancel:cancelLeft.length>0,heavy:down[0],light:up}
   })
   for(let i=0;i<4;i++)for(const set of beats)if(set.has(i))for(const v of beats[i])set.add(v)
   // Sort heaviest (beats most items) to lightest (beats 0 items)
   const order=[0,1,2,3].sort((a,b)=>beats[b].size-beats[a].size)
   return {reduced,order,hasAnyCancel:reduced.some(r=>r.hasCancel)}
 }
 function chainIcon(images,labels,id,opts={}){
   const bg=opts.target?'#ccfbf1':'#fffdf6'
   const stroke=opts.target?'#0f766e':'#cbd5e1'
   const sw=opts.target?3:1.8
   const tag=opts.target?'<span class="balTag">'+(opts.high?'หนักสุด':'เบาสุด')+'</span>':''
   return '<span class="balChip'+(opts.target?' isTarget':'')+'" style="background:'+bg+';border:2px solid '+stroke+'">'+
     '<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+QuizIcons.shape(images[id])+'</svg>'+
     '<small>'+labels[id]+'</small>'+tag+'</span>'
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.balance
   const {reduced,order,hasAnyCancel}=analyze(q)
   const board=block(parent,'quizBoard topBoard balanceReveal','')
   const scalesWrap=block(board,'balanceRevealScales','')
   const chainWrap=block(board,'balanceRevealChain','')
   const status=block(board,'foldLegend','')
   const stepRows=order.slice(0,3).map((heavy,i)=>reduced.find(r=>r.heavy===heavy&&r.light.includes(order[i+1]))||reduced[i])
   const renderFrame=t=>{
     const inCancel=t<cfg.cancelEnd
     const inChain=t>=cfg.cancelEnd&&t<cfg.chainEnd
     const done=t>=cfg.chainEnd
     const chainP=Math.max(0,Math.min(1,(t-cfg.cancelEnd)/Math.max(.01,cfg.chainEnd-cfg.cancelEnd)))
     const activeStep=inChain?Math.min(2,Math.floor(chainP*3)):-1
     const shownChainCount=done?4:inCancel?0:Math.min(4,activeStep+2)
     const showCancelProgress=hasAnyCancel&&t>0.06
     scalesWrap.innerHTML=reduced.map((r,idx)=>{
       const active=inChain&&stepRows[activeStep]?.idx===idx
       return scale(q.images,r.row,{
         active,
         showHeavy:active||done,
         cancelLeft:showCancelProgress?r.cancelLeft:[],
         cancelRight:showCancelProgress?r.cancelRight:[]
       })
     }).join('')
     if(shownChainCount===0){
       chainWrap.innerHTML=''
     }else{
       const shownIds=order.slice(0,shownChainCount)
       chainWrap.innerHTML=shownIds.map((id,idx)=>{
         const isTarget=done&&id===q.k
         return (idx>0?'<span class="balArrow" aria-hidden="true">&gt;</span>':'')+chainIcon(q.images,q.labels||q.a,id,{target:isTarget,high:q.high})
       }).join('')
     }
     if(inCancel){
       status.textContent=hasAnyCancel?'ขั้นที่ 1: ตัดของที่เหมือนกันทั้งสองฝั่งออกด้านละชิ้น':'ขั้นที่ 1: สังเกตคานด้านที่ต่ำกว่า (หนักกว่า)'
     }else if(inChain){
       const pair=stepRows[activeStep]
       const names=q.labels||q.a
       status.textContent='ขั้นที่ 2: เทียบคาน '+(pair.idx+1)+' → '+names[order[activeStep]]+' หนักกว่า '+names[order[activeStep+1]]
     }else{
       const names=q.labels||q.a
       status.textContent='เรียงหนัก → เบา: '+order.map(i=>names[i]).join(' > ')+' • '+(q.high?'หนัก':'เบา')+'ที่สุดคือ '+names[q.k]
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
 return {render,canAnimate,animate}
})()
