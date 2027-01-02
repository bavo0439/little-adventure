// Animated visual explanations for Direction questions (level 1 position grid, level 2-3 arrow rotation).
const DirectionArt=(()=>{
 const arrows=['⬆️','➡️','⬇️','⬅️']
 const dirs=['บน','ขวา','ล่าง','ซ้าย']
 function infer(q){
   if(!q||q.skill!==Skill.direction)return null
   if(q.dirMode==='grid'||(q.level===1&&typeof q.visual==='string'&&q.visual.includes('\n'))){
     const lines=String(q.visual||'').split('\n')
     const top=lines[0]||'',mid=Array.from(lines[1]||''),bot=lines[2]||''
     const target=Number.isInteger(q.dirTarget)?q.dirTarget:q.k
     return {mode:'grid',icons:[top,mid[2]||'',bot,mid[0]||''],center:mid[1]||'',target}
   }
   const startIdx=Number.isInteger(q.dirStart)?q.dirStart:arrows.indexOf(String(q.visual||'').trim())
   if(startIdx<0)return null
   let turn=q.dirTurn
   if(!Number.isInteger(turn)){
     const m=String(q.q||'').match(/(\d+)\s*ครั้ง/)
     const steps=m?Number(m[1]):1
     turn=(String(q.q||'').includes('ทวนเข็ม')?-1:1)*steps
   }
   return {mode:'rotate',start:startIdx,turn}
 }
 function canAnimate(q){
   return !!infer(q)
 }
 function arcPath(fromDeg,deltaDeg,r){
   if(Math.abs(deltaDeg)<1)return ''
   const clamp=Math.max(-359.5,Math.min(359.5,deltaDeg))
   const a1=(fromDeg-90)*Math.PI/180,a2=(fromDeg+clamp-90)*Math.PI/180
   const x1=Math.cos(a1)*r,y1=Math.sin(a1)*r,x2=Math.cos(a2)*r,y2=Math.sin(a2)*r
   const large=Math.abs(clamp)>180?1:0,sweep=clamp>0?1:0
   return '<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'A'+r+' '+r+' 0 '+large+' '+sweep+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'" fill="none" stroke="'+(clamp>0?'#14b8a6':'#f59e0b')+'" stroke-width="5" stroke-linecap="round" opacity=".75"/>'
 }
 function animate(parent,q,options){
   const info=infer(q)
   const cfg=QuestionConfig.direction
   const board=block(parent,'quizBoard topBoard directionReveal','')
   const stage=block(board,'revealStage directionStage','')
   const status=block(board,'foldLegend','')
   let renderFrame
   if(info.mode==='grid'){
     const pos=[[0,-46],[46,0],[0,46],[-46,0]]
     const [tx,ty]=pos[info.target]
     renderFrame=t=>{
       const e=t*t*(3-2*t)
       const ax=tx*0.62*e,ay=ty*0.62*e
       const cells=pos.map(([x,y],i)=>{
         const hit=i===info.target
         const ring=hit&&e>0.55?'<circle cx="'+x+'" cy="'+y+'" r="22" fill="#ccfbf1" stroke="#0f766e" stroke-width="3.2"/>':'<circle cx="'+x+'" cy="'+y+'" r="20" fill="#fffdf6" stroke="#dbc8a6" stroke-width="2"/>'
         return ring+'<text x="'+x+'" y="'+(y+9)+'" text-anchor="middle" font-size="24">'+info.icons[i]+'</text>'
       }).join('')
       const pointer='<line x1="0" y1="0" x2="'+ax.toFixed(1)+'" y2="'+ay.toFixed(1)+'" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>'
       stage.innerHTML='<svg viewBox="-76 -76 152 152" aria-hidden="true">'+cells+
         '<circle cx="0" cy="0" r="20" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>'+
         pointer+'<text x="0" y="9" text-anchor="middle" font-size="24">'+info.center+'</text></svg>'
       status.textContent=e>0.85?'ด้าน'+dirs[info.target]+'คือคำตอบนี้':'ชี้จากภาพตรงกลางไปด้าน'+dirs[info.target]+'...'
     }
   }else{
     const steps=Math.abs(info.turn),dirSign=Math.sign(info.turn)
     const startDeg=info.start*90
     const hold=cfg.stepHold
     const finalIdx=(info.start+info.turn%4+4)%4
     renderFrame=t=>{
       const scaled=t*steps
       const stepIndex=Math.min(steps-1,Math.floor(scaled))
       const local=scaled-stepIndex
       const moveFrac=1-hold
       const moveT=local>=moveFrac?1:local/moveFrac
       const eased=moveT*moveT*(3-2*moveT)
       const completedSteps=t>=1?steps:(stepIndex+eased)
       const curDeg=startDeg+dirSign*90*completedSteps
       const doneStep=Math.min(steps,Math.floor(completedSteps+0.02))
       const labels=dirs.map((name,i)=>{
         const a=i*90*Math.PI/180,x=Math.sin(a)*54,y=-Math.cos(a)*54
         const active=t>=0.98&&i===finalIdx
         return '<text x="'+x.toFixed(1)+'" y="'+(y+4.5).toFixed(1)+'" text-anchor="middle" font-size="'+(active?13:11)+'" font-weight="700" font-family="system-ui,sans-serif" fill="'+(active?'#0f766e':'#5c7382')+'">'+name+'</text>'
       }).join('')
       stage.innerHTML='<svg viewBox="-72 -72 144 144" aria-hidden="true">'+
         '<circle r="44" fill="#fff" stroke="#cbd5e1" stroke-width="3"/>'+
         arcPath(startDeg,dirSign*90*completedSteps,34)+labels+
         '<g transform="rotate('+curDeg.toFixed(1)+')">'+
         '<path d="M0 -28L13 -8H5V22H-5V-8H-13Z" fill="#0f766e" stroke="#134e4a" stroke-width="2" stroke-linejoin="round"/></g>'+
         '<circle r="4" fill="#fff" stroke="#134e4a" stroke-width="1.8"/></svg>'
       const modeLabel=dirSign>0?'ตามเข็มนาฬิกา':'ทวนเข็มนาฬิกา'
       status.textContent=t>=0.98
         ?'หมุน'+modeLabel+' '+steps+' ครั้ง → ชี้ไปทางด้าน'+dirs[finalIdx]
         :'หมุน'+modeLabel+' ครั้งที่ '+Math.min(steps,doneStep+1)+' / '+steps+'...'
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
 return {canAnimate,animate}
})()
