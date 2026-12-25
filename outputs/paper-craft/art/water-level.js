const WaterLevelArt=(()=>{
 function picture(q,m,solved){
 const {w,h,r,n,base}=m,x=90-w/2,y=180-h
 const current=q.remove!==q.reverse,inside=solved?!current:current
 const level=solved?WaterLevelQuiz.result(m,current):base
 let a='<svg viewBox="0 0 180 194" aria-hidden="true"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#fff"/>'+
 '<rect x="'+x+'" y="'+(180-level)+'" width="'+w+'" height="'+level+'" fill="#93dcf5"/>'+
 '<path d="M'+x+' '+(180-level)+'h'+w+'" stroke="#127fae" stroke-width="2.6"/>'+
 '<path d="M'+x+' '+y+'v'+h+'h'+w+'v-'+h+'" stroke="#274659" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
 for(let j=0;j<n;j++){
   const row=Math.floor(j/2),cols=Math.min(n-row*2,2),cx=90+(j%2-(cols-1)/2)*2*r,cy=inside?179-r-row*2*r:28
   const X=inside?cx:90+(j-(n-1)/2)*(2*r+3)
   a+='<g transform="translate('+X+' '+cy+')"><circle r="'+r+'" fill="#ef8d42" stroke="#874825" stroke-width="2"/><circle cx="'+(-r*.31)+'" cy="'+(-r*.32)+'" r="'+r*.22+'" fill="#fff3cd"/></g>'
 }
 if(solved)a+='<path d="M'+(x-8)+' '+(180-base)+'h'+(w+16)+'" stroke="#ad4561" stroke-width="1.6" stroke-dasharray="5 4"/>'
 return a+'</svg>'
}
 function render(parent,q){
   const board=block(parent,'quizBoard topBoard','')
   board.innerHTML=picture(q,q.views[q.k],false)+picture(q,q.views[q.k],true)
   block(board,'foldLegend',q.reverse?'หลังทำ → ก่อนทำ':'ก่อนทำ → หลังทำ')
   return board
 }
 return {render,choice:(q,i)=>picture(q,q.views[i],false)}
})()
