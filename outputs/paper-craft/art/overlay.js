const OverlayArt=(()=>{
 function grid(mask,x,side=3){
   const step=90/side
   let lines='M0 0H90V90H0Z'
   for(let i=1;i<side;i++)lines+=' M'+i*step+' 0V90 M0 '+i*step+'H90'
   let cells=''
   for(let i=0;i<side*side;i++)if(mask&(1<<i))cells+='<rect x="'+(i%side*step)+'" y="'+(Math.floor(i/side)*step)+'" width="'+step+'" height="'+step+'"/>'
   return '<g transform="translate('+x+' 0)" fill="#172531"><rect width="90" height="90" fill="white"/>'+cells+
     '<path d="'+lines+'" stroke="#172531" stroke-width="2.4" fill="none"/></g>'
 }
 function svg(w,body){
   return '<svg viewBox="-2 -2 '+(w+4)+' 94" aria-hidden="true">'+body+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard','')
   const plus='<path d="M100 45h20M110 35v20" stroke="#186b71" stroke-width="5"/>'
   const next=q.reverse?'<text x="148" y="63" text-anchor="middle" font-size="52" font-weight="bold" fill="#186b71">?</text><path d="M175 39h22M175 51h22" stroke="#186b71" stroke-width="5"/>'+grid(q.result,210,q.side):grid(q.second,130,q.side)
   board.innerHTML=svg(q.reverse?300:220,grid(q.first,0,q.side)+plus+next)
   board.firstChild.style.cssText='display:block;width:100%;max-width:360px;margin:auto'
   return board
 }
 return {render,choice:(q,i)=>svg(90,grid(q.views[i],0,q.side))}
})()
