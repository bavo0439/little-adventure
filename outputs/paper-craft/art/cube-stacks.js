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
 return {picture}
})()
