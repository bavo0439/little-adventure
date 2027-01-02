const BackViewArt=(()=>{
 const shirts=['#4fc4b0','#fa795d','#75adf7','#b594e5'];
 const skin='#ffcb96',ink='#27344b';
 function held(pose){
   return [
    '<path fill="'+skin+'" d="M37 46L33 37Q32 32 38 35V27Q41 23 43 28V33L46 25Q51 23 50 31L49 34Q56 28 55 35L50 45Q47 50 37 46Z"/>',
    '<path stroke-width="4" d="M44 49V7"/><path fill="#ef5658" d="M45 8L70 17L45 26Z"/>',
    '<path fill="#efaf4b" d="M34 24L44 45L54 24Z"/><path fill="#fb93ac" d="M33 27Q29 23 34 19C34 5 54 5 54 19Q60 25 54 27Z"/>',
    '<path stroke-width="4" d="M44 49V20"/><path fill="#ffd33d" d="M44 4L49 13L59 15L52 23L53 33L44 28L34 33L36 22L29 15L39 13Z"/>'
   ][pose]
 }
 function kid(s,v,back){
   const shirt=shirts[s.shirt],hair=s.hair?'#864933':'#443643';
   const face=back
     ?'<path fill="'+hair+'" d="M-26 43Q-28 13 0 13Q28 13 26 43Q24 65 0 65Q-24 65 -26 43Z"/>'
     :'<ellipse fill="'+skin+'" cy="41" rx="25" ry="24"/><path fill="'+hair+'" d="M-25 40Q-32 14 -4 12Q28 8 26 39Q15 36 9 26Q4 35 -9 36L-7 29Q-16 39 -25 40Z"/><g fill="'+ink+'" stroke="none"><ellipse cx="-10" cy="43" rx="2.6" ry="3.7"/><ellipse cx="10" cy="43" rx="2.6" ry="3.7"/><path stroke="#f58b78" stroke-width="4" d="M-18 49h5M13 49h5"/></g><path fill="none" d="M-5 52Q0 58 5 52"/>';
   return `<g data-part="child">
   <path fill="${skin}" d="M-16 99H-4V121H-16ZM4 99H16V121H4Z"/>
   <g fill="${ink}"><rect x="-21" y="117" width="18" height="10" rx="5"/><rect x="3" y="117" width="18" height="10" rx="5"/></g>
   <path fill="#486496" d="M-18 92H18V109H3L0 104L-3 109H-18Z"/>
   <g transform="scale(${v.hand} 1)" fill="${skin}">
    <path d="M-18 72L-32 91Q-36 99 -27 101L-13 85Z"/>
    <path d="M17 69L37 42L48 47L29 79Z"/>
    ${held(s.pose)}
    ${s.pose?'<circle cx="44" cy="44" r="7"/>':''}
    <path fill="${shirt}" d="M-13 63L-30 76L-21 87L-13 82M11 65L23 56L34 69L16 83"/>
   </g>
   <path fill="${shirt}" d="M-16 65Q0 57 16 65L20 96H-20Z"/>
   ${back?'':'<path fill="#fff5d0" d="M0 69L4 76L11 77L6 82L7 89L0 86L-7 89L-6 82L-11 77L-4 76Z"/>'}
   <g fill="${skin}"><circle cx="-24" cy="45" r="6"/><circle cx="24" cy="45" r="6"/></g>
   ${s.hair?'<g fill="'+hair+'"><circle cx="-21" cy="21" r="12"/><circle cx="21" cy="21" r="12"/></g>':''}
   ${face}</g>`
 }
 function prop(id,back){
   const chairLegs='<path fill="#ca7a44" d="M-20 -26H-13V0H-20ZM13 -26H20V0H13Z"/>';
   const seat='<rect fill="#ffc05b" x="-24" y="-31" width="48" height="9" rx="3"/>';
   const support='<path fill="#d68c4c" d="M-21 -51H-15V-25H-21ZM15 -51H21V-25H15Z"/><rect x="-24" y="-58" width="48" height="19" rx="4" fill="#ffbf60"/>';
   const wood=back?seat+support:support+seat;
   return [
    chairLegs+wood,
    '<path fill="#f57289" d="M-22 -38H22V0H-22Z"/><path fill="#ffdb5d" d="M0 -41C-23 -65 -29 -36 0 -39C29 -36 23 -65 0 -41Z"/><rect x="-25" y="-42" width="50" height="11" rx="2" fill="#fa8999"/><path fill="#ffda5a" d="M-5 -42H5V0H-5Z"/>',
    '<path fill="#50ba75" d="M0 -26Q-30 -26 -23 -50Q-5 -50 0 -35Q6 -55 23 -52Q27 -29 0 -26Z"/><path fill="#80ce65" d="M0 -28Q-17 -46 0 -63Q17 -46 0 -28Z"/><path fill="#e68c54" d="M-21 -28H21L15 0H-15Z"/><rect x="-24" y="-32" width="48" height="9" rx="3" fill="#ffc377"/>',
    '<path fill="#cb7842" d="M-24 0V-29Q-24 -43 -10 -43H10Q24 -43 24 -29V0Z"/><path stroke="#ffce5b" stroke-width="6" d="M-16 -39V-3M16 -39V-3"/><path d="M-24 -23H24"/>'+(back?'<path stroke-width="5" d="M-17 -23h6M11 -23h6"/>':'<rect x="-7" y="-28" width="14" height="14" rx="3" fill="#ffdc5b"/><circle cy="-21" r="1.5"/>')
   ][id]
 }
 function picture(s,v,back){
   const child=kid(s,v,back);
   const object='<g data-part="prop" transform="translate('+v.side*29+' '+(v.near?132:120)+')">'+prop(s.prop,back)+'</g>';
   return '<svg aria-hidden="true" viewBox="0 0 150 140"><ellipse cx="75" cy="126" rx="57" ry="10" fill="#26334c" opacity=".08"/><g transform="translate(75 0)" stroke="'+ink+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">'+(v.near?child+object:object+child)+'</g></svg>'
 }
 function render(parent,q,solved=false){
   const board=block(parent,'quizBoard backBoard','');
   const frame=(v,back,label)=>{
     const fig=block(board,'backFrame','');
     fig.innerHTML=picture(q.child,v,back);
     block(fig,'foldLegend',label)
   };
   frame(q.child,!!q.fromBack,q.fromBack?'ด้านหลัง':'ด้านหน้า');
   if(solved)frame(q.views[q.k],!q.fromBack,q.fromBack?'ด้านหน้า':'ด้านหลัง');
   return board
 }
 return {render,choice:(q,i)=>picture(q.child,q.views[i],!q.fromBack),canAnimate,animate}
 function canAnimate(q){
   return !!(q?.backView&&q.child&&Array.isArray(q.views)&&q.views[q.k])
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.backView
   const el=block(parent,'quizBoard topBoard backViewReveal','')
   const stage=block(el,'revealStage backViewRevealStage','')
   const status=block(el,'foldLegend','')
   const srcSvg=picture(q.child,q.child,!!q.fromBack)
   const dstSvg=picture(q.child,q.views[q.k],!q.fromBack)
   const srcLabel=q.fromBack?'ด้านหลัง':'ด้านหน้า'
   const dstLabel=q.fromBack?'ด้านหน้า':'ด้านหลัง'
   const span=Math.max(.01,cfg.turnEnd-cfg.turnStart)
   const renderFrame=t=>{
     const p=Math.max(0,Math.min(1,(t-cfg.turnStart)/span))
     const e=p*p*(3-2*p)
     const flip=1-2*e
     const shift=12*Math.sin(p*Math.PI)
     let rightHtml
     if(p<=0){
       rightHtml='<div class="bvSlot">?</div>'
     }else if(p<1){
       const showNew=p>=0.5
       const sx=Math.max(0.08,Math.abs(flip)).toFixed(3)
       rightHtml='<div class="bvCard isTurning" style="transform:translateY('+(-shift).toFixed(1)+'px) scaleX('+sx+')">'+(showNew?dstSvg:srcSvg)+'</div>'
     }else{
       rightHtml='<div class="bvCard isDone">'+dstSvg+'<small>'+dstLabel+'</small></div>'
     }
     const badges=p>0?'<div class="bvBadges"><span>ซ้าย ↔ ขวา</span><span>'+(q.child.near?'บังเด็ก → ถูกบัง':'ถูกบัง → บังเด็ก')+'</span></div>':''
     stage.innerHTML='<div class="bvPair"><div class="bvCard">'+srcSvg+'<small>'+srcLabel+'</small></div><span class="bvArrow" aria-hidden="true">⇄</span>'+rightHtml+'</div>'+badges
     if(p<=0){
       status.textContent='เดินอ้อมจาก'+srcLabel+'ไป'+dstLabel+' (เด็กและของอยู่ที่เดิม)'
     }else if(p<1){
       status.textContent='กำลังสลับซ้าย↔ขวา และสลับการบังหน้า↔หลัง...'
     }else{
       status.textContent=q.why||('เมื่อมองจาก'+dstLabel+' ซ้าย↔ขวาและหน้า↔หลังจะสลับกัน')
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
})();
