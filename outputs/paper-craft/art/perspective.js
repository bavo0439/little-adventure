const PerspectiveArt=(()=>{
 const colors=['','#ffcd51','#fa8588','#65c6ee','#95da8a','#c3a3f5','#76d9c8','#ff8751','#a29bfe','#f7acd1'];
 const icons=['',
 '<path d="M0 -16L5 -6L16 -4L8 4L10 15L0 10L-10 15L-8 4L-16 -4L-5 -6Z"/>',
 '<path d="M0 14C-34 -7 -10 -22 0 -9C10 -22 34 -7 0 14Z"/>',
 '<path d="M-8 0Q4 -21 17 0Q4 21 -8 0L-17 9V-9Z"/><circle cx="8" cy="-2" r="2" fill="#193954"/>',
 '<path d="M0 -6C-23 -15 -14 21 0 13C14 21 23 -15 0 -6ZM0 -7Q0 -18 12 -16Q10 -7 0 -7Z"/>',
 '<path d="M0 -9C8 -25 18 -8 10 -3C25 5 10 18 5 10Q0 24 -5 10C-10 18 -25 5 -10 -3C-18 -8 -8 -25 0 -9Z"/><circle r="4" fill="#ffce4b"/>',
 '<path d="M7 -15A16 16 0 1 0 15 6Q-7 10 7 -15Z"/>','',
 '<path d="M2 -17L-13 3H-2L-5 17L14 -5H3L8 -17Z"/>',
 '<path d="M0 -16L14 0L0 16L-14 0Z"/>'];
 // Tins and boxes share the same footprint width and height in side view.
 function tin(id){return id===2||id===5||id===9}
 function cylinder(id,x,y){
   return '<g transform="translate('+x+' '+y+')" stroke="#203d55" stroke-width="2" fill="'+colors[id]+'">'+
    '<path d="M-32 -8V27A32 19 0 0 0 32 27V-8Z"/>'+
    '<path d="M-32 21A32 19 0 0 0 32 21" fill="none"/>'+
    '<ellipse cy="-8" rx="32" ry="19"/>'+
    '<g fill="#fffdf1" transform="translate(0 -8) scale(1.15 .78)">'+icons[id]+'</g>'+
    '<g fill="#fffdf1" transform="translate(0 26) scale(.72)">'+icons[id]+'</g></g>'
 }
 function ball(x,y,scale){
   return '<g transform="translate('+x+' '+y+') scale('+scale+')" stroke="#203d55" stroke-width="2" fill="#ff8746"><circle r="23"/><path fill="#e56036" stroke="none" d="M-18 12Q11 23 20 -8A21.5 21.5 0 0 1 -18 12"/><path d="M-14 -8Q-10 -15 -4 -15" stroke="white" stroke-linecap="round" stroke-width="5" fill="none"/></g>'
 }
 function tile(id,t='',top=false){
   if(id>9)return tile(Math.floor(id/10),t,top)+tile(id%10,t,top);
   if(id===7)return '<g transform="'+t+'">'+ball(24,24,1)+'</g>';
   if(tin(id)){
     const body=top?'<circle cx="24" cy="24" r="23"/>':'<rect x="1" y="1" width="46" height="46" rx="2"/><path d="M1 6H47M1 42H47"/>';
     return '<g transform="'+t+'" stroke="#203d55" stroke-width="2" fill="'+colors[id]+'">'+body+'<g transform="translate(24 24)" fill="#fffdf1">'+icons[id]+'</g></g>'
   }
   return '<g transform="'+t+'" stroke="#203d55" stroke-width="2.1" stroke-linejoin="round"><rect width="48" height="48" rx="3" fill="'+colors[id]+'"/><g transform="translate(24 24)" fill="#fffdf1">'+icons[id]+'</g></g>'
 }
 function observer(id,x,y,focus){
   const bg=focus?'#b2eee0':'#fffdfa';
   return '<g transform="translate('+x+' '+y+')"><circle r="36" fill="'+bg+'" stroke="'+(focus?'#107265':'#dbbf80')+'" stroke-width="3"/><g transform="translate(-33 -33) scale(.55)">'+Illustrations.animal(id)+'</g></g>'
 }
 function board(q,solved=false){
   let floor='',blocks='';
   for(const j of [0,1,3,2,4,6,5,7,8]){
     const x=j%3,y=Math.floor(j/3),u=180+46*(x-y),base=40+27*(x+y);
     const top='matrix(.95833 .5625 -.95833 .5625 '+u+' '+base+')';
     floor+='<rect transform="'+top+'" width="48" height="48" fill="#fffef5" stroke="#cdaf72" stroke-width="2"/>';
     const stack=q.stacked?q.cells[j]:[q.cells[j]];
     for(let z=0;z<stack.length;z++){
     const id=stack[z],v=base-35*z;
     if(!id)continue;
     if(id===7){blocks+=ball(u,v+8,1.23);continue}
     if(tin(id)){blocks+=cylinder(id,u,v);continue}
     blocks+=tile(id,'matrix(.95833 .5625 -.95833 .5625 '+u+' '+(v-35)+')')+
       tile(id,'matrix(.95833 .5625 0 .72917 '+(u-46)+' '+(v-8)+')')+
       tile(id,'matrix(.95833 -.5625 0 .72917 '+u+' '+(v+19)+')')+
       '<path fill="#143451" opacity=".13" d="M'+u+' '+(v+19)+'l46 -27v35l-46 27Z"/>'
     }
   }
   if(q.observers){
     const peak=Math.min(0,...q.cells.map((stack,j)=>34+27*(j%3+Math.floor(j/3))-35*stack.length));
     const y=peak-48;
     const animals=[[40,185],[320,185],[354,0],[6,0],[180,y]]
       .map(([x,v],i)=>observer(q.observers[i],x,v,(!q.reverse||solved)&&q.d===i)).join('');
     const arrow='<path transform="translate(180 '+(y+40)+')" d="M-7 0H7L0 9Z" fill="#137770"/>';
     const edge='<path d="M42 125L180 206" stroke="#fa8228" stroke-width="6" stroke-linecap="round"/>';
     return '<svg viewBox="-33 '+(y-40)+' 426 '+(265-y)+'" aria-hidden="true">'+floor+blocks+edge+animals+arrow+'</svg>'
   }
   const labels=[[66,177],[294,177],[317,5],[43,5]].map(([x,y],i)=>{
     const active=i===q.d;
     return '<g transform="translate('+x+' '+y+')"><rect x="-34" y="-16" width="68" height="32" rx="14" fill="'+(active?'#106e66':'#f4e3bb')+'"/><text y="7" text-anchor="middle" font-size="21" font-weight="bold" fill="'+(active?'white':'#533d24')+'">'+PerspectiveQuiz.sides[i]+'</text></g>'
   }).join('');
   const topY=q.stacked?Math.min(-15,...q.cells.map((stack,j)=>34+27*(j%3+Math.floor(j/3))-35*stack.length)):-15;
   return '<svg viewBox="0 '+topY+' 360 '+(210-topY)+'" aria-hidden="true">'+floor+blocks+labels+'</svg>'
 }
 function picture(v,top){
   return '<svg viewBox="-3 -3 156 '+(v.length/3*50+6)+'" aria-hidden="true">'+v.map((id,j)=>{
     const t='translate('+50*(j%3)+' '+50*Math.floor(j/3)+')';
     return id?tile(id,t,top):'<rect transform="'+t+'" width="48" height="48" rx="3" stroke="#bbcfca" stroke-width="2" stroke-dasharray="5 4" fill="#f0f6f5"/>'
   }).join('')+'</svg>'
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard perspectiveBoard','');
   const frame=block(el,'viewScene','');
   frame.innerHTML=board(q,solved);
   if(q.observers)el.classList.add('animalView');
   if(q.reverse){
     const sample=block(el,'viewKey viewSample','');
     sample.innerHTML=picture(q.target,q.d===4);
   }
   if(q.stacked&&!solved){
     const count=Math.max(...q.cells.map(stack=>stack.length));
     let layer=0;
     const controls=block(el,'layerTools','');
     const status=block(controls,'foldLegend','ทุกชั้น');
     status.setAttribute('aria-live','polite');
     const cycle=button(controls,'▱ ดูทีละชั้น',()=>{
       layer=(layer+1)%(count+1);
       frame.innerHTML=board(layer?{...q,cells:q.cells.map(stack=>stack.slice(layer-1,layer))}:q);
       status.textContent=layer?'ชั้นที่ '+layer+' จาก '+count:'ทุกชั้น';
       cycle.textContent=layer===0?'▱ ดูทีละชั้น':layer===count?'▱ ดูทุกชั้น':'▱ ชั้นถัดไป'
     })
   }
   if(solved&&!q.reverse){
     const key=block(el,'viewKey','');
     key.innerHTML=picture(q.views[q.k],q.d===4);
   }
   const hint=q.reverse?'นกฮูกมองลงมา ขอบสีส้มอยู่ล่างภาพ':q.d===4?'ขอบสีส้มอยู่ล่างภาพ':'ช่องประคือช่องว่าง';
   block(el,'foldLegend',solved?q.why:q.observers?hint:q.d===4?'ด้านบน • ให้ด้านหน้าอยู่ล่างภาพ':'มองจากด้าน'+PerspectiveQuiz.sides[q.d]+' • ช่องประคือช่องว่าง');
   return el
 }
 function choice(q,i){
   if(!q.reverse)return picture(q.views[i],q.d===4);
   const id=q.observers[q.candidates[i]];
   return '<svg viewBox="0 0 120 120" aria-hidden="true">'+Illustrations.animal(id)+'</svg>'
 }
 return {render,choice}
})();
