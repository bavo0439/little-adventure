const CubeArt=(()=>{
 const ink='#21445b';
 const faceColors=['#fff2bc','#e0f6e9','#dceeff'];
 function sticker(key,turn=0){
   return '<g transform="rotate('+turn*90+' 50 50) translate(6 6) scale(.88)" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+QuizIcons.shape(key)+'</g>'
 }
 function net(q,solved=false,layout=null){
   const faces=CubeQuiz.fold(q.above,q.below);
   const squares=faces.map(({x,y},i)=>{
     const pos=solved?q.views[q.k].indexOf(i):-1;
     return '<g transform="translate('+x*100+' '+y*100+')"><rect width="100" height="100" stroke="'+ink+'" stroke-width="4" fill="'+(faceColors[pos]||'white')+'"/>'+sticker(q.stickers[layout?layout[i]:i])+'</g>'
   }).join('');
   return '<svg viewBox="-5 -5 410 310" aria-label="แผ่นคลี่กล่อง" role="img">'+squares+'</svg>'
 }
 function cube(q,i){
   const planes=['.92 .46 -.92 .46 100 5','.92 .46 0 1 8 51','.92 -.46 0 1 100 97'];
   return '<svg viewBox="0 0 200 203" aria-hidden="true">'+q.views[i].map((id,slot)=>
     '<g transform="matrix('+planes[slot]+')"><rect width="100" height="100" fill="'+faceColors[slot]+'" stroke="'+ink+'" stroke-width="3.6" stroke-linejoin="round"/>'+sticker(q.stickers[id],q.turns[slot])+'</g>'
   ).join('')+'</svg>'
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard cubeBoard','');
   el.innerHTML=q.reverse&&!solved?cube(q,q.k):net(q,solved);
   if(solved){
     el.classList.add('solvedCube');
     el.insertAdjacentHTML('beforeend',cube(q,q.k))
   }
   return el
 }
 function choice(q,i){return q.reverse?net(q,false,q.nets[i]):cube(q,i)}
 return {render,choice,net}
})();
