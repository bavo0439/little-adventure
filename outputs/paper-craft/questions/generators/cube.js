// Signed axes +X, +Y, +Z are 1, 2, 3. Each flat face has a normal,
// a right edge direction and an up direction for its printed picture.
const CubeQuiz=(()=>{
 const symbols=Array.from('🐟🐙🐢🐬🦀🐳🐚🍎🍌🍇🍓🍊🌙⭐🌞🌈🐘🐇🐅🐈🐥💎');
 const names='ปลา หมึก เต่า โลมา ปู วาฬ หอย แอปเปิล กล้วย องุ่น สตรอว์เบอร์รี ส้ม พระจันทร์ ดาว พระอาทิตย์ รุ้ง ช้าง กระต่าย เสือ แมว ลูกไก่ เพชร'.split(' ');
 const title='กล่องและด้านที่ถูกต้อง';
 function register(skill){
   for(let level=1;level<=3;level++)
     item(skill,'เมื่อพับกระดาษให้รูปอยู่ด้านนอก จะได้กล่องใบใด',[],{level,cube:true})
 }
 function fold(above,below){
   const faces=[];
   let n=3,r=1;
   for(let x=0;x<4;x++){
     faces.push({x,y:1,n,r,u:2});
     [n,r]=[r,-n]
   }
   const a=faces[above],b=faces[below];
   faces.push({x:above,y:0,n:2,r:a.r,u:-a.n},{x:below,y:2,n:-2,r:b.r,u:b.n});
   return faces
 }
 function cross(a,b){
   const x=Math.abs(a),y=Math.abs(b);
   return Math.sign(a*b)*((x%3+1===y)?1:-1)*(6-x-y)
 }
 // Each rotation exposes the top, screen-left and screen-right faces.
 function rotations(faces){
   const views=[];
   for(const top of faces)for(const left of faces){
     if(Math.abs(top.n)===Math.abs(left.n))continue;
     const right=faces.find(f=>f.n===cross(top.n,left.n));
     const axes=[[right.n,left.n],[right.n,-top.n],[-left.n,-top.n]];
     const order=[top,left,right];
     const turns=order.map((f,i)=>{
       const [x,y]=axes[i];
       return [x,y,-x,-y].indexOf(f.r)
     });
     views.push({ids:order.map(f=>faces.indexOf(f)),turns})
   }
   return views
 }
 function series(base,game,count){
   const above=pick(base.level===1?[1,2]:[0,1,2,3]);
   const below=base.level===1?above:pick([0,1,2,3].filter(x=>x!==above));
   const faces=fold(above,below),valid=rotations(faces);
   const correct=base.level===1?valid.find(v=>v.ids[0]===4&&v.ids[1]===above):
     pick(valid.filter(v=>base.level===3||v.ids[0]===4));
   const fresh=symbols.map((_,i)=>i).filter(i=>!game.lastCube?.includes(i));
   const stickers=shuffle(fresh).slice(0,6);
   game.lastCube=stickers;
   const tops=shuffle(faces.map((_,i)=>i).filter(i=>i!==correct.ids[0]));
   return [correct,...tops.slice(0,count-1).map(i=>pick(valid.filter(v=>v.ids[0]===i)))].map(view=>{
     const entry=question(base,above,below,faces,valid,view,stickers);
     if(count>1)entry.q='เมื่อพับเป็นกล่องให้รูป'+names[stickers[view.ids[0]]]+'อยู่ด้านบน กล่องใบใดถูกต้อง';
     return entry
   })
 }
 function draw(base,game){return series(base,game,1)[0]}
 function question(base,above,below,faces,valid,correct,stickers){
   const [t,l,r]=correct.ids;
   const opposite=i=>faces.findIndex(f=>f.n===-faces[i].n);
   // Change the stickers, retaining the same camera. Never accept another
   // physically valid arrangement, even if a symbol looks rotationally symmetric.
   const candidates=[[t,l,opposite(l)],[t,opposite(r),r],[t,opposite(t),r],[t,l,opposite(t)]];
   const near=pick([...candidates,[opposite(l),l,r],[opposite(r),l,r]]);
   // Keep an opposite pair in every distractor, varying at least two slots in the rest.
   const far=shuffle([[l,t,opposite(l)],[r,opposite(r),t],[t,r,opposite(r)],[t,opposite(l),l]]);
   const wrong=[near,...far.slice(0,2)];
   const views=shuffle([correct.ids,...wrong]);
   if(views.filter(ids=>valid.some(v=>v.ids.join()===ids.join())).length!==1)throw Error('Ambiguous cube');
   const label=i=>names[stickers[i]];
   const a=views.map(([up,left,right])=>'บน '+label(up)+' ซ้าย '+label(left)+' ขวา '+label(right));
   const why='ด้านตรงข้ามกันจะไม่ติดกัน ได้แก่ '+[0,1,4].map(i=>label(i)+' กับ '+label(opposite(i))).join(' · ')+
     ' เมื่อวาง'+label(t)+'ไว้ด้านบน และ'+label(l)+'ไว้ด้านซ้าย ด้านขวาต้องเป็น'+label(r);
   return {...base,above,below,stickers:stickers.map(i=>symbols[i]),views,turns:correct.turns,a,k:views.indexOf(correct.ids),why}
 }
 // A net maps each square to its original sticker index. A wrong net puts
 // two of the three visible pictures on opposite faces, regardless of rotation.
 function reverse(q){
   const faces=fold(q.above,q.below),target=q.views[q.k];
   const original=faces.map((_,i)=>i);
   const nets=target.map((id,i)=>{
     const opposite=faces.findIndex(f=>f.n===-faces[target[(i+1)%3]].n);
     const net=original.slice();
     [net[id],net[opposite]]=[net[opposite],net[id]];
     return net
   });
   nets.splice(q.k,0,original);
   const label=id=>names[symbols.indexOf(q.stickers[id])];
   const a=nets.map(net=>'แถวกลาง '+net.slice(0,4).map(label).join(' ')+' ด้านบน '+label(net[4])+' ด้านล่าง '+label(net[5]));
   const hint=q.q.includes('อยู่ด้านบน')?'ที่มีรูป'+label(target[0])+'อยู่ด้านบน':'';
   return {...q,reverse:true,nets,a,q:'แผ่นคลี่ข้อใดพับแล้วได้กล่อง'+hint+'ตามภาพ',
     why:'รูป'+target.map(label).join(' และ ')+' ต้องอยู่ติดกันทั้งสามด้าน ตัวเลือกอื่นมีสองรูปอยู่ตรงข้ามกัน'}
 }
 return {register,draw,series,fold,rotations,title,reverse}
})();
