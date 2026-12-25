const BalanceArt=(()=>{
 function pan(images,ids,x,y){
   const width=ids.length===1?56:40
   const icons=ids.map((id,i)=>{
     const offset=(i-ids.length/2)*width
     return '<g transform="translate('+offset+' '+(-width-3)+') scale('+width/100+')" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+QuizIcons.shape(images[id])+'</g>'
   }).join('')
   return '<g transform="translate('+x+' '+y+')"><path d="M-41 -5H41Q37 6 26 6H-26Q-37 6 -41 -5Z" fill="#54cbb9" stroke="#164456" stroke-width="3"/>'+icons+'</g>'
 }
 function scale(images,row){
   const l=row.leftDown?113:67,r=180-l
   return '<svg viewBox="0 0 222 152" aria-hidden="true" style="width:100%;display:block"><path d="M87 141L111 87L135 141Z" fill="#ffc75a" stroke="#99592d" stroke-width="3"/><path d="M78 142H144" stroke="#99592d" stroke-width="8" stroke-linecap="round"/><path d="M46 '+l+'L176 '+r+'" stroke="#164456" stroke-width="9"/><circle cx="111" cy="90" r="10" fill="#fff4cf" stroke="#164456" stroke-width="4"/>'+pan(images,row.left,46,l)+pan(images,row.right,176,r)+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard balanceBoard','')
   board.style.gridTemplateColumns='repeat(auto-fit,minmax(min(145px,100%),1fr))'
   board.innerHTML=q.scales.map(row=>scale(q.images,row)).join('')
   return board
 }
 return {render}
})()
