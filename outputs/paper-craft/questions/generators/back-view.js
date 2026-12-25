// Coordinates are screen-relative as seen in the prompt. The child stays still.
const BackViewQuiz=(()=>{
 const props=['เก้าอี้','กล่องของขวัญ','กระถางต้นไม้','หีบสมบัติ'];
 const poses=['ชูมือ','ถือธง','ถือไอศกรีม','ถือไม้ดาว'];
 const side=x=>x<0?'ซ้าย':'ขวา';
 function register(skill){
   for(let level=1;level<=3;level++){
     item(skill,'ถ้าเดินไปดูด้านหลัง โดยที่เด็กและของอยู่ที่เดิม จะเห็นภาพใด',[],{backView:true,level})
   }
 }
 function deck(){
   const actions=shuffle([0,1,2,3]);
   return shuffle([0,1,2,3]).map((prop,i)=>({
     prop,pose:actions[i],hand:pick([-1,1]),side:pick([-1,1]),near:pick([true,false]),
     shirt:pick([0,1,2,3]),hair:pick([0,1])
   }))
 }
 function reverse(s){
   return {hand:-s.hand,side:-s.side,near:!s.near}
 }
 function describe(s,v){
   return poses[s.pose]+'ทาง'+side(v.hand)+' '+props[s.prop]+'ทาง'+side(v.side)+' '+(v.near?'บังเด็ก':'ถูกเด็กบัง')
 }
 function draw(base,game,allowReverse=true){
   if(!game.backScenes?.length)game.backScenes=deck();
   if(!game.backViewModes?.length)game.backViewModes=shuffle([true,false]);
   const fromBack=allowReverse&&game.backViewModes.pop();
   const q=fromBack?'ภาพนี้มองจากด้านหลัง ถ้าเดินไปดูด้านหน้า โดยที่เด็กและของอยู่ที่เดิม จะเห็นภาพใด':base.q;
   const child=game.backScenes.pop(),answer=reverse(child);
   const masks=shuffle([0,pick([1,2,4]),...shuffle([3,5,6,7]).slice(0,2)]);
   const views=masks.map(m=>({
     hand:m&1?child.hand:answer.hand,
     side:m&2?child.side:answer.side,
     near:m&4?child.near:answer.near
   }));
   const why=(fromBack?'เมื่อเดินมาด้านหน้า':'เมื่อเดินไปด้านหลัง')+' ซ้ายกับขวาจะสลับกัน '+props[child.prop]+(child.near?'ที่เคยบังเด็ก จะถูกเด็กบังแทน':'ที่เคยถูกเด็กบัง จะบังเด็กแทน');
   return {...base,q,fromBack,child,views,a:views.map(v=>describe(child,v)),k:masks.indexOf(0),why}
 }
 return {register,draw,deck}
})();
