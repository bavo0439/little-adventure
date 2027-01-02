const ReflectionArt=(()=>{
 // All base subjects are upright and face right.
 const shapes=[
 '<path fill="currentColor" d="M10 49Q27 57 48 47C32 12 89 6 83 44Q94 82 51 84Q16 84 10 49Z"/><path fill="#fc8041" d="M79 35L96 41L79 47Z"/><circle cx="68" cy="32" r="3"/><path fill="#fff4ce" d="M29 56Q46 46 61 60Q51 79 29 56Z"/>',
 '<path fill="currentColor" d="M11 64H94L74 83H23Z"/><path d="M43 65V11"/><path fill="#fa715e" d="M44 11L68 18L44 24Z"/><path fill="currentColor" d="M49 27L82 56H49Z"/><path fill="#fff4cc" d="M36 28L15 56H36Z"/>',
 '<path fill="#617d99" d="M62 50L57 20H79L74 50Z"/><path fill="currentColor" d="M13 24H45V47H78Q87 47 87 56V71H13Z"/><path fill="white" d="M22 33H36V47H22Z"/><path fill="#ef765b" d="M9 17H49V25H9ZM85 62L96 75H85Z"/><g fill="#fff4dd"><circle cx="29" cy="73" r="13"/><circle cx="69" cy="74" r="10"/></g>',
 '<path fill="currentColor" d="M24 57Q28 26 59 26Q91 26 93 56Q94 82 60 82Q26 82 19 59Q4 56 5 37L20 44L29 33Q36 45 24 57Z"/><path d="M62 18Q61 7 54 9M68 18Q70 8 77 11" fill="none"/><circle cx="74" cy="48" r="3"/><path d="M83 65Q70 76 57 68" fill="none"/><path fill="#fff1bd" d="M53 58Q34 52 35 73Q48 73 53 58Z"/>',
 '<path fill="currentColor" d="M18 22H57V51Q91 49 91 77H18Z"/><path fill="#fc855d" d="M14 14H61V28H14ZM16 75H92V85H16Z"/><circle fill="#ffefac" cx="37" cy="43" r="8"/>',
 '<path d="M44 68V86H52M61 68V86H69" fill="none"/><path fill="currentColor" d="M27 44Q26 15 57 15Q85 15 84 46Q82 75 52 75Q29 75 21 56L6 35Z"/><path fill="#ff9053" d="M82 30L97 38L82 44Z"/><path fill="#fff5cc" d="M59 48Q37 35 21 58Q44 74 59 48Z"/><circle cx="68" cy="32" r="3"/>'
 ];
 const incomplete=shapes.map((svg,i)=>{
   const feature=['M29 56','M44 11','cx="69"','M53 58','cx="37"','M59 48'][i];
   return svg.replace(/<(path|circle) [^>]+\/>/g,part=>part.includes(feature)?'':part)
 });
 // The second SVG fragment is omitted only in the near-match choice.
 const extra=[
   ['<circle cx="50" cy="55" r="35" fill="currentColor"/><circle cx="50" cy="55" r="27" fill="white" stroke-width="2.5"/><path d="M50 28v5M50 77v5M23 55h5M72 55h5"/><path d="M33 72L44 49L67 38L56 61Z" fill="white"/><path d="M44 49L67 38L56 61Z" fill="#ff7954"/><circle cx="50" cy="55" r="3"/>',
    '<circle cx="50" cy="12" r="8" fill="none"/>'],
   ['<path d="M29 48L25 30Q25 22 35 22H48Q66 22 70 54H59Q56 32 45 32H36L40 48Z" fill="currentColor"/><path d="M21 69L27 42Q77 40 92 69Z" fill="currentColor"/><path d="M20 69H92V77H18Z" fill="white"/><circle cx="40" cy="55" r="4"/>',
    '<path d="M26 47C4 46 5 88 26 88H50M50 84V92" fill="none" stroke-width="5"/>'],
   ['<path d="M39 48H51V88H39Z" fill="#e8b77a"/><path d="M10 16H65L93 39L65 62H10Z" fill="currentColor"/><path d="M26 89H67"/>',
    '<path d="M36 50V36Q36 32 41 32H63M54 23L64 32L54 41" fill="none" stroke-width="6"/>'],
   ['<path d="M13 29H68V81Q41 94 13 81Z" fill="#dfac72"/><ellipse cx="40.5" cy="29" rx="27.5" ry="11" fill="#ffe5b7"/><ellipse cx="40" cy="29" rx="14" ry="5" fill="none" stroke-width="2"/><path d="M26 50V69M46 61V80" fill="none"/>',
    '<path d="M55 56Q73 53 69 31H80Q85 64 58 69Z" fill="white"/><path d="M49 35C53 3 91 5 94 35Q70 45 49 35Z" fill="currentColor"/><circle cx="68" cy="25" r="4" fill="white" stroke="none"/>'],
   ['<path d="M10 76Q55 69 65 47Q72 33 85 42Q99 56 77 77Q66 88 10 76Z" fill="#ffe2a4"/><path d="M73 39L70 25M83 40L90 28"/><circle cx="70" cy="24" r="3"/><circle cx="90" cy="27" r="3"/><circle cx="81" cy="51" r="2"/><circle cx="37" cy="51" r="28" fill="currentColor"/>',
    '<path d="M44 77C11 62 20 33 40 36C61 39 54 64 39 60Q29 56 37 48" fill="none"/>'],
   ['<path d="M47 10V69" fill="none"/><path d="M6 51C10 5 86 5 90 51Q76 38 63 51Q47 38 33 51Q19 38 6 51Z" fill="currentColor"/><path d="M33 51Q34 26 47 17Q61 26 63 51" fill="none"/>',
    '<path d="M47 69V76C47 95 72 95 72 76" stroke-width="5" fill="none"/>']
 ]
 for(const [body,detail] of extra){
   shapes.push(body+detail)
   incomplete.push(body)
 }
 const colors=['#ffc84e','#78c8f1','#76d2ae','#f5a1bd'];
 function tile(q,v){
   const {subject,color}=q.scene;
   const small=q.level>1;
   const flip='translate('+(v.pose&1?100:0)+' '+(v.pose&2?100:0)+') scale('+(v.pose&1?-1:1)+' '+(v.pose&2?-1:1)+')';
   const star=small?'<path transform="translate('+(v.star&1?13:87)+' '+(v.star&2?87:13)+')" fill="#ff8953" stroke-width="2.6" d="M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z"/>':'';
   return '<g stroke="#193c51" stroke-width="4" fill="#193c51" stroke-linecap="round" stroke-linejoin="round" color="'+colors[color]+'"><g transform="'+(small?'translate(13 13) scale(.74) ':'')+flip+'">'+(v.missing?incomplete:shapes)[subject]+'</g>'+star+'</g>'
 }
 function board(q,solved){
   const water=q.axis===2;
   const line=water?'<path d="M4 111Q16 104 28 111T52 111T76 111T100 111" stroke="#1985ab" stroke-width="4" fill="none"/>':'<rect x="109" width="6" height="100" rx="3" fill="#4087a6"/>';
   const missing='<rect x="2" y="2" width="96" height="96" rx="14" fill="#e5f7fb" stroke="#4487a1" stroke-dasharray="6 5" stroke-width="2.5"/><text x="50" y="68" text-anchor="middle" fill="#226581" font-size="52" font-weight="bold">?</text>';
   const real=tile(q,{pose:q.scene.face,star:q.scene.corner});
   const reflected=tile(q,{pose:q.scene.face^q.axis,star:q.scene.corner^q.axis});
   return '<svg aria-hidden="true" viewBox="'+(water?'-2 -2 104 228':'-2 -2 228 104')+'">'+(q.reverse&&!solved?missing:real)+line+'<g transform="translate('+(water?'0 124':'124 0')+')">'+(solved||q.reverse?reflected:missing)+'</g></svg>'
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard reflectionBoard '+(q.axis===2?'waterBoard':'mirrorBoard'),'');
   el.innerHTML=board(q,solved);
   if(!solved || !parent.querySelector('p')?.textContent.includes(q.why))block(el,'foldLegend',solved?q.why:q.reverse?(q.axis===2?'ภาพล่างคือเงาในน้ำ':'ภาพขวาคือภาพในกระจก'):q.axis===2?'ผิวน้ำอยู่ใต้ภาพ':'กระจกอยู่ทางขวา');
   return el
 }
 function choice(q,index){
   return '<svg aria-hidden="true" viewBox="0 0 100 100">'+tile(q,q.variants[index])+'</svg>'
 }
 function canAnimate(q){
   return !!(q?.scene&&(q.axis===1||q.axis===2)&&Array.isArray(q.variants)&&q.variants[q.k])
 }
 function describeDiff(q,wrongIndex){
   if(!Number.isInteger(wrongIndex)||wrongIndex===q.k||!q.variants[wrongIndex])return ''
   const w=q.variants[wrongIndex],c=q.variants[q.k]
   if(w.missing)return 'ข้อที่เลือกขาดรายละเอียดบางส่วนของภาพ'
   const notes=[]
   if((w.pose&1)!==(c.pose&1))notes.push('หันซ้าย/ขวาผิด')
   if((w.pose&2)!==(c.pose&2))notes.push('หัวตั้ง/กลับหัวผิด')
   if(q.level>1&&w.star!==c.star)notes.push('ตำแหน่งดาวผิด')
   return notes.length?'ข้อที่เลือก: '+notes.join(' · '):''
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.reflection
   const water=q.axis===2
   const el=block(parent,'quizBoard topBoard reflectionReveal '+(water?'waterBoard':'mirrorBoard'),'')
   const stage=block(el,'revealStage reflectionRevealStage','')
   const status=block(el,'foldLegend','')
   const realV={pose:q.scene.face,star:q.scene.corner}
   const reflV={pose:q.scene.face^q.axis,star:q.scene.corner^q.axis}
   const sourceV=q.reverse?reflV:realV
   const targetV=q.reverse?realV:reflV
   const srcX=0,srcY=0
   const dstX=water?0:124,dstY=water?124:0
   const srcDrawX=q.reverse?dstX:srcX,srcDrawY=q.reverse?dstY:srcY
   const dstDrawX=q.reverse?srcX:dstX,dstDrawY=q.reverse?srcY:dstY
   const line=water?'<path d="M4 111Q16 104 28 111T52 111T76 111T100 111" stroke="#1985ab" stroke-width="4" fill="none"/>':'<rect x="109" width="6" height="100" rx="3" fill="#4087a6"/>'
   const emptySlot='<rect x="2" y="2" width="96" height="96" rx="14" fill="#e5f7fb" stroke="#4487a1" stroke-dasharray="6 5" stroke-width="2.5"/><text x="50" y="68" text-anchor="middle" fill="#226581" font-size="52" font-weight="bold">?</text>'
   const span=Math.max(.01,cfg.flipEnd-cfg.flipStart)
   const diffText=describeDiff(q,options?.wrongIndex)
   const viewBox=water?'-4 -4 108 232':'-4 -4 232 108'
   const renderFrame=t=>{
     const p=Math.max(0,Math.min(1,(t-cfg.flipStart)/span))
     const e=p*p*(3-2*p)
     const srcBox='<g transform="translate('+srcDrawX+' '+srcDrawY+')">'+tile(q,sourceV)+'</g>'
     let moving='',dstBox='',axisGlow=''
     if(p<=0){
       dstBox='<g transform="translate('+dstDrawX+' '+dstDrawY+')">'+emptySlot+'</g>'
     }else if(p<1){
       const dir=q.reverse?-1:1
       const scaleAxis=1-2*e
       const shift=dir*124*e
       const shade=Math.round((1-Math.abs(scaleAxis))*22)/100
       axisGlow=water
         ?'<rect x="0" y="106" width="100" height="10" rx="5" fill="#5eead4" opacity=".45"/>'
         :'<rect x="107" y="0" width="10" height="100" rx="5" fill="#5eead4" opacity=".45"/>'
       const sx=water?1:scaleAxis
       const sy=water?scaleAxis:1
       const tx=water?0:(srcDrawX+50+shift)
       const ty=water?(srcDrawY+50+shift):0
       const inner=water
         ?'<g transform="translate(0 '+ty.toFixed(1)+') scale(1 '+sy.toFixed(3)+') translate(0 -50)">'+tile(q,sourceV)+
           (shade>0.02?'<rect width="100" height="100" rx="10" fill="#143e59" opacity="'+shade+'"/>':'')+'</g>'
         :'<g transform="translate('+tx.toFixed(1)+' 0) scale('+sx.toFixed(3)+' 1) translate(-50 0)">'+tile(q,sourceV)+
           (shade>0.02?'<rect width="100" height="100" rx="10" fill="#143e59" opacity="'+shade+'"/>':'')+'</g>'
       dstBox='<g transform="translate('+dstDrawX+' '+dstDrawY+')">'+emptySlot+'</g>'
       moving=inner
     }else{
       const starGuide=q.level>1
         ?'<line x1="'+(srcDrawX+(sourceV.star&1?13:87))+'" y1="'+(srcDrawY+(sourceV.star&2?87:13))+'" x2="'+(dstDrawX+(targetV.star&1?13:87))+'" y2="'+(dstDrawY+(targetV.star&2?87:13))+'" stroke="#f97316" stroke-width="2.2" stroke-dasharray="4 3"/>'
         :''
       const targetFrame='<rect x="1" y="1" width="98" height="98" rx="12" fill="none" stroke="#0f766e" stroke-width="3.2"/>'
       dstBox='<g transform="translate('+dstDrawX+' '+dstDrawY+')">'+targetFrame+tile(q,targetV)+'</g>'+starGuide
     }
     stage.innerHTML='<svg aria-hidden="true" viewBox="'+viewBox+'">'+dstBox+srcBox+axisGlow+line+moving+'</svg>'
     if(p<=0){
       status.textContent=water?'สังเกตผิวน้ำแนวนอนด้านล่าง เตรียมพลิกบน ↔ ล่าง':'สังเกตแนวกระจกแนวตั้ง เตรียมพลิกซ้าย ↔ ขวา'
     }else if(p<1){
       status.textContent=water?'กำลังพลิกข้ามผิวน้ำ: บน ↔ ล่าง (ซ้าย/ขวาคงเดิม)':'กำลังพลิกข้ามกระจก: ซ้าย ↔ ขวา (บน/ล่างคงเดิม)'
     }else{
       status.textContent=(q.why||'')+(diffText?' • '+diffText:'')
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
 return {render,choice,canAnimate,animate}
})();
