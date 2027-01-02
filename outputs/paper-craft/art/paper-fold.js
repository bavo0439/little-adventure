// Original patterns remain available for chests saved before randomized cuts.
const FoldArt=(()=>{
const patterns=[{"folds":1,"cut":"M50 25L34 50L50 75Z"},{"folds":2,"cut":"M50 31A19 19 0 0 0 31 50H50Z"},{"folds":2,"cut":"M12 10L36 22L12 34Z"}]
// A circular or square punch on an edge leaves half a hole. At the
// intersection of two folds only one quadrant lies on the folded sheet.
function pattern(question,option=question.k){
 if(!question.paper)return patterns[question.fold-1]
 const {kind,x,y,shape}=question.paper[option]
 const folds=question.fold===1?1:2
 const polygons=question.paper[option].polygons
 if(polygons){
   const cut=polygons.map(poly=>'M'+poly.map(([u,v])=>u+' '+v).join('L')+'Z').join('')
   return {folds,cut}
 }
 const r=kind==='corner'?(question.paper[option].radius??18):11
 const square='M'+(x-r)+' '+(y-r)+'h'+2*r+'v'+2*r+'h-'+2*r+'Z'
 let cut
 if(kind==='inside'){
   cut=shape==='circle'?'M'+(x-r)+' '+y+'a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z':
       shape==='square'?square:'M'+(x-r)+' '+(y-r)+'l22 11 -22 11Z'
 }else if(kind==='corner'){
   const end=50-r,mid=50-r/2
   const cuts={
     circle:`A${r} ${r} 0 0 0 ${end} 50`,
     square:`H${end}V50`,
     triangle:`L${end} 50`,
     step:`H${mid}V${mid}H${end}V50`,
     chamfer:`H${mid}L${end} ${mid}V50`
   }
   cut='M50 50V'+end+cuts[shape]+'Z'
 }else{
   // Coordinates along the boundary and inward from it, respectively.
   const horizontal=kind==='top'||kind.startsWith('bottom')
   const sign=kind==='left'||kind==='top'?1:-1
   const xy=(u,v)=>[x+(horizontal?u:v*sign),y+(horizontal?v*sign:u)].join(' ')
   const sweep=(horizontal?sign:-sign)>0?0:1
   cut='M'+xy(-r,0)+(shape==='circle'?'A11 11 0 0 '+sweep+' '+xy(r,0):
       shape==='square'?'L'+xy(-r,r)+' '+xy(r,r)+' '+xy(r,0):
       'L'+xy(0,15)+' '+xy(r,0))+'Z'
 }
 return {folds,cut}
}
const mirror=(s,axis)=>'<g transform="'+(axis==='x'?'translate(100 0) scale(-1 1)':'translate(0 100) scale(1 -1)')+'">'+s+'</g>'
function holes(q,stage){
 let shape='<path d="'+q.cut+'"/>'
 if(q.folds===2&&stage<2)shape+=mirror(shape,'y')
 if(stage===0)shape+=mirror(shape,'x')
 return shape
}
// Draw only the exposed edges behind the front sheet, keeping folds flush.
function paperEdges(stage){
 let edges=''
 for(let i=2**stage-1;i>0;i--){
   const d=i*(stage===1?5:3.2)
   // Fan the free corners out while both ends stay pinned to the folds.
   const bottom=stage===1?'L'+(-d)+' '+(100-d)+'L50 100':'L0 50'
   const path='M50 0L'+(-d)+' '+(-d)+bottom
   edges+='<path class="paperLayer" d="'+path+'" fill="#e4f6ff" stroke="#285773" stroke-width="'+(stage===1?1.6:1.05)+'" stroke-linejoin="round"/>'
 }
 return edges
}
// Keep the folded stack centered in its cropped view, and the full sheet centered at 50.
function orient(question,svg,stack=false){
 if(!question.turn)return svg
 const center=stack?20.5:50
 const transform=question.fold===1?'translate('+(stack?46:100)+' 0) scale(-1 1)':
   'rotate('+question.turn*90+' '+center+' '+center+')'
 return svg.replace('>','><g transform="'+transform+'">').replace('</svg>','</g></svg>')
}
function folded(q,edges=['ขวา','ล่าง']){
 const half=q.folds===1
 const h=half?100:50
 const view=half?'-8 -8 62 111':'-12 -12 65 65'
 const free=half?'M50 100H0V0H50':'M0 50V0H50'
 const fold=half?'M50 0V100':'M50 0V50H0'
 const label='ขอบ'+edges[0]+(half?'':'และขอบ'+edges[1])+'เป็นรอยพับ'
 return '<svg role="img" aria-label="กระดาษ '+(2**q.folds)+' ชั้น '+label+'" viewBox="'+view+'">'+paperEdges(q.folds)+'<rect width="50" height="'+h+'" fill="#83cbe9"/><path fill="#ff8646" d="'+q.cut+'"/><g fill="none" stroke="#143e59" stroke-width="'+(half?2:1.35)+'" stroke-linejoin="miter"><path d="'+free+'"/><path stroke-dasharray="'+(half?'6 4':'3 2')+'" d="'+fold+'"/></g></svg>'
}
function sheet(stage,cut='',folds=0){
 const w=stage?50:100,h=stage===2?50:100
 const boundary=stage===2?'M0 50V0H50':stage?'M50 100H0V0H50':'M0 0H100V100H0Z'
 const crease=stage===2?'M50 0V50H0':'M50 0V100'+(folds===2?'M0 50H'+w:'')
 const view=stage?'-13 -13 126 126':'-7 -7 114 114'
 return '<svg viewBox="'+view+'" aria-hidden="true">'+paperEdges(stage)+'<rect width="'+w+'" height="'+h+'" fill="#83cbe9"/><path d="'+boundary+'" fill="none" stroke="#194969" stroke-width="2.5"/>'+
 (folds?'<path d="'+crease+'" fill="none" stroke="#194969" stroke-width="2" stroke-dasharray="5 3"/>':'')+
 '<g fill="white" stroke="white" stroke-width=".65">'+cut+'</g></svg>'
}
const fig=(art,title)=>'<figure>'+art+'<figcaption>'+title+'</figcaption></figure>'
function options(index){
 const q=patterns[index]
 const circle='<circle cx="50" cy="50" r="19"/>',square='<rect x="33" y="33" width="34" height="34"/>'
 const tri=holes(q,2)
 const full=holes(q,0)
 if(index===0)return ['<path d="M31 31L69 50L31 69Z"/>',full,square,circle]
 if(index===1)return [holes(patterns[0],0),[25,75].map(x=>[25,75].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="11"/>').join('')).join(''),circle,square]
 const left=tri+mirror(tri,'y'),right='<g transform="translate(50 0)">'+left+'</g>'
 return [left+right,tri+mirror(tri,'x'),right+mirror(right,'x'),full]
}

function unfold(question){
 const q=pattern(question)
 return Array.from({length:q.folds+1},(_,k)=>{
   const stage=q.folds-k
   const side=(question.edges||['ขวา','ล่าง'])[stage]
   return fig(orient(question,sheet(stage,holes(q,stage),q.folds)),k===0?'หลังตัด':'คลี่ไปด้าน'+side)
 }).join('')
}
function canAnimate(q){
 return !!(q?.fold)
}
function animate(parent,question,options){
 const q=pattern(question)
 const cfg=QuestionConfig.paperFold
 const edges=question.edges||['ขวา','ล่าง']
 const board=block(parent,'quizBoard topBoard foldReveal','')
 const stage=block(board,'revealStage foldRevealStage','')
 const status=block(board,'foldLegend','')
 const drawHalf=(cut,folds)=>{
   return '<rect width="50" height="100" fill="#83cbe9"/>'+
     '<path d="M50 100H0V0H50" fill="none" stroke="#194969" stroke-width="2.5"/>'+
     '<g fill="white" stroke="white" stroke-width=".65">'+cut+'</g>'
 }
 const drawQuarter=cut=>{
   return '<rect width="50" height="50" fill="#83cbe9"/>'+
     '<path d="M0 50V0H50" fill="none" stroke="#194969" stroke-width="2.5"/>'+
     '<g fill="white" stroke="white" stroke-width=".65">'+cut+'</g>'
 }
 const renderFrame=t=>{
   const p=Math.min(1,t/cfg.holdEnd)
   let inner='',caption=''
   if(q.folds===1){
     const e=p*p*(3-2*p)
     const sx=2*e-1
     const base=drawHalf(holes(q,1),1)
     const shade=Math.round((1-Math.abs(sx))*28)/100
     const flap='<g transform="translate(50 0) scale('+Math.round(sx*1000)/1000+' 1) translate(-50 0)">'+
       '<rect width="50" height="100" fill="'+(sx<0?'#a7dcf2':'#83cbe9')+'"/>'+
       (shade>0.02?'<rect width="50" height="100" fill="#143e59" opacity="'+shade+'"/>':'')+
       '<path d="M50 100H0V0H50" fill="none" stroke="#194969" stroke-width="2.5"/>'+
       '<g fill="white" stroke="white" stroke-width=".65">'+holes(q,1)+'</g></g>'
     const crease='<path d="M50 0V100" fill="none" stroke="#194969" stroke-width="2" stroke-dasharray="5 3"/>'
     inner=p>=1?sheet(0,holes(q,0),1):'<svg viewBox="-7 -7 114 114" aria-hidden="true">'+base+flap+crease+'</svg>'
     caption=p>=1?(question.reverse?'คลี่แผ่นพับคำตอบออกแล้วตรงกับภาพโจทย์':'คลี่ไปด้าน'+edges[0]+' ครบเต็มแผ่น'):'กำลังคลี่กระดาษไปด้าน'+edges[0]+'...'
   }else{
     if(p<0.5){
       const s=p/0.5,e=s*s*(3-2*s),sy=2*e-1
       const shade=Math.round((1-Math.abs(sy))*28)/100
       const base=drawQuarter(holes(q,2))
       const flap='<g transform="translate(0 50) scale(1 '+Math.round(sy*1000)/1000+') translate(0 -50)">'+
         '<rect width="50" height="50" fill="'+(sy<0?'#a7dcf2':'#83cbe9')+'"/>'+
         (shade>0.02?'<rect width="50" height="50" fill="#143e59" opacity="'+shade+'"/>':'')+
         '<path d="M0 50V0H50" fill="none" stroke="#194969" stroke-width="2.5"/>'+
         '<g fill="white" stroke="white" stroke-width=".65">'+holes(q,2)+'</g></g>'
       const crease='<path d="M50 0V50H0" fill="none" stroke="#194969" stroke-width="2" stroke-dasharray="5 3"/>'
       inner='<svg viewBox="-7 -7 114 114" aria-hidden="true">'+base+flap+crease+'</svg>'
       caption='ขั้นที่ 1: คลี่ไปด้าน'+edges[1]+'...'
     }else if(p<1){
       const s=(p-0.5)/0.5,e=s*s*(3-2*s),sx=2*e-1
       const shade=Math.round((1-Math.abs(sx))*28)/100
       const halfHoles=holes(q,1)
       const base=drawHalf(halfHoles,2)
       const flap='<g transform="translate(50 0) scale('+Math.round(sx*1000)/1000+' 1) translate(-50 0)">'+
         '<rect width="50" height="100" fill="'+(sx<0?'#a7dcf2':'#83cbe9')+'"/>'+
         (shade>0.02?'<rect width="50" height="100" fill="#143e59" opacity="'+shade+'"/>':'')+
         '<path d="M50 100H0V0H50" fill="none" stroke="#194969" stroke-width="2.5"/>'+
         '<g fill="white" stroke="white" stroke-width=".65">'+halfHoles+'</g></g>'
       const crease='<path d="M50 0V100M0 50H50" fill="none" stroke="#194969" stroke-width="2" stroke-dasharray="5 3"/>'
       inner='<svg viewBox="-7 -7 114 114" aria-hidden="true">'+base+flap+crease+'</svg>'
       caption='ขั้นที่ 2: คลี่ไปด้าน'+edges[0]+'...'
     }else{
       inner=sheet(0,holes(q,0),2)
       caption=question.reverse?'คลี่แผ่นพับคำตอบออกแล้วตรงกับภาพโจทย์':'คลี่ครบทั้งสองรอยพับแล้ว'
     }
   }
   stage.innerHTML=orient(question,inner,false)
   status.textContent=caption
 }
 if(typeof RevealPlayer!=='undefined'){
   RevealPlayer.mount(board,{
     durationMs:cfg.revealMs,
     onFrame:renderFrame,
     mandatory:!!options?.mandatory,
     lockTargets:options?.lockTargets,
     onFirstComplete:options?.onFirstComplete,
     startDelayMs:options?.startDelayMs,
     onStart:options?.onStart
   })
 }else renderFrame(1)
 return board
}
return {
 prompt:q=>orient(q,q.reverse?sheet(0,holes(pattern(q),0)):folded(pattern(q),q.edges),!q.reverse),
 choice:(q,i)=>orient(q,q.reverse?folded(pattern(q,i),q.edges):sheet(0,q.paper?holes(pattern(q,i),0):options(q.fold-1)[i]),q.reverse===true),
 unfold,canAnimate,animate
}
})();
