function addFoldQuestions(skill){
 const entries=[
  {
    "layers": 2,
    "answers": [
      "สามเหลี่ยม",
      "สี่เหลี่ยมข้าวหลามตัด",
      "สี่เหลี่ยมจัตุรัส",
      "วงกลม"
    ],
    "correct": 1,
    "why": "เมื่อคลี่ไปทางขวา สามเหลี่ยมสองซีกจะต่อกันเป็นช่องสี่เหลี่ยมข้าวหลามตัด"
  },
  {
    "layers": 4,
    "answers": [
      "สี่เหลี่ยมข้าวหลามตัด",
      "วงกลมสี่วง",
      "วงกลมหนึ่งวง",
      "สี่เหลี่ยมจัตุรัส"
    ],
    "correct": 2,
    "why": "มุมที่ตัดคือจุดกลางกระดาษ เมื่อคลี่ออก ส่วนโค้งทั้งสี่จะต่อกันเป็นวงกลมเดียว"
  },
  {
    "layers": 4,
    "answers": [
      "สี่รูปชี้ไปทางขวา",
      "สองรูปชี้เข้าหากัน",
      "สี่รูปชี้ออกจากกัน",
      "สี่รูปชี้เข้าหากัน"
    ],
    "correct": 3,
    "why": "คลี่ลงล่างได้สองรูปที่ชี้ไปทางขวา แล้วคลี่ไปทางขวาจะได้อีกสองรูปที่ชี้กลับเข้าหากัน"
  }
];
 entries.forEach(({layers,answers,correct,why},i)=>{
   const action=i===2?'เจาะ':'ตัด';
   item(skill,'กระดาษพับซ้อนกัน '+layers+' ชั้น '+action+'ส่วนสีส้มออกทุกชั้น เมื่อคลี่ออกจนหมดจะเป็นรูปใด',answers,{
     fold:i+1,level:i+1,k:correct,why
   })
 })
}

// Generate once when the question is drawn. Store plain data in the chest save.
const FoldGenerator=(()=>{
 const shapes=['circle','square','triangle'];
 const names=['วงกลม','สี่เหลี่ยมจัตุรัส','สามเหลี่ยม'];
 const halves=['ครึ่งวงกลม','สี่เหลี่ยมผืนผ้า','สามเหลี่ยม'];
 const joined=['วงกลม','สี่เหลี่ยมจัตุรัส','สี่เหลี่ยมข้าวหลามตัด'];

 function places(folds){
   const h=folds===1?100:50;
   return [
     {kind:'inside',x:25,y:h/2,location:'ด้านใน'},
     {kind:'left',x:0,y:h/2,location:'ริมซ้ายและขวา'},
     {kind:'right',x:50,y:h/2,location:'แนวกลางกระดาษ'},
     {kind:'top',x:25,y:0,location:folds===1?'ริมบน':'ริมบนและล่าง'},
     ...(folds===1?[{kind:'bottomEdge',x:25,y:h,location:'ริมล่าง'}]:[
       {kind:'bottomFold',x:25,y:h,location:'แนวกึ่งกลางตามขวาง'},
       {kind:'corner',x:50,y:h,location:'กลางแผ่น'}
     ])
   ]
 }
 function describe(folds,shape,p,turn){
   if(cornerNames[shape])return cornerNames[shape]+' กลางแผ่น'
   const i=shapes.indexOf(shape);
   const crease=p.kind==='right'||p.kind==='bottomFold'||p.kind==='corner';
   const name=(crease?joined:p.kind==='inside'?names:halves)[i];
   const count=p.kind==='corner'?1:(2**folds)/(crease?2:1);
   const rotated={left:'ริมบนและล่าง',top:'ริมซ้ายและขวา',right:'แนวกึ่งกลางตามขวาง',bottomFold:'แนวกลางตามยาว'}
   return name+' '+count+' รูป '+(turn%2 && rotated[p.kind] || p.location)
 }
 const range=(min,max)=>pick(Array.from({length:max-min+1},(_,i)=>min+i))
 const cornerNames={step:'กากบาท',chamfer:'แปดเหลี่ยม'}
 function create(base,shape,p,fixedX){
   const folds=base.fold===1?1:2;
   const h=folds===1?100:50
   const second=pick(shapes.filter(v=>v!==shape))
   // Pair each shape with both positions so neither alone reveals the answer.
   const x=fixedX??range(15,35),y=fixedX===undefined?range(15,h-15):h/2
   function place(point){
     return {...point,x:point.x===25?x:point.x,y:point.y===h/2?y:point.y}
   }
   const target=place(p)
   const radius=p.kind==='corner'?range(12,24):null
   const axis=['left','right'].includes(p.kind)?'y':p.kind==='inside'?pick(['x','y']):'x'
   const limit=axis==='x'?50:h
   const other=radius
     ?place(pick(places(folds).filter(v=>['right','bottomFold'].includes(v.kind))))
     :{...target,[axis]:target[axis]+(target[axis]<=limit/2?1:-1)*range(7,10)}
   const variants=shuffle([[shape,target],[second,target],[cornerNames[shape]?pick(shapes.filter(s=>s!==second)):shape,other],[second,other]])
   const k=variants.findIndex(([s,pos])=>s===shape&&pos===target);
   const a=variants.map(([s,pos],i)=>'ภาพที่ '+(i+1)+' '+describe(folds,s,pos,base.turn));
   const paper=variants.map(([s,pos])=>{
     const {x,y,kind}=pos;
     return kind==='corner'?{shape:s,x,y,kind,radius}:{shape:s,x,y,kind}
   });
   return {...base,paper,a,k,q:'กระดาษพับซ้อนกัน '+(2**folds)+' ชั้น ตัดส่วนสีส้มออกทุกชั้น เมื่อคลี่ออกจนหมดจะเป็นรูปใด'}
 }
 // Each profile runs along an edge (0–1) and inward (0–1).
 const profiles={
   bevel:[[0,0],[.2,1],[.57,1],[1,0]],
   stair:[[0,0],[.16,.6],[.43,.6],[.43,1],[.87,1],[.87,0]],
   hook:[[0,0],[.35,.85],[.35,.32],[.59,.32],[.59,1],[1,1],[1,0]],
   zigzag:[[0,0],[.22,1],[.52,.3],[.78,.62],[1,0]],
   wedge:[[0,0],[.3,1],[1,0]],
   tower:[[0,0],[0,.45],[.18,.45],[.18,1],[.55,1],[.55,.45],[1,.45],[1,0]],
   crown:[[0,0],[.18,.58],[.34,.28],[.51,1],[.7,.28],[.86,.88],[1,0]],
   ramp:[[0,0],[0,1],[.38,1],[.65,.48],[1,.48],[1,0]]
 }
 function complex(base,session){
   const height=base.fold===1?100:50
   const edge=pick(['left','right','top',height===50?'bottomFold':'bottomEdge'].filter(e=>e!==session.lastFold?.kind))
   const opposite={left:'right',right:'left',top:height===50?'bottomFold':'bottomEdge',bottomFold:'top',bottomEdge:'top'}
   const vertical=edge==='left'||edge==='right'
   const length=vertical?height:50
   const shape=pick(Object.keys(profiles).filter(s=>s!==session.lastFold?.shape))
   const double=base.fold===3||pick([true,false])
   function cut(name,kind){
     const span=range(24,Math.floor(length*.6))
     return {name,kind,span,start:range(3,length-span-3),depth:range(13,21),flip:pick([true,false])}
   }
   function polygon({name,kind,start,span,depth,flip}){
     return profiles[name].map(([t,d])=>{
       const u=start+span*(flip?1-t:t),v=d*depth
       if(vertical)return [kind==='left'?v:50-v,u]
       return [u,kind==='top'?v:height-v]
     })
   }
   // Opposing cuts leave at least 8 units of paper between them.
   const cuts=[cut(shape,edge)]
   if(double)cuts.push(cut(pick(Object.keys(profiles).filter(s=>s!==shape)),opposite[edge]))
   function shift(c){
     const delta=c.start<=(length-c.span)/2?7:-7
     return {...c,start:c.start+delta}
   }
   function reshape(c){
     return pick([true,false])?{...c,flip:!c.flip}:{...c,depth:c.depth<=16?c.depth+5:c.depth-5}
   }
   const moved=shift(cuts[0])
   const changed=reshape(cuts.at(-1))
   const variants=shuffle([cuts,[moved,...cuts.slice(1)],[...cuts.slice(0,-1),changed],
     double?[moved,changed]:[shift(changed)]])
   const k=variants.indexOf(cuts)
   const paper=variants.map(parts=>({shape,kind:edge,polygons:parts.map(polygon)}))
   session.lastFold={shape,kind:edge}
   return {...base,paper,k,a:paper.map((_,i)=>'ภาพที่ '+(i+1)),
     why:'รอยตัดที่เส้นประจะต่อกันเมื่อคลี่ออก ส่วนรอยตัดที่ขอบนอกจะสะท้อนไปอยู่ที่ขอบอีกด้าน'}
 }
 function generate(base,session={}){
   if(pick([true,false,base.fold>=2]))return complex(base,session)
   const folds=base.fold===1?1:2;
   const prev=session.lastFold;
   const pos=pick(places(folds).filter(p=>p.kind!==prev?.kind));
   const pool=pos.kind==='corner'?[...shapes,...Object.keys(cornerNames)]:shapes
   const shape=pick(pool.filter(s=>s!==prev?.shape))
   session.lastFold={shape,kind:pos.kind};
   return create(base,shape,pos)
 }
 // Index directions clockwise from the original right crease.
 function candidate(base,session,fallback){
   const half=base.fold===1
   const turn=pick(half?[0,2]:[0,1,2,3])
   const sides=['ขวา','ล่าง','ซ้าย','บน']
   const edges=half&&turn?['ซ้าย','ล่าง','ขวา','บน']:sides.map((_,i)=>sides[(turn+i)%4])
   const oriented={...base,turn,edges}
   const q=fallback?create(oriented,fallback.shape,fallback.pos,fallback.x):generate(oriented,session)
   const steps=half?[edges[0]]:[edges[1],edges[0]]
   return {...q,why:steps.map(side=>'คลี่ไปทางด้าน'+side).join(' แล้ว')+' รอยตัดจะสะท้อนข้ามเส้นประ ถ้าตัดชิดรอยพับ รอยตัดจะต่อกัน'}
 }
 // Folding back into the original quadrant removes reflection and turn
 // symmetries. Quarter turns of four layers can also exchange the axes.
 function imageKey(q){
   const p=q.paper[q.k],half=q.fold===1
   function geometry(swap){
     const point=([x,y])=>swap?[y,x]:[x,y]
     if(!p.polygons)return JSON.stringify([p.shape,point([p.x,p.y]),p.radius])
     return JSON.stringify(p.polygons.map(poly=>poly.map(point).sort()).sort())
   }
   const exact=(half?'2:':'4:')+(half?geometry(false):[geometry(false),geometry(true)].sort()[0])
   const region=({left:'outer',top:'outer',right:'crease',bottomFold:'crease'}[p.kind]||p.kind)
   return {exact,pattern:p.kind==='corner'?'corner':p.shape+':'+region}
 }
 function draw(base,session={}){
   const history=session.foldHistory??=[]
   const recent=history.slice(-QuestionConfig.paperFold.recentPatterns)
   for(let attempt=0;attempt<QuestionConfig.paperFold.attempts;attempt++){
     const trial={lastFold:session.lastFold}
     let fallback
     // Six shape/region pairs guarantee one outside the last five.
     // Its 21 distinct positions cannot all be in the last twenty.
     if(attempt>=QuestionConfig.paperFold.fallbackAt){
       const pool=places(base.fold===1?1:2).filter(p=>p.kind==='top'||p.kind==='inside')
       const pairs=pool.flatMap(pos=>shapes.map(shape=>({shape,pos})))
       fallback=pairs.find(({shape,pos})=>!recent.some(h=>h.pattern===shape+':'+(pos.kind==='top'?'outer':'inside')))
       fallback.x=15+attempt-QuestionConfig.paperFold.fallbackAt
       trial.lastFold={shape:fallback.shape,kind:fallback.pos.kind}
     }
     const q=candidate(base,trial,fallback)
     const key=imageKey(q)
     if(history.some(h=>h.exact===key.exact))continue
     if(recent.some(h=>h.pattern===key.pattern))continue
     session.lastFold=trial.lastFold
     session.foldHistory=[...history,key].slice(-QuestionConfig.paperFold.recentImages)
     return q
   }
   throw Error('No unique fold position')
 }
 function reverse(q){
   const [right,bottom,left,top]=q.edges||['ขวา','ล่าง','ซ้าย','บน']
   const edge={inside:'ด้านใน',corner:'มุมรอยพับ',left:'ขอบ'+left,right:'ขอบ'+right,top:'ขอบ'+top,bottomFold:'ขอบ'+bottom,bottomEdge:'ขอบ'+bottom};
   const a=q.paper[0].polygons?q.a:q.paper.map((p,i)=>'ภาพที่ '+(i+1)+' ตัดรูป'+(cornerNames[p.shape]||names[shapes.indexOf(p.shape)])+'ที่'+edge[p.kind]);
   return {...q,a,reverse:true,q:'ก่อนคลี่กระดาษออกเป็นภาพนี้ กระดาษที่พับ '+(q.fold===1?2:4)+' ชั้น ต้องตัดส่วนสีส้มตามข้อใด',
     why:'พับด้าน'+right+'ไปด้าน'+left+(q.fold===1?'':' แล้วพับด้าน'+bottom+'ไปด้าน'+top)+' รอยตัดจะซ้อนกันพอดี'}
 }
 return {draw,reverse}
})();
