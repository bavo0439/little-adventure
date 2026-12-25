const FoldSymmetryArt=(()=>{
 function choice(q,i){
   const [x,y]=q.axisVector,len=Math.hypot(x,y)
   const xy=([u,v])=>[50+(x*u-y*v)/len,50+(y*u+x*v)/len].map(n=>n.toFixed(3)).join(',')
   const shapes=q.views[i].map(poly=>'<polygon points="'+poly.map(xy).join(' ')+'"/>').join('')
   const lines=(q.foldLines?.[i]||[]).map(line=>'<polyline points="'+line.map(xy).join(' ')+'" stroke="#141c26" stroke-width="1.9"/>').join('')
   const crease='M'+(50-x)+' '+(50-y)+' L'+(50+x)+' '+(50+y)
   return '<svg viewBox="-2 -2 104 104" aria-hidden="true">'+
     '<rect width="100" height="100" stroke="#203646" stroke-width="2" fill="#fff"/>'+
     '<g fill="#141c26">'+shapes+'</g>'+
     '<path d="'+crease+'" stroke="white" stroke-width="3.6"/>'+
     '<path d="'+crease+'" stroke="#253548" stroke-width="1.8" stroke-dasharray="4 3"/>'+
     lines+'<rect width="100" height="100" fill="none" stroke="#203646" stroke-width="2"/></svg>'
 }
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=choice(q,q.k)
   return el
 }
 return {choice,render}
})()
