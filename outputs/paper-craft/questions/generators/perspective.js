// x increases to the right, y towards the front. Stacks are stored bottom first.
const PerspectiveQuiz=(()=>{
 const sides=['หน้า','ขวา','หลัง','ซ้าย','บน'];
 const names=['ดาว','หัวใจ','ปลา','แอปเปิล','ดอกไม้','พระจันทร์','ลูกบอล','สายฟ้า','เพชร'];
 const hints=['มองจากด้านหน้า เริ่มจากแถวล่างสุด','มองจากด้านขวา ด้านหน้าจะอยู่ทางซ้ายมือ','มองจากด้านหลัง ซ้ายกับขวาจะสลับกัน','มองจากด้านซ้าย ด้านหน้าจะอยู่ทางขวามือ','มองลงมาตรง ๆ ให้ด้านหน้าอยู่ข้างล่างของภาพ'];
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'มองวัตถุหลายด้าน',[],{perspective:true,level})
 }
 function deck(){return shuffle([0,1,2,3,4])}
 // The ones digit is the nearest object. A round silhouette can expose
 // the corners of a square behind it (or below it in the overhead view).
 function round(id,top){return id===7||top&&[2,5,9].includes(id)}
 function visible(ray,top){
   const first=ray[0]||0;
   if(!round(first,top))return first;
   return first+10*(ray.find(id=>!round(id,top))||0)
 }
 function project(cells,d,far=false){
   if(d===4)return cells.map(stack=>visible(stack.slice().reverse(),true));
   const view=[];
   for(let z=Math.max(...cells.map(s=>s.length))-1;z>=0;z--){
     for(let col=0;col<3;col++){
       const ray=[];
       for(let j=0;j<3;j++){
         const depth=far?2-j:j;
         const pos=[(2-depth)*3+col,(2-col)*3+2-depth,depth*3+2-col,col*3+depth][d];
         if(cells[pos][z])ray.push(cells[pos][z])
       }
       view.push(visible(ray,false))
     }
   }
   return view
 }
 function alternatives(cells,d){
   const correct=project(cells,d),wrong=[];
   // Do not differentiate pictures by tiny background corners alone.
   const key=v=>v.map(n=>n%10).join();
   const seen=new Set([key(correct)]);
   const add=v=>{
     if(wrong.length&&v.filter((n,i)=>n%10!==correct[i]%10).length<2)return;
     if(!seen.has(key(v))){wrong.push(v);seen.add(key(v))}
   };
   // Keep each stack intact and replace a single visible sticker.
   const visibleIds=correct.map(id=>id%10);
   for(const i of shuffle(correct.map((_,i)=>i))){
     const id=visibleIds[i];
     if(!id||id===7)continue;
     const family=[2,5,9].includes(id)?[2,5,9]:[1,3,4,6,8];
     const replacements=shuffle(family.filter(n=>!visibleIds.includes(n)));
     if(replacements.length){
       const v=correct.slice();
       v[i]+=replacements[0]-id;
       add(v)
     }
     if(wrong.length)break
   }
   if(!wrong.length){
     // A full family can occupy every visible cell. Change just one piece.
     const i=correct.findIndex(n=>n%10!==0&&n%10!==7);
     const v=correct.slice();v[i]=v[i]%10===1?3:1;add(v)
   }
   if(d===4){
     for(const order of [[2,1,0,5,4,3,8,7,6],[6,7,8,3,4,5,0,1,2],[8,7,6,5,4,3,2,1,0]])add(order.map(i=>correct[i]))
   }else{
     add(project(cells,d,true));
     for(const other of shuffle([0,1,2,3]))add(project(cells,other))
   }
   // Move whole columns, never leave an unsupported piece floating in midair.
   for(const order of [[2,1,0],[1,2,0],[2,0,1],[0,2,1],[1,0,2]]){
     add(correct.map((_,i)=>correct[i-i%3+order[i%3]]))
   }
   return shuffle([correct,...wrong.slice(0,3)])
 }
 function describe(v){
   const rows=[];
   for(let i=0;i<v.length;i+=3){
     const label=v.length===6?['แถวบน','แถวล่าง']:['แถวบน','แถวกลาง','แถวล่าง'];
     rows.push(label[i/3]+' '+v.slice(i,i+3).map(id=>names[id%10-1]||'ว่าง').join(' '))
   }
   return rows.join(' ... ')
 }
 function towers(points,level){
   const cells=Array.from({length:9},()=>[]);
   const high=level===1?2:level===2?pick([2,3]):3;
   const heights=points.length===3?[high,high===3?2:1,1]:[high,2,pick([1,2]),1];
   // Sort by distance from the isometric camera, randomizing equal-depth ties.
   const depth=p=>p%3+Math.floor(p/3);
   const order=shuffle(points).sort((a,b)=>depth(a)-depth(b));
   const ball=pick(order.filter((_,i)=>heights[i]===high));
   const boxes=shuffle([1,3,4,6,8]),tins=shuffle([2,5,9]);
   const rest=shuffle([...boxes.slice(1),...tins.slice(1)]);
   order.forEach((p,i)=>{
     for(let z=0;z<heights[i];z++){
       const id=p===ball&&z===high-1?7:p===ball&&z===high-2?tins[0]:
         i===order.length-1?boxes[0]:rest.pop();
       cells[p].push(id)
     }
   });
   return cells
 }
 const animals=['elephant','lion','panda','koala','cat','dog','pig','cow','fox','frog','turtle'];
 function draw(base,game,allowReverse=true){
   // Shuffle in pairs so even a short practice round sees both question types.
   if(!game.viewModes?.length)game.viewModes=shuffle([true,false]);
   const reverse=allowReverse&&game.viewModes.pop();
   const observers=[...shuffle(animals).slice(0,4),'owl'];

   if(!game.viewSides?.length)game.viewSides=deck();
   const d=game.viewSides.pop(),n=base.level===1?3:base.level===2?pick([3,4]):4;
   // Connected arrangements use at least two rows and two columns.
   const pts=shuffle([0,1,3,4]).slice(0,3);
   if(n===4)pts.push(pick([0,1,2,3,4,5,6,7].filter(i=>!pts.includes(i)&&pts.some(p=>Math.abs(i%3-p%3)+Math.abs(Math.floor(i/3)-Math.floor(p/3))===1))));
   const dx=pts.some(p=>p%3===2)?0:pick([0,1]);
   const dy=pts.some(p=>p>=6)?0:pick([0,1]);
   const cells=towers(pts.map(p=>p+dx+3*dy),base.level);
   return question(base,cells,observers,d,reverse)
 }
 function series(base,game,count,allowReverse=true){
   const first=draw(base,game,allowReverse);
   const rest=shuffle(deck().filter(d=>d!==first.d)).slice(0,count-1);
   return [first,...rest.map((d,i)=>question(base,first.cells,first.observers,d,allowReverse&&(i%2?first.reverse:!first.reverse)))]
 }
 function question(base,cells,observers,d,reverse){
   const name=i=>fauna[observers[i]][0];
   const target=project(cells,d);
   const why=name(d)+'มองจากด้าน'+sides[d]+' '+hints[d]+(d===4?' มองชิ้นบนสุดของแต่ละกองก่อน':' ดูทีละชั้น ชิ้นที่สูงกว่าจะโผล่พ้นกองด้านหน้า');
   const scene={...base,stacked:true,d,cells,observers,why};
   if(reverse){
     // A rear object peeking out at a corner is not enough to distinguish observers.
     const signature=v=>v.map(id=>id%10).join();
     const matches=[0,1,2,3,4].filter(i=>signature(project(cells,i))===signature(target));
     if(matches.length===1){
       // Observer choices must remain animals present on the board.
       const distance=i=>project(cells,i).filter((n,j)=>n%10!==target[j]%10).length;
       const similar=shuffle([0,1,2,3,4].filter(i=>i!==d)).sort((a,b)=>distance(a)-distance(b));
       const candidates=shuffle([d,...similar.slice(0,3)]);
       return {...scene,reverse:true,target,candidates,a:candidates.map(name),k:candidates.indexOf(d),
         q:'สัตว์ตัวใดมองเห็นภาพในกรอบสีฟ้า'}
     }
   }
   const views=alternatives(cells,d);
   return {...scene,reverse:false,views,a:views.map(describe),k:views.findIndex(v=>v.join()===target.join()),why,
     q:name(d)+'มองเห็นภาพใด'+(d===4?' เมื่อมองลงมาจากด้านบน ให้ขอบสีส้มอยู่ล่างภาพ':'')}
 }
 return {register,deck,draw,series,project,sides}
})();
