// Work in fold coordinates: u runs along the crease, v is perpendicular to it.
// The square is 100 units wide. The paper outline itself need not coincide.
const FoldSymmetryQuiz=(()=>{
 const prompt='ภาพใดเมื่อพับตามเส้นประแล้ว ลายสีดำและเส้นทึบทั้งสองฝั่งทับกันพอดี'
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,prompt,[],{foldSymmetry:true,level})
 }
 function crease(game){
   if(!game.creaseDeck?.length)game.creaseDeck=shuffle(['corner','edge'])
   const slope=game.creaseDeck.pop()==='corner'?50:pick([14,20,26,32,38])
   const dy=slope*pick([-1,1])
   return pick([true,false])?[50,dy]:[dy,50]
 }
 // Coordinates are fractions of the half-crease. For every slope the diamond
 // |u|+|v| <= 1 fits on both sides. Its tips (0, ±1) always touch the sheet.
 function motif(kind,p,t){
   switch(kind){
     case 'corner':return [[0,1],[-p,1-p],[t,0]]
     case 'strip':return [[-1,0],[-p,1-p],[t,0]]
     case 'kite':return [[-p,0],[0,1],[t,0]]
     case 'notch':return [[-p,0],[0,1],[t,0],[-.23,.20]]
     case 'peak':return [[-1,0],[-p,.93-p],[t,0]]
   }
 }
 function variant(kind,error,level,len,sign,t){
   const step=QuestionConfig.foldSymmetry.step[level]
   const wide=kind==='kite'||kind==='notch'
   const p=wide?pick([.60,.65,.68]):pick([.30,.34,.38])
   // Move one or both endpoints along the boundary, never off the paper.
   const near=motif(kind,p,t)
   const far=motif(kind,p+(error&1?step:0),t)
   const side=pick([1,-1])
   const scale=(poly,s)=>poly.map(([u,v])=>[sign*u*len,v*s*len])
   const pair=[scale(near,side),scale(far,-side)]
   // A straight segment crosses the crease. Bit 1 changes the motif,
   // bit 2 tilts the segment while keeping its endpoints inside the diamond.
   const center=pick([.42,.48,.54])
   const tilt=(error&2)?pick([-1,1])*QuestionConfig.foldSymmetry.tilt[level]:0
   const lines=[[1,-1].map(s=>{
     const u=center+s*tilt
     return [sign*u*len,s*(1-u)*len]
   })]
   return {pair,lines}
 }
 function draw(base,game){
   const axis=crease(game),len=Math.hypot(...axis)
   const diagonal=axis.every(x=>Math.abs(x)===50)
   const kinds=diagonal?['corner','strip','kite']:['kite','peak']
   if(base.level>1)kinds.push('notch')
   const kind=pick(kinds),sign=pick([1,-1])
   const order=shuffle([0,1,2,3])
   const tips=shuffle([-.09,-.03,.03,.09])
   const variants=order.map((error,i)=>variant(kind,error,base.level,len,sign,tips[i]))
   const views=variants.map(v=>v.pair),foldLines=variants.map(v=>v.lines)
   return {...base,axisVector:axis,views,foldLines,k:order.indexOf(0),a:views.map((_,i)=>'ภาพแบบที่ '+(i+1)),
     why:'เมื่อพับตามเส้นประ มุม ขอบลายสีดำ และเส้นทึบจะทับกันพอดี'}
 }
 function valid(q){
   if(!q.foldSymmetry||!Array.isArray(q.views)||!Array.isArray(q.axisVector)||q.axisVector.length!==2||
     Math.max(...q.axisVector.map(Math.abs))!==50||q.axisVector.includes(0))return false
   if(q.views.length!==4||!q.views[q.k])return false
   return q.views.every((pair,i)=>{
     if(!Array.isArray(pair)||pair.length!==2)return false
     const [a,b]=pair
     if(!Array.isArray(a)||!Array.isArray(b)||a.length<3||a.length!==b.length)return false
     const same=a.every(([u,v],j)=>u===b[j][0]&&v===-b[j][1])
     const lines=q.foldLines?.[i]||[]
     if(lines.length!==1||lines[0].length!==2)return false
     const [[u,v],[w,z]]=lines[0]
     if(!(v*z<0))return false
     const matched=u===w&&v===-z
     return (same&&matched)===(i===q.k)
   })
 }
 return {register,draw,valid}
})()
