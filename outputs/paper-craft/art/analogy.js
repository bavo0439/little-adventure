const AnalogyArt=(()=>{
 const shapes={
   circle:'<circle r="31"/>',box:'<rect x="-31" y="-31" width="62" height="62"/>',
   diamond:'<path d="M0 -31L31 0 0 31 -31 0Z"/>',
   tri:'<path d="M0 -31L33 31H-33Z"/>',hex:'<path d="M-18 -31H18L36 0 18 31H-18L-36 0Z"/>'
 }
 function figure(type,[a,b,c]){
   const ink='#202e39'
   let content
   if(type==='line'){
     content=shapes[a]+'<path transform="rotate('+90*b+')" d="M-39 '+31*c+'h78"/>'
   }else if(type==='arrow'){
     content='<g transform="rotate('+90*a+')"><path d="M0 31V-31M-16 -15L0 -31 16 -15"/>'+
       (c?'<circle cx="'+20*b+'" cy="12" r="6" fill="'+(c===1?ink:'white')+'"/>':'')+'</g>'
   }else{
     content='<g fill="'+(c===1?ink:'white')+'">'+shapes[a]+'</g>'+
       '<g transform="translate(0 '+(a==='tri'?10:0)+') scale(.38)" stroke-width="6" fill="'+(c===0?ink:'white')+'">'+shapes[b]+'</g>'
   }
   return '<svg aria-hidden="true" viewBox="-44 -44 88 88" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round">'+content+'</svg>'
 }
 function render(parent,q,solved=false){
   const board=block(parent,'quizBoard analogyBoard','')
   for(const item of q.grid)block(board,'','').innerHTML=figure(q.type,item)
   const cell=block(board,'','?')
   if(solved)cell.innerHTML=figure(q.type,q.views[q.k])
   return board
 }
 return {render,choice:(q,i)=>figure(q.type,q.views[i])}
})()
