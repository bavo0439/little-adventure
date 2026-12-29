const DragonMaze=(()=>{
 const config=DragonMazeConfig;
 const n=config.size,center=Math.floor(n/2);
 const x=i=>i%n,y=i=>Math.floor(i/n),point=i=>[100*x(i)+50,100*y(i)+50];
 const distance=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));
 const cells=Array.from({length:n*n},(_,i)=>i);
 const neighbors=cells.map(i=>[i-n,i+n,i-1,i+1].filter(j=>j>=0&&j<n*n&&distance(i,j)===1));

 const within=i=>i>=config.chestMargin&&i<n-config.chestMargin;
 const positions=cells.filter(i=>((y(i)===0||y(i)===n-1)&&within(x(i)))||
                                  ((x(i)===0||x(i)===n-1)&&within(y(i))));
 function generate(previousExit,previousStart){
  const exit=pick(positions.filter(i=>i!==previousExit));
  const side=y(exit)===0?'top':y(exit)===n-1?'bottom':x(exit)===0?'left':'right';
  const stride=side==='top'||side==='bottom'?1:n;

  for(let attempt=0;attempt<config.attempts;attempt++){

   const keyCell=(center+pick([-1,0,1]))*n+center+pick([-1,0,1]);


   const trap=exit+pick([-stride,stride]);
   const used=new Set([keyCell,exit,trap]);

   // จองทางแบบไม่ทับกัน คืนช่องที่ลองแล้วไปต่อไม่ได้ จำกัดการค้นหาต่อทาง
   function carve(from,to,steps,minTurns=0){
    const path=[from];
    let budget=cells.length;
    function walk(i,left,turns,dir){
     if(--budget<0)return false;
     if(!left)return turns>=minTurns;
     for(const j of shuffle(neighbors[i])){
      if(to!==null&&distance(j,to)>left-1)continue;
      if(used.has(j)&&!(left===1&&j===to))continue;
      const fresh=!used.has(j);
      used.add(j);
      path.push(j);
      if(walk(j,left-1,turns+Number(dir!==0&&dir!==j-i),j-i))return true;
      path.pop();
      if(fresh)used.delete(j);
     }
     return false;
    }
    return walk(from,steps,0,0)?path:null;
   }
   const direct=distance(keyCell,exit);
   // ตัดระยะที่ไปถึงปลายทางไม่ได้ตามสีช่องตารางออกก่อนสุ่ม
   const min=Math.max(config.minSteps,direct+config.detour);
   const shortest=min+(min+direct)%2;
   if(shortest>config.maxSteps)continue;
   const longer=Math.floor((config.maxSteps-shortest)/2);
   const draw=GameRandom.integer(config.shortestWeight+longer);
   const length=shortest+2*Math.max(0,draw-config.shortestWeight+1);
   const main=carve(exit,keyCell,length,config.turns);
   if(!main)continue;
   // เดินจากกุญแจไปชนผนังสุดท้ายข้างหีบโดยตรง ไม่ต่อกิ่งจากปลายนี้
   const gap=distance(trap,keyCell);
   const bait=carve(trap,keyCell,config.trapSteps+(config.trapSteps+gap)%2,config.decoyTurns);
   if(!bait)continue;
   const branches=[];
   // เริ่มนับที่ช่องแยกของแต่ละเส้น ตัดระยะทางร่วมออกทั้งหมด
   const roots=shuffle(main.slice(1,-1));
   for(const min of config.decoyLengths){
    for(const root of roots){
     if(branches.some(path=>path[0]===root))continue;
     const steps=Math.max(config.decoySteps,min);
     const path=carve(root,null,steps,config.decoyTurns);
     if(path){branches.push(path);break}
    }
   }
   if(branches.length!==config.decoyLengths.length)continue;

   // เลือกทางเข้ากุญแจที่ยังมีช่องข้างทางพอให้แตกกิ่งในกระดานขนาดเดิม
   const approach=[keyCell];
   const extras=new Set();
   for(const path of branches){
    for(const j of neighbors[path.at(-2)])if(!used.has(j))extras.add(j);
   }
   let remaining=config.approachBudget;
   function findStart(i){
    if(--remaining<0)return false;
    if(approach.length>config.approach){
     if(i===previousStart||distance(i,exit)<=1)return false;
     const leaves=new Set(extras);
     for(const v of approach.slice(1)){
      for(const j of neighbors[v])if(!used.has(j))leaves.add(j);
     }
     // นับปลายทางหลอกเดิมและเผื่อช่องที่ต่อกิ่งเพิ่มได้อีกหนึ่งจุด
     return leaves.size+branches.length+2>=config.deadEnds;
    }
    for(const j of shuffle(neighbors[i])){
     if(used.has(j)||extras.has(j))continue;
     used.add(j);approach.push(j);
     if(findStart(j))return true;
     approach.pop();used.delete(j);
    }
    return false;
   }
   if(!findStart(keyCell))continue;
   approach.reverse();
   const start=approach[0];
   const graph=cells.map(()=>[]);
   function connect(i,j){graph[i].push(j);graph[j].push(i)}
   for(const path of [approach,main,bait,...branches]){
    for(let j=1;j<path.length;j++)connect(path[j-1],path[j]);
   }
   // เติมทางตันจากช่วงก่อนกุญแจหรือหลังทางหลอกยาวครบแล้วเท่านั้น
   const frontier=[];
   function expand(i){
    for(const j of neighbors[i])if(!used.has(j))frontier.push([i,j]);
   }
   for(const path of branches){
    // แตกกิ่งที่ช่องรองสุดท้ายได้เมื่อทุกทางที่ออกยังเลี้ยวครบ
    const prefix=path.slice(0,-1);
    const bends=prefix.filter((v,j)=>j>1&&v-prefix[j-1]!==prefix[j-1]-prefix[j-2]).length;
    if(bends>=config.decoyTurns)expand(path.at(-2));
    expand(path.at(-1));
   }
   for(const i of approach.slice(0,-1))expand(i);
   while(frontier.length&&used.size<cells.length-config.sealed){
    // เลือกแตกกิ่งจากทางผ่านก่อน เพื่อรักษาจำนวนทางตันในพื้นที่ที่เหลือ
    let index=GameRandom.integer(frontier.length);
    for(let q=0;q<frontier.length;q++){
     const k=(index+q)%frontier.length;
     const [from,to]=frontier[k];
     if(graph[from].length>1&&!used.has(to)){index=k;break}
    }
    const [i,j]=frontier.splice(index,1)[0];
    if(used.has(j))continue;
    connect(i,j);used.add(j);expand(j);
   }
   if(used.size!==cells.length-config.sealed)continue;
   if(cells.filter(i=>graph[i].length===1&&i!==start&&i!==exit).length<config.deadEnds)continue;
   if(approach.slice(0,-1).filter(i=>graph[i].length>=3).length<config.forks)continue;
   return {sealed:new Set(cells.filter(i=>!used.has(i))),graph,keyCell,exit,start,side};
  }
  throw Error('Cannot generate a dragon maze with these constraints');
 }
 return {generate,n,x,y,point};
})();
