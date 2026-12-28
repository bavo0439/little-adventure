// Each solid column is [x, y, height, markedTop]. y increases towards the back.
const CubeStacks=(()=>{
 const adjacent=([x,y])=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]
 const has=(list,[x,y])=>list.some(([a,b])=>a===x&&b===y)
 function border(list){
   return list.flatMap(adjacent).filter(p=>!has(list,p))
 }
 function fits(list,n){
   return [0,1].every(axis=>{
     const coords=list.map(p=>p[axis])
     return Math.max(...coords)-Math.min(...coords)<n
   })
 }
 function connected(list){
   const reached=[list[0]]
   for(const p of reached)for(const next of adjacent(p)){
     if(has(list,next)&&!has(reached,next))reached.push(next)
   }
   return list.length===reached.length
 }
 function normalize(cells){
   const x0=Math.min(...cells.map(p=>p[0])),y0=Math.min(...cells.map(p=>p[1]))
   return cells.map(([x,y,...rest])=>[x-x0,y-y0,...rest]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
 }
 function blocks(level){
   const n=QuestionConfig.cubeStacks.sides[level-1], count=2*level+pick(QuestionConfig.cubeStacks.extra)
   let cells=[[0,0],[1,0],[0,1]]
   while(cells.length<count)cells.push(pick(border(cells).filter(p=>fits([...cells,p],n))))
   cells=normalize(cells)
   if(pick([0,1]))cells=normalize(cells.map(([x,y])=>[-x,y]))
   if(pick([0,1]))cells=normalize(cells.map(([x,y])=>[x,-y]))
   const mark=pick(cells)
   // With an isometric camera, a taller column in front or to the right
   // can obscure the top of its neighbour. Build steps from near to far.
   const depth=Math.max(...cells.map(p=>p[1]))
   const tall=pick(cells.filter(p=>p[1]===depth))
   const stacks=cells.map(p=>{
     const [x,y]=p
     const h=p===tall?Math.min(3,level+1):1+Math.min(y,level-1,pick([0,1]))
     return [x,y,h,p===mark]
   })
   const nearFirst=stacks.slice().sort(([x,y],[a,b])=>(a-b)-(x-y))
   for(const [x,y,h] of nearFirst){
     for(const cell of stacks){
       if(cell[0]<=x&&cell[1]>=y)cell[2]=Math.max(cell[2],h)
     }
   }
   return {kind:'blocks',stacks}
 }
 // Coordinate keys identify individual cubes, including hidden ones.
 function neighbours({stacks}){
   const result=new Set()
   for(const [x,y,h,marked] of stacks){
     if(!marked)continue
     if(h>1)result.add([x,y,h-2].join())
     for(const [a,b,height,black] of stacks){
       if(Math.abs(x-a)+Math.abs(y-b)!==1||height<h)continue
       if(!black||height>h)result.add([a,b,h-1].join())
     }
   }
   return result
 }
 function count(model){
   if(model.countMode==='touching')return neighbours(model).size
   return model.stacks.reduce((sum,p)=>sum+p[2],0)
 }
 return {blocks,count,neighbours,border,fits,connected,normalize}
})()
