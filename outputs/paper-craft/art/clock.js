const ClockArt=(()=>{
 const ticks=Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M0 -40V-33" stroke-width="4"/>').join('')
 function choice(q,i){
   return '<svg viewBox="-52 -52 104 104" aria-hidden="true" stroke="#343638" fill="none">'+
     '<circle r="46" stroke-width="6" fill="#fff"/>'+ticks+
     '<g stroke-linecap="round"><path d="M0 0V-28" stroke-width="4"/>'+
     '<path d="M0 0V-18" transform="rotate('+q.views[i]*30+')" stroke-width="6"/></g>'+
     '<circle r="4" fill="#343638"/></svg>'
 }
 function render(parent,q){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=choice(q,q.k)
   return el
 }
 return {choice,render}
})()
