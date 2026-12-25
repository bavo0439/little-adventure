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
   const i=shapes.indexOf(shape);
   const crease=p.kind==='right'||p.kind==='bottomFold'||p.kind==='corner';
   const name=(crease?joined:p.kind==='inside'?names:halves)[i];
   const count=p.kind==='corner'?1:(2**folds)/(crease?2:1);
   const rotated={left:'ริมบนและล่าง',top:'ริมซ้ายและขวา',right:'แนวกึ่งกลางตามขวาง',bottomFold:'แนวกลางตามยาว'}
   return name+' '+count+' รูป '+(turn%2 && rotated[p.kind] || p.location)
 }
 function create(base,shape,p,offset){
   const folds=base.fold===1?1:2;
   const other=pick(places(folds).filter(v=>v.kind!==p.kind));
   const second=pick(shapes.filter(v=>v!==shape));
   // Vary the distance along an edge, never across it or out of bounds.
   function place(point){
     const {x,y,kind}=point;
     if(kind==='corner')return point;
     if(kind==='left'||kind==='right')return {...point,y:y+offset};
     return {...point,x:x+offset}
   }
   const third=shapes.find(s=>s!==shape&&s!==second);
   const far=pick(places(folds).filter(v=>v.kind!==p.kind&&v.kind!==other.kind));
   const variants=shuffle([[shape,p],[second,p],[third,other],[second,far]]);
   const k=variants.findIndex(([s,pos])=>s===shape&&pos===p);
   const a=variants.map(([s,pos])=>describe(folds,s,pos,base.turn));
   const paper=variants.map(([s,pos])=>{
     const {x,y,kind}=place(pos);
     return {shape:s,x,y,kind}
   });
   return {...base,paper,a,k,q:'กระดาษพับซ้อนกัน '+(2**folds)+' ชั้น ตัดส่วนสีส้มออกทุกชั้น เมื่อคลี่ออกจนหมดจะเป็นรูปใด'}
 }
 // Each profile runs along an edge (0–1) and inward (0–1).
 const profiles={
   bevel:[[0,0],[.2,1],[.57,1],[1,0]],
   stair:[[0,0],[.16,.6],[.43,.6],[.43,1],[.87,1],[.87,0]],
   hook:[[0,0],[.35,.85],[.35,.32],[.59,.32],[.59,1],[1,1],[1,0]],
   zigzag:[[0,0],[.29,1],[.55,.42],[.78,.92],[1,0]]
 }
 function complex(base,session){
   const height=base.fold===1?100:50
   const edge=pick(['left','right','top',height===50?'bottomFold':'bottomEdge'].filter(e=>e!==session.lastFold?.kind))
   const opposite={left:'right',right:'left',top:height===50?'bottomFold':'bottomEdge',bottomFold:'top',bottomEdge:'top'}
   const vertical=edge==='left'||edge==='right'
   const length=vertical?height:50
   const span=length*pick([.52,.62,.72])
   const start=(length-span)*pick([.25,.5,.75])
   const depth=pick([16,19,21])
   const shape=pick(Object.keys(profiles).filter(s=>s!==session.lastFold?.shape))
   const [other,extra,secondary]=shuffle(Object.keys(profiles).filter(s=>s!==shape))
   const double=base.fold===3||pick([true,false])
   function polygon(name,kind,flip){
     return profiles[name].map(([t,d])=>{
       const u=start+span*(flip?1-t:t),v=d*depth
       if(vertical)return [kind==='left'?v:50-v,u]
       return [u,kind==='top'?v:height-v]
     })
   }
   const flip=pick([true,false])
   const variants=shuffle([[shape,edge,flip],[shape,edge,!flip],[other,opposite[edge],flip],[extra,edge,flip]])
   const k=variants.findIndex(([name,,rev])=>name===shape&&rev===flip)
   const paper=variants.map(([name,kind,rev])=>{
     const polygons=[polygon(name,kind,rev)]
     if(double)polygons.push(polygon(secondary,opposite[kind],!flip))
     return {shape:name,kind,polygons}
   })
   session.lastFold={shape,kind:edge}
   return {...base,paper,k,a:paper.map((_,i)=>'ภาพที่ '+(i+1)),
     why:'รอยตัดที่เส้นประจะต่อกันเมื่อคลี่ออก ส่วนรอยตัดที่ขอบนอกจะสะท้อนไปอยู่ที่ขอบอีกด้าน'}
 }
 function generate(base,session={}){
   if(pick([true,false,base.fold>=2]))return complex(base,session)
   const folds=base.fold===1?1:2;
   const prev=session.lastFold;
   const shape=pick(shapes.filter(s=>s!==prev?.shape));
   const pos=pick(places(folds).filter(p=>p.kind!==prev?.kind));
   session.lastFold={shape,kind:pos.kind};
   return create(base,shape,pos,pick([-8,0,8]))
 }
 // Index directions clockwise from the original right crease.
 function draw(base,session={}){
   const half=base.fold===1
   const turn=pick(half?[0,2]:[0,1,2,3])
   const sides=['ขวา','ล่าง','ซ้าย','บน']
   const edges=half&&turn?['ซ้าย','ล่าง','ขวา','บน']:sides.map((_,i)=>sides[(turn+i)%4])
   const q=generate({...base,turn,edges},session)
   const steps=half?[edges[0]]:[edges[1],edges[0]]
   return {...q,why:steps.map(side=>'คลี่ไปทางด้าน'+side).join(' แล้ว')+' รอยตัดจะสะท้อนข้ามเส้นประ ถ้าตัดชิดรอยพับ รอยตัดจะต่อกัน'}
 }
 function reverse(q){
   const [right,bottom,left,top]=q.edges||['ขวา','ล่าง','ซ้าย','บน']
   const edge={inside:'ด้านใน',corner:'มุมรอยพับ',left:'ขอบ'+left,right:'ขอบ'+right,top:'ขอบ'+top,bottomFold:'ขอบ'+bottom,bottomEdge:'ขอบ'+bottom};
   const a=q.paper[0].polygons?q.a:q.paper.map(p=>'ตัดรูป'+names[shapes.indexOf(p.shape)]+'ที่'+edge[p.kind]);
   return {...q,a,reverse:true,q:'ก่อนคลี่กระดาษออกเป็นภาพนี้ กระดาษที่พับ '+(q.fold===1?2:4)+' ชั้น ต้องตัดส่วนสีส้มตามข้อใด',
     why:'พับด้าน'+right+'ไปด้าน'+left+(q.fold===1?'':' แล้วพับด้าน'+bottom+'ไปด้าน'+top)+' รอยตัดจะซ้อนกันพอดี'}
 }
 return {draw,reverse}
})();
