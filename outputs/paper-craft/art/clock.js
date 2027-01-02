const ClockArt=(()=>{
 const ticks=Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M0 -40V-33" stroke-width="4"/>').join('')
 const nums=Array.from({length:12},(_,i)=>{
   const n=i||12,a=i*30*Math.PI/180,x=Math.round(Math.sin(a)*30*10)/10,y=Math.round(-Math.cos(a)*30*10)/10
   return '<text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" fill="#23475b" stroke="none">'+n+'</text>'
 }).join('')
 function choice(q,i){
   return '<svg viewBox="-52 -52 104 104" aria-hidden="true" stroke="#343638" fill="none">'+
     '<circle r="46" stroke-width="6" fill="#fff"/>'+ticks+
     '<g stroke-linecap="round"><path d="M0 0V-28" stroke-width="4"/>'+
     '<path d="M0 0V-18" transform="rotate('+q.views[i]*30+')" stroke-width="6"/></g>'+
     '<circle r="4" fill="#343638"/></svg>'
 }
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=choice(q,q.k)
   return el
 }
 function canAnimate(q){
   return !!(q?.clock&&Number.isFinite(q.start))
 }
 function sector(fromDeg,deltaDeg,r){
   if(Math.abs(deltaDeg)<0.5)return ''
   const clamp=Math.max(-359.5,Math.min(359.5,deltaDeg))
   const a1=(fromDeg-90)*Math.PI/180,a2=(fromDeg+clamp-90)*Math.PI/180
   const x1=Math.cos(a1)*r,y1=Math.sin(a1)*r,x2=Math.cos(a2)*r,y2=Math.sin(a2)*r
   const large=Math.abs(clamp)>180?1:0,sweep=clamp>0?1:0
   return '<path d="M0 0L'+x1.toFixed(1)+' '+y1.toFixed(1)+'A'+r+' '+r+' 0 '+large+' '+sweep+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'Z" fill="'+(clamp>0?'#14b8a6':'#f59e0b')+'" opacity=".26" stroke="none"/>'
 }
 function describeHour(h){return h===12?'เที่ยงตรง':h+' นาฬิกา'}
 function plan(q){
   if(q.end!==undefined){
     const dep=q.start+(q.hourChanges||[]).reduce((s,n)=>s+n,0)
     return {from:dep,delta:q.end-dep,ref:null,label:(cur,done)=>done?'จาก '+describeHour(dep)+' ถึง '+describeHour(q.end)+' = '+(q.end-dep)+' ชั่วโมง':'นับชั่วโมง: '+Math.round(cur-dep)+' / '+(q.end-dep)+' ชม.'}
   }
   if(q.rule){
     const chosen=q.hours[q.k]
     if(q.journey){
       const arr=chosen+q.journey
       return {from:chosen,delta:q.journey,ref:q.start,label:(cur,done)=>done?'ออก '+describeHour(chosen)+' + '+q.journey+' ชม. ถึง '+describeHour(arr)+' (ทัน '+describeHour(q.start)+')':'ออก '+describeHour(chosen)+' เดินทาง +'+Math.round(cur-chosen)+' ชม.'}
     }
     return {from:q.start,delta:chosen-q.start,ref:q.start,label:(cur,done)=>done?describeHour(chosen)+(chosen<q.start?' ก่อน ':' หลัง ')+describeHour(q.start):'เทียบกับ '+describeHour(q.start)+' → '+describeHour(Math.round(cur))}
   }
   const changes=q.hourChanges||[]
   if(!changes.length){
     const target=q.hours[q.k],face=target%12||12
     return {from:12,delta:face,ref:null,label:(_,done)=>done?'เข็มสั้นชี้เลข '+face+' เข็มยาวชี้เลข 12 ('+describeHour(target)+')':'หมุนเข็มสั้นไปที่เลข '+face+'...'}
   }
   const totalDelta=changes.reduce((s,n)=>s+n,0)
   const target=q.start+totalDelta
   return {from:q.start,delta:totalDelta,ref:q.deadline?q.start:null,label:(cur,done)=>{
     const stepText=(totalDelta>0?'+':'−')+Math.abs(totalDelta)+' ชม.'
     return done?describeHour(q.start)+' '+stepText+' = '+describeHour(target)+' (เข็มสั้นชี้เลข '+(target%12||12)+')':'เริ่ม '+describeHour(q.start)+' → '+describeHour(Math.round(cur))
   }}
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.clock
   const board=block(parent,'quizBoard topBoard clockReveal','')
   const stage=block(board,'revealStage clockStage','')
   const status=block(board,'foldLegend','')
   const p=plan(q)
   const startDeg=(p.from%12)*30
   const renderFrame=t=>{
     const e=t*t*(3-2*t)
     const curDelta=p.delta*e
     const curHour=p.from+curDelta
     const curDeg=startDeg+curDelta*30
     const refHand=p.ref!==null?'<path d="M0 0V-24" transform="rotate('+((p.ref%12)*30)+')" stroke="#e11d48" stroke-width="2.6" stroke-dasharray="3 3" stroke-linecap="round"/>':''
     const ghostStart='<path d="M0 0V-18" transform="rotate('+startDeg+')" stroke="#94a3b8" stroke-width="4" stroke-dasharray="3 3" stroke-linecap="round"/>'
     stage.innerHTML='<svg viewBox="-56 -56 112 112" aria-hidden="true" stroke="#343638" fill="none">'+
       '<circle r="48" stroke-width="5" fill="#fff"/>'+
       sector(startDeg,curDelta*30,42)+ticks+nums+refHand+ghostStart+
       '<g stroke-linecap="round"><path d="M0 0V-29" stroke-width="3.6" stroke="#23475b"/>'+
       '<path d="M0 0V-19" transform="rotate('+curDeg.toFixed(1)+')" stroke-width="6" stroke="#0f766e"/></g>'+
       '<circle r="4" fill="#23475b" stroke="none"/></svg>'
     status.textContent=p.label(curHour,t>=0.98)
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
 return {choice,render,canAnimate,animate}
})()
