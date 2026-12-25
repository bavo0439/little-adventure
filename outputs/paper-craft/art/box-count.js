const BoxCountArt=(()=>{
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=CubeStackArt.picture(q.model)
   return el
 }
 return {render,choice:(q,i)=>CubeStackArt.picture(q.views[i])}
})()
