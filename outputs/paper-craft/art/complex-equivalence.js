const ComplexEquivalenceArt=(()=>{
 function icon(q,i,x,y,size){
   return '<g transform="translate('+x+' '+y+') scale('+size/100+')" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+QuizIcons.shape(q.items[i][0])+'</g>'
 }
 function beam(q,i){
   const [l,r]=q.row.slice(i*2)
   const side=(x,n,j)=>Array.from({length:n},(_,t)=>icon(q,j,x+(t-n/2)*52,0,52)).join('')
   const title=q.items[i][1]+' '+l+' หนักเท่ากับ '+q.items[i+1][1]+' '+r
   return '<svg viewBox="0 0 480 96" role="img" aria-label="'+title+'"><ellipse cx="240" cy="91" rx="48" ry="4" fill="#e9d6a7"/><g stroke="#164456" stroke-width="3" stroke-linejoin="round"><path d="M214 88L240 48 266 88Z" fill="#ffc75a"/><rect x="14" y="54" width="452" height="10" rx="5" fill="#37989b"/><path d="M5 51H215L207 60H13ZM265 51H475L467 60H273Z" fill="#54cbb9"/><circle cx="240" cy="59" r="10" fill="#ffcf58"/><circle cx="240" cy="59" r="2"/></g>'+side(110,l,i)+side(370,r,i+1)+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard complexScales','')
   const i=q.reverse?2:0,n=q.target[i]
   const target=Array.from({length:n},(_,t)=>icon(q,i,221+(t-(n-1)/2)*44,2,42)).join('')
   board.innerHTML=beam(q,0)+beam(q,1)+'<svg viewBox="0 0 480 48" role="img" aria-label="'+q.items[i][1]+' '+n+' หนักเท่ากับภาพใด"><rect width="480" height="48" rx="12" fill="#fffdf8"/>'+target+'<text x="'+(245+n*22)+'" y="37" font-size="36" fill="#164456">= ?</text></svg>'
   return board
 }
 function choice(q,index){
   const ids=q.options[index].flatMap((n,i)=>Array(n).fill(i))
   const cols=ids.length>4?Math.ceil(ids.length/2):ids.length
   const cells=ids.map((id,t)=>{
     const count=t<cols?cols:ids.length-cols
     return icon(q,id,200+(t%cols-count/2)*100,t<cols?0:100,100)
   })
   return '<svg viewBox="0 0 400 200" aria-hidden="true"><g transform="translate(0 '+(ids.length>cols?0:50)+')">'+cells.join('')+'</g></svg>'
 }
 function canAnimate(q){
   return !!q?.complexEquivalence&&ComplexEquivalenceQuiz.valid(q)
 }
 function animate(parent,q,order,options){
   return EqualityReveal.mount(parent,q,order,options,render,(i,x,y,size)=>icon(q,i,x,y,size))
 }
 return {render,choice,canAnimate,animate}
})()
