// Shared projection and SVG primitives for stacks and Top View objects.
const CubeStackArt=(()=>{
 const ink='#23475b',orange='#f07826'
 function picture(model,view=null,arrow=false,drawObject=null){
   const top=!!view
   const iso=!top&&model.kind==='blocks'
   // Unit steps along width, depth and height all project to length one.
   const project=(x,y,z)=>[(x+y)*Math.sqrt(3)/2,(x-y)/2-z]
   const parts=[],points=[]
   const xy=([x,y,z=0])=>{
     const p=top?[x,-y]:iso?project(x,y,z):[x+.44*y,-.84*y-.60*z]
     points.push(p)
     return iso?p.join(','):p.map(n=>Math.round(n*100)/100).join(',')
   }
   function poly(pts,fill,stroke=ink,width=.047){
     parts.push('<polygon points="'+pts.map(xy).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>')
   }
   function rect(x,y,z,w,d,fill,stroke=ink){
     poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,stroke)
   }
   function box(x,y,z,w,d,h,fill,front,side){
     const X=x+w,Y=y+d,Z=z+h
     if(!top){
       poly([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],side)
       poly([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],front)
     }
     rect(x,y,Z,w,d,fill)
   }
   const counting=!!model.countMode
   if(model.kind==='blocks'){
     const cells=top?view.map(([x,y,m])=>[x,y,1,m]):model.stacks
     for(const [x,y,h,marked] of cells.slice().sort((a,b)=>b[1]-a[1]||a[0]-b[0])){
       for(let z=0;z<h;z++){
         const accent=marked&&z===h-1
         if(accent&&counting){
           box(x,y,z,1,1,1,'#303943','#171e27','#080d14')
           continue
         }
         box(x,y,z,1,1,1,accent?'#15569d':'#fffdf4','#f2d6a2','#d69e65')
         if(accent)rect(x+.37,y+.37,z+1,.26,.26,'#fff','none')
       }
     }
   }else drawObject(model,view||model,{top,box,poly,rect,ink})
   if(iso&&!counting){
     const front=Math.max(...model.stacks.filter(p=>p[1]===0).map(p=>p[0]))
     const a=xy([front+.08,-.23,0]),b=xy([front+.92,-.23,0])
     parts.push('<path d="M'+a+'L'+b+'" stroke="'+orange+'" stroke-width=".12" stroke-linecap="round"/>')
   }
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
   const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys)
   const center=(minX+maxX)/2
   if(!iso&&!counting)parts.push('<path d="M'+(center-.62)+' '+(maxY+.24)+'h1.24" stroke="'+orange+'" stroke-width=".12" stroke-linecap="round"/>')
   if(arrow)parts.push('<path transform="translate('+center+' '+(minY-.12)+')" d="M-.12 -.76H.12V-.4H.35L0 0L-.35 -.4H-.12Z" fill="'+ink+'"/>')
   const pad=arrow?1:.1
   return '<svg aria-hidden="true" viewBox="'+[minX-.12,minY-pad,maxX-minX+.24,maxY-minY+pad+.39].join(' ')+'" stroke-linejoin="round">'+parts.join('')+'</svg>'
 }
 // Render isometric stacks with per-cube styling, vertical layer separation and top-most count badges.
 function renderReveal(model,options={}){
   const project=(x,y,z)=>[(x+y)*Math.sqrt(3)/2,(x-y)/2-z]
   const layerGap=options.layerGap||0
   const maxLayerGap=Math.max(layerGap,options.maxLayerGap||0)
   const rowGap=options.rowGap||0
   const maxRowGap=Math.max(rowGap,options.maxRowGap||0)
   const cubeStyle=options.cubeStyle||(()=>({}))
   const stacks=model.stacks||[]
   const maxH=Math.max(1,...stacks.map(p=>p[2]))
   // Compute a fixed viewBox using both gap=0 and max gaps so SVG never resizes mid-animation.
   const bounds=[]
   for(const [gap,rg] of [[0,0],[maxLayerGap,maxRowGap]]){
     for(const [x,y,h] of stacks){
       const gx=x*(1+rg),gy=y*(1+rg)
       for(let z=0;z<h;z++){
         const z0=z*(1+gap)
         for(const dx of [0,1])for(const dy of [0,1])for(const dz of [0,1])bounds.push(project(gx+dx,gy+dy,z0+dz))
       }
     }
   }
   const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
   const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys)
   const parts=[],badges=[]
   const fmt=p=>p.map(n=>Math.round(n*1000)/1000).join(',')
   function drawCube(x,y,z,marked){
     const st=cubeStyle(x,y,z,marked)||{}
     const gx=x*(1+rowGap),gy=y*(1+rowGap)
     const z0=z*(1+layerGap)+(st.liftZ||0)
     const X=gx+1,Y=gy+1,Z=z0+1
     const stroke=st.stroke||ink
     const sw=st.strokeWidth||.047
     const op=st.opacity===undefined?1:st.opacity
     const fill=st.fill||'#fffdf4',front=st.front||'#f2d6a2',side=st.side||'#d69e65'
     const poly=(pts,f)=>'<polygon points="'+pts.map(p=>fmt(project(...p))).join(' ')+'" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
     const grp='<g'+(op<1?' opacity="'+Math.round(op*100)/100+'"':'')+'>'+
       poly([[X,gy,z0],[X,Y,z0],[X,Y,Z],[X,gy,Z]],side)+
       poly([[gx,gy,z0],[X,gy,z0],[X,gy,Z],[gx,gy,Z]],front)+
       poly([[gx,gy,Z],[X,gy,Z],[X,Y,Z],[gx,Y,Z]],fill)+
       '</g>'
     parts.push(grp)
     if(st.label!==undefined&&st.label!==null&&st.label!==''){
       const [cx,cy]=project(gx+.5,gy+.5,Z+.05)
       const lop=st.labelOpacity===undefined?1:st.labelOpacity
       badges.push('<g transform="translate('+fmt([cx,cy])+')"'+(lop<1?' opacity="'+Math.round(lop*100)/100+'"':'')+'>'+
         '<circle r=".32" fill="'+(st.labelBg||'#0f766e')+'" stroke="#fff" stroke-width=".06"/>'+
         '<text y=".13" text-anchor="middle" font-size=".4" font-weight="700" font-family="system-ui,sans-serif" fill="'+(st.labelFill||'#fff')+'">'+st.label+'</text>'+
         '</g>')
     }
   }
   const sorted=stacks.slice().sort((a,b)=>b[1]-a[1]||a[0]-b[0])
   if(layerGap>0.01){
     for(let z=0;z<maxH;z++){
       for(const [x,y,h,marked] of sorted){
         if(z<h)drawCube(x,y,z,marked&&z===h-1)
       }
     }
   }else{
     for(const [x,y,h,marked] of sorted){
       for(let z=0;z<h;z++)drawCube(x,y,z,marked&&z===h-1)
     }
   }
   return '<svg aria-hidden="true" viewBox="'+[minX-.22,minY-.42,maxX-minX+.44,maxY-minY+.82].join(' ')+'" stroke-linejoin="round">'+parts.join('')+badges.join('')+'</svg>'
 }
 return {picture,renderReveal}
})()
