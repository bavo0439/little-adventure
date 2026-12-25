// Orthographic projections share a front edge. Hidden side faces are omitted in plan view.
const TopViewArt=(()=>{
 const palette=[['#fa8866','#d95a42'],['#62c9b1','#269f91'],['#9b98ec','#7262ce']]
 function picture(model,view=null,arrow=false){
   return CubeStackArt.picture(model,view,arrow,drawObject)
 }
 function drawObject(model,plane,{top,box,poly,rect,ink}){
   const [light,dark]=palette[model.color]
   const {left,back,detail}=plane
   if(model.kind==='house'){
     if(!top){
       box(.12,.1,0,2.76,3.2,1.55,'#ffe9ac','#ffdc91','#ecc17c')
       poly([[.12,.1,1.55],[1.5,.1,2.3],[2.88,.1,1.55]],'#ffdc91')
       poly([[1.12,.1,0],[1.88,.1,0],[1.88,.1,1.18],[1.12,.1,1.18]],'#865333')
       poly([[.34,.1,.58],[.89,.1,.58],[.89,.1,1.16],[.34,.1,1.16]],'#a6edff')
     }
     const roof=(x,y)=>[x,y,2.3-Math.abs(x-1.5)*.54]
     for(const x of [0,1.5])poly([roof(x,0),roof(x+1.5,0),roof(x+1.5,3.4),roof(x,3.4)],x?dark:light)
     for(let i=0;i<detail;i++){
       const x=left?1.93:.43,y=detail===1?1.3:.57+1.52*i
       poly([roof(x,y),roof(x+.64,y),roof(x+.64,y+.79),roof(x,y+.79)],'#bdedff')
     }
     const cx=left?.74:2.26,cy=back?2.57:.83
     box(cx-.29,cy-.29,1.76,.58,.58,1.23,'#f5e6d5','#fff5e1','#d9bc9a')
     rect(cx-.16,cy-.16,2.99,.32,.32,ink)
   }else{
     // Wheels protrude beyond the deck on both sides.
     for(const y of [.64,3.26])for(const x of [-.25,1.97]){
       box(x,y,0,.38,.6,.35,'#4d6880','#30485f','#30485f')
     }
     const rim=z=>Array.from({length:2},(_,j)=>Array.from({length:13},(_,i)=>{
       const a=(j+i/12)*Math.PI
       return [1.05+1.05*Math.cos(a),(j?.85:3.65)+.85*Math.sin(a),z]
     })).flat()
     const lower=rim(.34),upper=rim(.62)
     if(!top)poly([...lower.slice(12),lower[0],upper[0],...upper.slice(12).reverse()],dark)
     poly(upper,light)
     const x=left?.62:1.48,y=back?3.43:1.07
     poly([[x,y-.44,.62],[x+.4,y,.62],[x,y+.44,.62],[x-.4,y,.62]],'#ffdf52')
     for(let i=0;i<detail;i++)rect(.24,(back?.87:3.39)+(i-(detail-1)/2)*.45,.62,1.62,.22,'#fffdf3')
   }
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=picture(q.model,null,true)+(solved?picture(q.model,q.views[q.k]):'')
   block(el,'foldLegend','ให้เส้นสีส้มอยู่ด้านล่าง')
   return el
 }
 return {render,picture,choice:(q,i)=>picture(q.model,q.views[i])}
})()
