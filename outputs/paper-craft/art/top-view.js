// Orthographic projections share a front edge. Hidden side faces are omitted in plan view.
const TopViewArt=(()=>{
 const palette=[['#fa8866','#d95a42'],['#62c9b1','#269f91'],['#9b98ec','#7262ce']]
 function picture(model,view=null,arrow=false){
   return CubeStackArt.picture(model,view,arrow,drawObject)
 }
 function drawObject(model,plane,{top,box,poly,rect,ink}){
   const [light,dark]=palette[model.color]
   const {left,back,detail}=plane
   if(model.kind==='house'){
     if(!top){
       box(.12,.1,0,2.76,3.2,1.55,'#ffe9ac','#ffdc91','#ecc17c')
       poly([[.12,.1,1.55],[1.5,.1,2.3],[2.88,.1,1.55]],'#ffdc91')
       poly([[1.12,.1,0],[1.88,.1,0],[1.88,.1,1.18],[1.12,.1,1.18]],'#865333')
       poly([[.34,.1,.58],[.89,.1,.58],[.89,.1,1.16],[.34,.1,1.16]],'#a6edff')
     }
     const roof=(x,y)=>[x,y,2.3-Math.abs(x-1.5)*.54]
     for(const x of [0,1.5])poly([roof(x,0),roof(x+1.5,0),roof(x+1.5,3.4),roof(x,3.4)],x?dark:light)
     for(let i=0;i<detail;i++){
       const x=left?1.93:.43,y=detail===1?1.3:.57+1.52*i
       poly([roof(x,y),roof(x+.64,y),roof(x+.64,y+.79),roof(x,y+.79)],'#bdedff')
     }
     const cx=left?.74:2.26,cy=back?2.57:.83
     box(cx-.29,cy-.29,1.76,.58,.58,1.23,'#f5e6d5','#fff5e1','#d9bc9a')
     rect(cx-.16,cy-.16,2.99,.32,.32,ink)
   }else{
     // Wheels protrude beyond the deck on both sides.
     for(const y of [.64,3.26])for(const x of [-.25,1.97]){
       box(x,y,0,.38,.6,.35,'#4d6880','#30485f','#30485f')
     }
     const rim=z=>Array.from({length:2},(_,j)=>Array.from({length:13},(_,i)=>{
       const a=(j+i/12)*Math.PI
       return [1.05+1.05*Math.cos(a),(j?.85:3.65)+.85*Math.sin(a),z]
     })).flat()
     const lower=rim(.34),upper=rim(.62)
     if(!top)poly([...lower.slice(12),lower[0],upper[0],...upper.slice(12).reverse()],dark)
     poly(upper,light)
     const x=left?.62:1.48,y=back?3.43:1.07
     poly([[x,y-.44,.62],[x+.4,y,.62],[x,y+.44,.62],[x-.4,y,.62]],'#ffdf52')
     for(let i=0;i<detail;i++)rect(.24,(back?.87:3.39)+(i-(detail-1)/2)*.45,.62,1.62,.22,'#fffdf3')
   }
 }
 function render(parent,q,solved=false){
   const el=block(parent,'quizBoard topBoard','')
   el.innerHTML=picture(q.model,null,true)+(solved?picture(q.model,q.views[q.k]):'')
   block(el,'foldLegend','ให้เส้นสีส้มอยู่ด้านล่าง')
   return el
 }
 function canAnimate(q){
   return !!(q?.topView&&q.model&&Array.isArray(q.views)&&q.views[q.k])
 }
 function orbitSvg(model,e){
   const stacks=model.stacks||[]
   const maxX=Math.max(...stacks.map(p=>p[0]))+1,maxY=Math.max(...stacks.map(p=>p[1]))+1
   const cx0=maxX/2,cy0=maxY/2
   const makeProject=t=>{
     const yaw=(Math.PI/4)*(1-t)
     const pitch=(32*Math.PI/180)+(58*Math.PI/180)*t
     const cy=Math.cos(yaw),sy=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
     return (x,y,z=0)=>{
       const rx=x-cx0,ry=y-cy0
       const u=rx*cy+ry*sy
       const v=-rx*sy+ry*cy
       return {x:u,y:-v*sp-z*cp,depth:-v}
     }
   }
   // Compute a stable viewBox across the full rotation so the SVG never jumps mid-animation.
   const allPts=[]
   for(const s of [0,.25,.5,.75,1]){
     const pr=makeProject(s)
     for(const [x,y,h] of stacks){
       for(const dx of [0,1])for(const dy of [0,1])for(const dz of [0,h])allPts.push(pr(x+dx,y+dy,dz))
     }
     allPts.push(pr(0,-.35,0),pr(maxX,-.35,0))
   }
   const minX=Math.min(...allPts.map(p=>p.x)),maxBX=Math.max(...allPts.map(p=>p.x))
   const minY=Math.min(...allPts.map(p=>p.y)),maxBY=Math.max(...allPts.map(p=>p.y))
   const pr=makeProject(e)
   const pitch=(32*Math.PI/180)+(58*Math.PI/180)*e
   const yaw=(Math.PI/4)*(1-e)
   const showSides=Math.cos(pitch)>0.015
   const fmt=p=>p.x.toFixed(3)+','+p.y.toFixed(3)
   const poly=(pts,fill,stroke='#23475b',w=.047)=>
     '<polygon points="'+pts.map(p=>fmt(pr(...p))).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
   // Sort stacks back-to-front in camera space for the current frame.
   const sorted=stacks.slice().sort((a,b)=>pr(a[0]+.5,a[1]+.5,0).depth-pr(b[0]+.5,b[1]+.5,0).depth)
   const parts=[]
   for(const [x,y,h,marked] of sorted){
     for(let z=0;z<h;z++){
       const accent=marked&&z===h-1
       const X=x+1,Y=y+1,Z=z+1
       if(showSides){
         // Front/back/side faces visible from the current yaw angle.
         if(Math.cos(yaw)>=0)parts.push(poly([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],'#f2d6a2'))
         if(Math.sin(yaw)>=0)parts.push(poly([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],'#d69e65'))
       }
       parts.push(poly([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],accent?'#15569d':'#fffdf4'))
       if(accent)parts.push(poly([[x+.37,y+.37,Z+.005],[x+.63,y+.37,Z+.005],[x+.63,y+.63,Z+.005],[x+.37,y+.63,Z+.005]],'#fff','none',0))
     }
   }
   // Front orange indicator line rotates smoothly with the base to sit directly underneath Top View.
   const midFront=maxX/2
   const halfLen=Math.min(.62,maxX*.35)
   const fa=pr(midFront-halfLen,-.24,0),fb=pr(midFront+halfLen,-.24,0)
   parts.push('<path d="M'+fmt(fa)+'L'+fmt(fb)+'" stroke="#f07826" stroke-width=".12" stroke-linecap="round"/>')
   const pad=.18
   return '<svg aria-hidden="true" viewBox="'+[minX-pad,minY-pad,maxBX-minX+pad*2,maxBY-minY+pad*2].join(' ')+'" stroke-linejoin="round">'+parts.join('')+'</svg>'
 }
 function objectOrbitSvg(model,e){
   const pr=([x,y,z=0])=>[x+.44*(1-e)*y,-(.84+.16*e)*y-.6*(1-e)*z]
   const parts=[],points=[]
   const xy=p=>{const q=pr(p);points.push(q);return q.map(n=>Math.round(n*100)/100).join(',')}
   const poly=(pts,fill,stroke='#23475b',w=.047)=>
     parts.push('<polygon points="'+pts.map(xy).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>')
   const rect=(x,y,z,w,d,fill,stroke='#23475b')=>
     poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,stroke)
   const box=(x,y,z,w,d,h,fill,front,side)=>{
     const X=x+w,Y=y+d,Z=z+h
     if(1-e>0.015){
       poly([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],side)
       poly([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],front)
     }
     rect(x,y,Z,w,d,fill)
   }
   drawObject(model,model,{top:1-e<=0.015,box,poly,rect,ink:'#23475b'})
   // Stable viewBox across all tilt frames so SVG never jumps mid-animation.
   const bounds=[]
   for(const s of [0,1]){
     const ps=([x,y,z=0])=>[x+.44*(1-s)*y,-(.84+.16*s)*y-.6*(1-s)*z]
     const bx=model.kind==='house'?[0,3]:[-.25,2.35],by=model.kind==='house'?[0,3.4]:[0,4.5],bz=[0,3]
     for(const x of bx)for(const y of by)for(const z of bz)bounds.push(ps([x,y,z]))
   }
   const minX=Math.min(...bounds.map(p=>p[0])),maxX=Math.max(...bounds.map(p=>p[0]))
   const minY=Math.min(...bounds.map(p=>p[1])),maxY=Math.max(...bounds.map(p=>p[1]))
   const center=(minX+maxX)/2
   parts.push('<path d="M'+(center-.62)+' '+(maxY+.24)+'h1.24" stroke="#f07826" stroke-width=".12" stroke-linecap="round"/>')
   return '<svg aria-hidden="true" viewBox="'+[minX-.12,minY-.12,maxX-minX+.24,maxY-minY+.52].join(' ')+'" stroke-linejoin="round">'+parts.join('')+'</svg>'
 }
 function objectDiffMarks(kind,view,correct){
   const hatchRect=(x,y,w,h)=>{
     const x0=x,y0=-(y+h),step=Math.min(w,h)*.45
     let s='<rect x="'+x0.toFixed(2)+'" y="'+y0.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" fill="#f1f5f9" fill-opacity=".7" stroke="#94a3b8" stroke-width=".05" stroke-dasharray=".12 .09"/>'
     for(let d=step;d<w+h;d+=step){
       const px1=x0+Math.max(0,d-h),py1=y0+Math.min(h,d)
       const px2=x0+Math.min(w,d),py2=y0+Math.max(0,d-w)
       if(px2>px1)s+='<path d="M'+px1.toFixed(2)+' '+py1.toFixed(2)+'L'+px2.toFixed(2)+' '+py2.toFixed(2)+'"/>'
     }
     return s
   }
   const crossRect=(x,y,w,h)=>{
     const mx=Math.min(w,h)*.18,x0=x+mx,x1=x+w-mx,y0=-(y+h)+mx,y1=-y-mx
     return '<path d="M'+x0.toFixed(2)+' '+y0.toFixed(2)+'L'+x1.toFixed(2)+' '+y1.toFixed(2)+'M'+x0.toFixed(2)+' '+y1.toFixed(2)+'L'+x1.toFixed(2)+' '+y0.toFixed(2)+'"/>'
   }
   let hatch='',crosses=''
   if(kind==='house'){
     const chim=v=>[v.left?.74:2.26,v.back?2.57:.83]
     const [vx,vy]=chim(view),[cx,cy]=chim(correct)
     if(vx!==cx||vy!==cy){
       crosses+=crossRect(vx-.29,vy-.29,.58,.58)
       hatch+=hatchRect(cx-.29,cy-.29,.58,.58)
     }
     const wins=v=>Array.from({length:v.detail},(_,i)=>[v.left?1.93:.43,v.detail===1?1.3:.57+1.52*i])
     const vw=wins(view),cw=wins(correct)
     const key=([x,y])=>x.toFixed(2)+','+y.toFixed(2)
     const vSet=new Set(vw.map(key)),cSet=new Set(cw.map(key))
     for(const p of vw)if(!cSet.has(key(p)))crosses+=crossRect(p[0],p[1],.64,.79)
     for(const p of cw)if(!vSet.has(key(p)))hatch+=hatchRect(p[0],p[1],.64,.79)
   }else{
     const sym=v=>[v.left?.62:1.48,v.back?3.43:1.07]
     const [vx,vy]=sym(view),[cx,cy]=sym(correct)
     if(vx!==cx||vy!==cy){
       crosses+=crossRect(vx-.4,vy-.44,.8,.88)
       hatch+=hatchRect(cx-.4,cy-.44,.8,.88)
     }
     const stripes=v=>Array.from({length:v.detail},(_,i)=>(v.back?.87:3.39)+(i-(v.detail-1)/2)*.45)
     const vs=stripes(view),cs=stripes(correct)
     const key=y=>y.toFixed(2)
     const vSet=new Set(vs.map(key)),cSet=new Set(cs.map(key))
     for(const y of vs)if(!cSet.has(key(y)))crosses+=crossRect(.24,y,1.62,.22)
     for(const y of cs)if(!vSet.has(key(y)))hatch+=hatchRect(.24,y,1.62,.22)
   }
   return '<g class="tvDiffMarks">'+
     (hatch?'<g stroke="#94a3b8" stroke-width=".055" stroke-linecap="round">'+hatch+'</g>':'')+
     (crosses?'<g stroke="#ef3038" stroke-width=".11" stroke-linecap="round">'+crosses+'</g>':'')+
     '</g>'
 }
 function animate(parent,q,options){
   const cfg=QuestionConfig.topView
   const el=block(parent,'quizBoard topBoard topViewReveal','')
   const stage=block(el,'revealStage topViewRevealStage','')
   const status=block(el,'foldLegend','')
   const kind=q.model.kind
   const span=Math.max(.01,cfg.projEnd-cfg.projStart)
   const order=Array.isArray(options?.order)&&options.order.length===q.views.length?options.order:q.a
   const correctView=q.views[q.k]
   const cards=block(el,'answers','')
   if(kind==='blocks'){
     const correctMap=new Map(correctView.map(c=>[c[0]+','+c[1],!!c[2]]))
     order.forEach((answer,slot)=>{
       const idx=q.a.indexOf(answer)
       const view=q.views[idx]
       const card=block(cards,'imageChoice','')
       block(card,'choiceLetter','กขคง'[slot]||String(slot+1))
       const glyph=block(card,'quizGlyph','')
       let svg=picture(q.model,view)
       if(idx===q.k){
         card.classList.add('overlayCorrect')
         glyph.innerHTML=svg
         return
       }
       const viewMap=new Map(view.map(c=>[c[0]+','+c[1],!!c[2]]))
       // Views are normalized to minX=0,minY=0; align correctView to view by max overlap before diffing.
       let best={ox:0,oy:0,score:-1}
       for(const ox of [-2,-1,0,1,2])for(const oy of [-2,-1,0,1,2]){
         let overlap=0,markerMatch=0
         for(const [x,y,m] of view){
           const hit=correctMap.get((x-ox)+','+(y-oy))
           if(hit!==undefined){
             overlap++
             if(!!m===hit)markerMatch++
           }
         }
         const score=overlap*100+markerMatch*10-(Math.abs(ox)+Math.abs(oy))
         if(score>best.score)best={ox,oy,score}
       }
       const alignedCorrect=correctView.map(([x,y,m])=>[x+best.ox,y+best.oy,m])
       const alignedMap=new Map(alignedCorrect.map(c=>[c[0]+','+c[1],!!c[2]]))
       let hatch='',crosses=''
       // Missing blocks (present in aligned correct Top View, absent in this choice): gray diagonal hatch.
       for(const [x,y] of alignedCorrect){
         if(viewMap.has(x+','+y))continue
         const x0=x,y0=-(y+1),step=.25
         hatch+='<rect x="'+x0+'" y="'+y0+'" width="1" height="1" fill="#f1f5f9" fill-opacity=".55" stroke="#94a3b8" stroke-width=".05" stroke-dasharray=".12 .09"/>'
         for(let d=step;d<2-step/2;d+=step){
           hatch+='<path d="M'+(x0+Math.max(0,d-1)).toFixed(2)+' '+(y0+Math.min(1,d)).toFixed(2)+'L'+(x0+Math.min(1,d)).toFixed(2)+' '+(y0+Math.max(0,d-1)).toFixed(2)+'"/>'
         }
       }
       // Extra blocks (present in this choice, absent in aligned correct Top View) or wrong marker position: red X.
       for(const [x,y,m] of view){
         const key=x+','+y
         if(!alignedMap.has(key)||(!!m&&!alignedMap.get(key))){
           const x0=x+.2,x1=x+.8,y0=-(y+.8),y1=-(y+.2)
           crosses+='<path d="M'+x0.toFixed(2)+' '+y0.toFixed(2)+'L'+x1.toFixed(2)+' '+y1.toFixed(2)+'M'+x0.toFixed(2)+' '+y1.toFixed(2)+'L'+x1.toFixed(2)+' '+y0.toFixed(2)+'"/>'
         }
       }
       // Expand viewBox to union of view + alignedCorrect so missing hatched blocks are never clipped.
       const all=[...view,...alignedCorrect]
       const minX=Math.min(...all.map(c=>c[0])),maxX=Math.max(...all.map(c=>c[0]))+1
       const minY=Math.min(...all.map(c=>-(c[1]+1))),maxY=Math.max(...all.map(c=>-c[1]))
       svg=svg.replace(/viewBox="[^"]+"/, 'viewBox="'+[minX-.12,minY-.1,maxX-minX+.24,maxY-minY+.49].join(' ')+'"')
       const diffMarks='<g class="tvDiffMarks">'+
         (hatch?'<g stroke="#94a3b8" stroke-width=".065" stroke-linecap="round">'+hatch+'</g>':'')+
         (crosses?'<g stroke="#ef3038" stroke-width=".13" stroke-linecap="round">'+crosses+'</g>':'')+
         '</g>'
       glyph.innerHTML=svg.replace('</svg>',diffMarks+'</svg>')
     })
   }else{
     order.forEach((answer,slot)=>{
       const idx=q.a.indexOf(answer)
       const view=q.views[idx]
       const card=block(cards,'imageChoice','')
       block(card,'choiceLetter','กขคง'[slot]||String(slot+1))
       const glyph=block(card,'quizGlyph','')
       let svg=picture(q.model,view)
       if(idx===q.k){
         card.classList.add('overlayCorrect')
         glyph.innerHTML=svg
       }else{
         glyph.innerHTML=svg.replace('</svg>',objectDiffMarks(kind,view,correctView)+'</svg>')
       }
     })
   }
   const renderFrame=t=>{
     const p=Math.max(0,Math.min(1,(t-cfg.projStart)/span))
     const e=p*p*(3-2*p)
     const svg=kind==='blocks'?orbitSvg(q.model,e):objectOrbitSvg(q.model,e)
     stage.innerHTML='<div class="tvOrbit" style="display:flex;justify-content:center;width:100%">'+svg+'</div>'
     if(cards.classList)cards.classList.toggle('overlayCompared',p>=1)
     if(p<=0){
       status.textContent='เริ่มจากมุมมองเฉียง (เส้นสีส้มคือด้านหน้า)'
     }else if(p<1){
       status.textContent='กำลังหมุนกล้องขึ้นไปมองจากด้านบน...'
     }else{
       status.textContent='กากบาทแดง = เกิน/ผิดตำแหน่ง • แรเงาเทา = ช่องที่ขาด'
     }
   }
   if(typeof RevealPlayer!=='undefined'){
     RevealPlayer.mount(el,{
       durationMs:cfg.revealMs,
       onFrame:renderFrame,
       mandatory:!!options?.mandatory,
       lockTargets:options?.lockTargets,
       onFirstComplete:options?.onFirstComplete,
       startDelayMs:options?.startDelayMs,
       onStart:options?.onStart
     })
   }else renderFrame(1)
   return el
 }
 return {render,picture,choice:(q,i)=>picture(q.model,q.views[i]),canAnimate,animate}
})()
