const ShadowArt=(()=>{
 const svg=id=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'+Illustrations.animal(id)+'</svg>'
 // Decode only the silhouettes in this question. Keep the inline fallback on decode failure.
 function load(id){
   return new Promise((resolve,reject)=>{
     const im=new Image()
     im.onload=()=>resolve(im)
     im.onerror=reject
     const source=svg(id).replace('<svg ','<svg width="438" height="438" ')
     im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
   })
 }
 async function raster(board,parts){
   const images=await Promise.all(parts.map(p=>load(p.id)))
   if(!board.isConnected)return
   const canvas=document.createElement('canvas'),mask=document.createElement('canvas')
   canvas.width=1350
   canvas.height=552
   mask.width=mask.height=438
   const c=canvas.getContext('2d'),m=mask.getContext('2d')
   if(!c||!m)return
   c.scale(3,3)
   c.shadowColor='#b8bbc2'
   c.shadowBlur=1
   parts.forEach(({x,y,size},i)=>{
     m.globalCompositeOperation='source-over'
     m.clearRect(0,0,438,438)
     m.drawImage(images[i],0,0)
     m.globalCompositeOperation='source-in'
     m.fillStyle='#090b0e'
     m.fillRect(0,0,438,438)
     for(const [dx,dy] of [[-3,0],[3,0],[0,3],[0,-3]]){
       c.shadowOffsetX=dx
       c.shadowOffsetY=dy
       c.drawImage(mask,x-size/2,y-size/2,size,size)
     }
   })
   board.replaceChildren(canvas)
 }
 function render(parent,q,solved=false){
   const board=block(parent,'quizBoard shadowBoard','')
   board.innerHTML='<svg viewBox="0 0 450 184" aria-hidden="true">'+q.shadow.map(({id,x,y,size},i)=>{
     if(solved){size=450/q.shadow.length;x=size*(i+.5);y=92;size=Math.min(size,166)}
     return '<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+size/120+')">'+Illustrations.animal(id)+'</g>'
   }).join('')+'</svg>'
   if(!solved){
     board.firstChild.style.filter='brightness(0)'
     raster(board,q.shadow).catch(()=>{/* The inline silhouette remains playable offline. */})
   }
   return board
 }
 return {render,choice:(q,i)=>svg(q.choices[i])}
})()
