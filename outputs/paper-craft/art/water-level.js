const WaterLevelArt=(()=>{
 // Heights are measured in divisions from the bottom. Widths are
 // interpolated at the actual fill height for tapered containers.
 function glass(x,y,bottom,rim,h,water,ticks=true){
   const full=QuestionConfig.waterLevel.divisions,step=h/full
   const half=n=>(bottom+(rim-bottom)*n/full)/2
   const path=(n,w=half(n))=>'M-'+w+' '+(-step*n)+'L-'+bottom/2+' 0H'+bottom/2+'L'+w+' '+(-step*n)
   let svg='<g transform="translate('+x+' '+y+')"><path d="'+path(full)+'" fill="#fff"/>'
   if(water>0)svg+='<path d="'+path(water)+'Z" fill="#93dcf5"/><path d="M-'+half(water)+' '+(-water*step)+'H'+half(water)+'" stroke="#127fae" stroke-width="3"/>'
   if(ticks)for(let n=1;n<full;n++)svg+='<path d="M-'+half(n)+' '+(-step*n)+'h'+(n===full/2?14:8)+'" stroke="#274659" stroke-width="2"/>'
   return svg+'<path d="'+path(full)+'" stroke="#274659" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>'
 }
 function spoon(x,kind){
   return '<g transform="translate('+x+' 35)" stroke="#394e60" stroke-width="2" stroke-linejoin="round">'+
     '<path d="M-18 0Q-6 -25 7 0Z" fill="'+(kind==='salt'?'#fff':kind==='sour'?'#bada70':'#ffdc80')+'"/>'+
     '<path d="M-19 0H6L18 -7Q23 -7 21 -2L7 5Q-7 19 -19 0Z" fill="#afc6d6"/></g>'
 }
 function tube({angle=0,shorten=0,left=96-Math.max(0,shorten),right=96+Math.min(0,shorten),water,offset,outer=66,inner=32,tiltSurface=false,tallRise=0},progress){
   const pouring=progress!==undefined&&!angle
   if(pouring)water*=(1+2*progress)/3
   else if(progress!==undefined)angle*=progress
   const tilted=tiltSurface&&progress===undefined&&angle!==0
   const shortLeft=left<right
   const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
   const turn=(x,y)=>[x*c-y*s,x*s+y*c]
   const lip=x=>turn(x,x<0?-left:-right)
   // Intersect each slanted wall with the horizontal surface in screen coordinates.
   function surface(x){
     if(tilted)return turn(x,-water)
     const isTall=shortLeft?x>0:x<0
     const h=tallRise&&isTall&&progress===undefined?water+tallRise:x<0?water+offset:water-offset
     return [x/c+h*s,-h*c]
   }
   const seg=(a,b)=>'M'+surface(a)+(tilted?'L'+surface(b):'H'+surface(b)[0])
   const arc=(r,reverse)=>'A'+r+' '+r+' 0 0 '+(reverse?1:0)+' '+turn(reverse?-r:r,0)
   const wall=(r,end)=>'M'+end(-r)+'L'+turn(-r,0)+arc(r,false)+'L'+end(r)
   const fill=end=>wall(outer,end)+'L'+end(inner)+'L'+turn(inner,0)+arc(inner,true)+'L'+end(-inner)+'Z'
   // Fit all four choices using the same bounds, independent of the waterline.
   const tips=[-outer,-inner,inner,outer].map(lip)
   const minX=Math.min(-outer,...tips.map(p=>p[0])),maxX=Math.max(outer,...tips.map(p=>p[0]))
   const minY=Math.min(...tips.map(p=>p[1])),scale=Math.min(164/(maxX-minX),178/(outer-minY))
   let guide=''
   if(progress!==undefined){
     const y=-water*c
     guide='<path d="M'+surface(-inner)+'H'+surface(inner)[0]+'" stroke="#ad4561" stroke-width="2" stroke-dasharray="5 4"/>'
     if(pouring&&progress<1)guide+='<path d="M'+(-(outer+inner)/2)+' '+(-left-5)+'V'+y+'" stroke="#36b4eb" stroke-width="5" opacity="'+Math.min(1,(1-progress)*10)+'"/>'
   }
   return '<g transform="translate(90 97) scale('+scale+') translate('+(-(minX+maxX)/2)+' '+(-(minY+outer)/2)+')">'+
     '<path fill="white" d="'+fill(lip)+'"/><path fill="#93dcf5" d="'+fill(surface)+'"/>'+guide+
     '<path fill="none" stroke="#127fae" stroke-width="3" d="'+seg(-outer,-inner)+seg(inner,outer)+'"/>'+
     '<path fill="none" stroke="#274659" stroke-width="4" stroke-linecap="round" d="'+wall(outer,lip)+wall(inner,lip)+'"/></g>'
 }
 function area(points){
   return Math.abs(points.reduce((sum,[x,y],i)=>{
     const [u,v]=points[(i+1)%points.length]
     return sum+x*v-u*y
   },0))/2
 }
 // Cut the rotated silhouette at a trial waterline, retaining the lower portion.
 function submerged(points,line){
   const out=[]
   for(let i=0;i<points.length;i++){
     const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
     if(y>=line)out.push([x,y])
     if((y>=line)!==(v>=line))out.push([x+(u-x)*(line-y)/(v-y),line])
   }
   return out
 }
 function tilted({form='glass',angle,surface,fill=.5},drainLine,progress){
   if(progress!==undefined){
     angle*=progress
     surface=0
   }
   const open=form==='glass',tank=form==='tank'
   const {x,top:upper,bottom}=QuestionConfig.waterLevel.tankWall
   const outline=open?[[-38,-64],[-38,64],[38,64],[38,-64]]:
     tank?[[-41,-57],[-x,upper],[-x,bottom],[-39,58],[39,58],[x,bottom],[x,upper],[41,-57]]:
     form==='flask'?[[-14,-66],[-14,-23],[-52,49],[-49,58],[49,58],[52,49],[14,-23],[14,-66]]:
     [[-16,-66],[-16,-40],[-33,-28],[-37,-19],[-37,54],[-30,61],[30,61],[37,54],[37,-19],[33,-28],[16,-40],[16,-66]]
   const radians=(angle-surface)*Math.PI/180,c=Math.cos(radians),s=Math.sin(radians)
   const points=outline.map(([x,y])=>[x*c-y*s,x*s+y*c])
   const target=area(points)*fill,ys=points.map(p=>p[1])
   let low=Math.min(...ys),high=Math.max(...ys)
   if(drainLine!==undefined)low=high=typeof drainLine==='function'?drainLine(low):drainLine
   else if(fill===1)high=low
   while(high-low>.001){
     const mid=(low+high)/2
     if(area(submerged(points,mid))>target)low=mid
     else high=mid
   }
   const water=submerged(points,low)
   const edge=water.filter(p=>p[1]===low).map(p=>p[0]).sort((a,b)=>a-b)
   let line=''
   for(let i=1;i<edge.length;i+=2)line+='M'+edge[i-1]+' '+low+'H'+edge[i]
   const cap=tank?48:21,top=tank?-70:-79
   return '<g transform="translate(90 97)"><g transform="rotate('+surface+')">'+
     (progress!==undefined?'<path d="M-86 '+low+'H86" stroke="#ad4561" stroke-width="2" stroke-dasharray="5 4"/>':'')+
     '<polygon points="'+points.join(' ')+'" fill="white"/>'+
     '<polygon points="'+water.join(' ')+'" fill="#93dcf5"/>'+
     (line?'<path d="'+line+'" stroke="#127fae" stroke-width="3"/>':'')+'</g>'+
     '<g transform="rotate('+angle+')" stroke="#274659" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+
     '<path d="M'+outline.join('L')+(open?'':'Z')+'" fill="none"/>'+
     (open?'':'<rect x="'+(-cap)+'" y="'+top+'" width="'+(2*cap)+'" height="14" rx="3" fill="#f7a544"/>'+
       '<path d="M-'+(cap-6)+' '+(top+5)+'H'+(cap-6)+'" stroke="#ffe4ac" stroke-width="3"/>')+'</g></g>'
 }
 function gridGlass(x,w,h,level,y=172,step=16){
     const full=QuestionConfig.waterLevel.divisions,width=w*step,height=h*step
     let lines=''
     for(let i=1;i<w;i++)lines+='M'+(x-width/2+i*step)+' '+y+'v-'+height
     for(let i=1;i<h;i++)lines+='M'+(x-width/2)+' '+(y-i*step)+'h'+width
     return glass(x,y,width,width,height,level*full/h,false)+
       '<path d="'+lines+'" fill="none" stroke="#34586a" stroke-opacity=".5" stroke-width="1.5"/>'
 }
 // Rotate about the pouring lip. Above half full the air forms a triangle,
 // below half full the remaining water forms one instead.
 function pourPicture(v,t,total){
   const full=QuestionConfig.waterLevel.divisions,vertical=!!v.from,sized=!!v.rightWidth
   const step=vertical?9:!sized?136/full:v.ticks===undefined?16:14
   const w=vertical?17*v.from:sized?v.leftWidth*step:62
   const h=vertical?72:sized?v.leftHeight*step:136
   const x=vertical?90:v.ticks===undefined?133:128,y=vertical?186:172
   const rim=y-(vertical?72:sized?v.rightHeight*step:136)
   const initial=vertical?v.water:v.left
   const capacity=vertical?full:(v.rightHeight??full)*(v.rightWidth??1)
   const lift=Math.min(1,t*6,(1-t)*6),p=Math.min(1,Math.max(0,(t*6-1)/4))
   const depth=initial*(1-p)*step
   const angle=lift*(depth>h/2?Math.atan2(2*(h-depth),w):Math.atan2(h*h,2*w*depth))
   const c=Math.cos(angle),s=Math.sin(angle)
   const ox=(vertical?90:47)+w/2,oy=vertical?80-h:172-h
   const px=ox+(x-ox)*lift,py=oy+(rim-20-oy)*lift
   const points=[[-w,0],[-w,h],[0,h],[0,0]].map(([a,b])=>[px+a*c-b*s,py+a*s+b*c])
   const line=py+(p===0?(h-depth)*c-w*s/2:0)
   const wet=submerged(points,line)
   const received=vertical?v.answer*p:total-initial*(v.leftWidth??1)*(1-p)
   const amount=Math.min(capacity,received)/(v.rightWidth??1)
   let art=vertical?glass(x,y,17*v.to,17*v.to,72,amount):mixPicture({...v,left:0,right:amount},false,total,true)
   art+='<polygon points="'+points.join(' ')+'" fill="white"/>'
   if(depth>0)art+='<polygon points="'+wet.join(' ')+'" fill="#93dcf5"/>'
   art+='<path d="M'+points.join('L')+'" fill="none" stroke="#274659" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
   if(p>0&&p<1){
     art+='<path d="M'+px+' '+py+'V'+(y-amount*step)+'" stroke="#159dd6" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 2" stroke-dashoffset="'+(-p*240)+'"/>'
   }
   if(received>capacity){
     const edge=x+(sized?step*v.rightWidth/2:31)
     art+='<path d="M'+(edge-9)+' '+rim+'q18 -10 18 14V'+y+'" fill="none" stroke="#127fae" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 7" stroke-dashoffset="'+(-t*310)+'"/>'
   }
   const left=Math.min(0,...points.map(a=>a[0]-5)),top=Math.min(0,...points.map(a=>a[1]-5))
   const scale=Math.min(180/(180-left),194/(194-top))
   return '<g transform="translate(90 190) scale('+scale+') translate(-90 -190) translate('+(-left/2)+' 0)">'+art+'</g>'
 }
 function mixPicture(v,solved,total,targetOnly=false){
   const full=QuestionConfig.waterLevel.divisions
   const sized=!!v.rightWidth,capacity=sized?v.rightWidth*v.rightHeight:full
   const amount=solved?Math.min(capacity,total)/(v.rightWidth??1):v.right
   const step=v.ticks===undefined?16:14,center=v.ticks===undefined?133:128
   function vessel(x,w,h,n){
     if(!v.ticks)return gridGlass(x,w,h,n,172,step)
     const width=w*step
     let ticks=''
     for(let i=1;i<w;i++)ticks+='M'+(x-width/2+i*step)+' 172v-6'
     return glass(x,172,width,width,h*step,n*full/h,false)+
       '<path d="'+ticks+Array.from({length:h-1},(_,i)=>'M'+(x-width/2)+' '+(172-(i+1)*step)+'h7').join('')+'" stroke="#274659" stroke-width="2"/>'
   }
   if(targetOnly)return sized?vessel(center,v.rightWidth,v.rightHeight,amount):glass(center,172,62,62,136,amount)
   let art=sized?vessel(47,v.leftWidth,v.leftHeight,solved?0:v.left)+vessel(center,v.rightWidth,v.rightHeight,amount):
     glass(47,172,62,62,136,solved?0:v.left)+glass(133,172,62,62,136,amount)
   art+='<path d="M63 22H117L105 12M117 22L105 32" stroke="#274659" stroke-width="5" fill="none" stroke-linecap="round"/>'
   if(solved&&total>capacity){
     const x=sized?center+step*v.rightWidth/2:164,y=sized?172-step*v.rightHeight:36
     art+='<g transform="translate('+x+' '+y+')"><path d="M-12 0Q9 -8 9 15V36" fill="none" stroke="#127fae" stroke-width="5" stroke-linecap="round"/><path d="M9 43Q-2 61 9 61Q20 61 9 43" fill="#127fae"/></g>'
   }
   return art
 }
 function drainRing(x,y){
   return '<circle cx="'+x+'" cy="'+y+'" r="7" fill="none" stroke="#e32824" stroke-width="3.5"/>'
 }
 function jet([x,y],side,depth,t){
   if(!(depth>0)||t===undefined||t>=1)return ''
   const reach=side*Math.min(40,Math.sqrt(depth)*5)
   return '<path d="M'+x+' '+y+' q'+reach+' 7 '+reach+' 160" fill="none" stroke="#159dd6" stroke-width="'+Math.min(5,Math.sqrt(depth))+'" stroke-dasharray="12 3" stroke-dashoffset="'+(-240*t)+'"/>'
 }
 function drainPicture(v,level,t){
   const line=-level
   let paths=[],holePoint,details=''
   if(!v.form){
     // Older saved questions only recorded the water and hole heights.
     const w=v.radius*.65
     paths=[[[-w,-Math.max(v.water,v.hole+10)],[-w,0],[w,0],[w,-v.water]]]
     holePoint=[-w,-v.hole]
   }else{
     const {point,foot,top,holePoint:mark}=WaterLevelQuiz.drainGeometry(v)
     holePoint=mark
     const r=v.width/2,h=v.height
     if(v.form==='tube'){
       const inner=r*.48
       const arc=radius=>Array.from({length:33},(_,i)=>{
         const t=Math.PI*i/32
         return point(-radius*Math.cos(t),-r+radius*Math.sin(t))
       })
       paths=[[point(-r,-h),...arc(r),point(r,-h)],
         [point(inner,-h),...arc(inner).reverse(),point(-inner,-h)]]
     }else{
       const body=[point(-top,-h),point(-foot,0),point(foot,0),point(top,-h)]
       if(v.form==='kettle'){
         const wall=f=>point(-foot+(foot-top)*f,-h*f)
         body.splice(1,0,wall(.65),point(-r-22,-h-5),point(-r-32,-h-5),wall(.24))
         details='<path d="M'+point(-top,-h)+'Q'+point(0,-h-38)+' '+point(top,-h)+'" fill="none" stroke="#274659" stroke-width="5"/>'
       }
       paths=[body]
     }
   }
   const points=paths.flat(),xs=points.map(p=>p[0])
   const center=(Math.min(...xs)+Math.max(...xs))/2
   const wet=submerged(points,line),edges=[]
   for(let i=0;i<points.length;i++){
     const [x,y]=points[i],[u,z]=points[(i+1)%points.length]
     if((y<=line)!==(z<=line))edges.push(x+(u-x)*(line-y)/(z-y))
   }
   edges.sort((a,b)=>a-b)
   let surface=''
   for(let i=1;i<edges.length;i+=2)surface+='M'+edges[i-1]+' '+line+'H'+edges[i]
   const walls=paths.map(p=>'M'+p.join('L')).join('')
   const outline=v.form==='kettle'?'M'+points.slice(0,3).join('L')+'M'+points.slice(3).join('L'):walls
   const outlet=p=>{
     const mark=p===v?holePoint:WaterLevelQuiz.drainGeometry({...v,...p}).holePoint
     return jet(mark,(p.side??-1)*Math.sign(v.angle||1),level-p.hole,t)+drainRing(...mark)
   }
   return '<path d="M7 182H173" stroke="#b4c6c6" stroke-width="2"/>'+
     '<g transform="translate('+(90-.9*center)+' 180) scale(.9)">'+details+
     '<polygon points="'+points.join(' ')+'" fill="white"/>'+
     '<polygon points="'+wet.join(' ')+'" fill="#93dcf5"/>'+
     '<path d="'+surface+'" stroke="#127fae" stroke-width="3"/>'+
     '<path d="'+outline+'" fill="none" stroke="#274659" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+
     outlet(v)+(v.second?outlet(v.second):'')+'</g>'
 }
 function experiment(q,v,solved,t){
   const full=QuestionConfig.waterLevel.divisions
   const value=WaterLevelQuiz.measure(q.kind,v)
   let art=''
   switch(q.kind){
     case 'salt':case 'sugar':case 'sour':
       for(let i=0;i<v.spoons;i++)art+=spoon(90+(i-(v.spoons-1)/2)*43,q.kind)
       if(v.ticks)art+=glass(90,181,v.width*15,v.width*15,120,v.water)
       else art+=v.width?gridGlass(90,v.width,full,v.water,181,15):glass(90,181,94,94,120,v.water)
       break
     case 'mix':art=t===undefined?mixPicture(v,solved,value):pourPicture(v,t,value);break
     case 'hole':
       if(v.form==='tank'){
         let level=value
         art=tilted(v,t!==undefined?top=>-(level=value+(-top-value)*(1-t)**2):solved?-value:undefined)
         for(const p of v.second?[v,v.second]:[v]){
           const point=[90+p.holeX,97-p.hole]
           art+=jet(point,p.side,level-p.hole,t)+drainRing(...point)
         }
         break
       }
       if(v.radius||v.form){art=drainPicture(v,t!==undefined?value+(v.water-value)*(1-t)**2:solved?value:v.water,t);break}
       art=glass(90,180,98,98,160,solved?value:v.water)+
         '<circle cx="139" cy="'+(180-160*v.hole/full)+'" r="7" fill="#d43932" stroke="#fff" stroke-width="2"/>'
       break
     case 'shape':{
       // Advance by volume, since equal rises in tapered vessels take unequal amounts.
       const level=t===undefined?(solved?value:0):WaterLevelQuiz.measure('shape',{...v,area:v.area*t})
       art=glass(90,177,16*v.bottom,16*v.rim,152,level,false)
       if(t>0&&t<1){
         const surface=177-152*level/full
         art+='<path d="M90 4V'+surface+'" stroke="#159dd6" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 3" stroke-dashoffset="'+(-240*t)+'"/>'
       }
       break
     }
     case 'tube':case 'tubePour':art=tube(v,t);break
     case 'tank':case 'tilt':art=tilted(v,undefined,t);break
     case 'transfer':
       if(t!==undefined){art=pourPicture(v,t);break}
       art=glass(90,80,17*v.from,17*v.from,72,v.water)+glass(90,186,17*v.to,17*v.to,72,v.answer)+
         '<path d="M90 88V106M81 98L90 106L99 98" stroke="#274659" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
       break
   }
   return '<svg viewBox="0 0 180 194" aria-hidden="true">'+art+'</svg>'
 }
 function marbleRevealScale(q,m,current){
   const cfg=QuestionConfig.waterLevel
   const raw=Math.max(...q.views.map(v=>Math.abs(WaterLevelQuiz.result(v,current)-v.base)))
   if(!(raw>0))return 1
   const room=current?m.base*cfg.revealDropRatio:(m.h-m.base)*cfg.revealRiseRatio
   return Math.max(1,room/raw)
 }
 function picture(q,m,solved,t){
 if(q.kind)return experiment(q,m,solved,t)
 const {w,h,r,n,base}=m,x=90-w/2,y=180-h
 const current=q.remove!==q.reverse,inside=solved?!current:current
 const u=t===undefined?Number(inside):current?1-t:t
 const fall=row=>Math.min(1,Math.max(0,u*Math.ceil(n/2)-row))
 let displaced=0
 for(let j=0;j<n;j++){
   const row=Math.floor(j/2),depth=180-base-28
   const travel=151-r-row*2*r
   displaced+=Math.min(1,Math.max(0,(fall(row)*travel-depth+r)/(2*r)))/n
 }
 const change=t===undefined?Number(solved):current?1-displaced:displaced
 const scale=solved?marbleRevealScale(q,m,current):1
 const level=base+(WaterLevelQuiz.result(m,current)-base)*scale*change
 let a='<svg viewBox="0 0 180 194" aria-hidden="true"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#fff"/>'+
 '<rect x="'+x+'" y="'+(180-level)+'" width="'+w+'" height="'+level+'" fill="#93dcf5"/>'+
 '<path d="M'+x+' '+(180-level)+'h'+w+'" stroke="#127fae" stroke-width="2.6"/>'+
 '<path d="M'+x+' '+y+'v'+h+'h'+w+'v-'+h+'" stroke="#274659" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
 for(let j=0;j<n;j++){
   const row=Math.floor(j/2),cols=Math.min(n-row*2,2),cx=90+(j%2-(cols-1)/2)*2*r,cy=28+fall(row)*(151-r-row*2*r)
   const from=90+(j-(n-1)/2)*(2*r+3),X=from+(cx-from)*Math.min(1,fall(row)*4)
   a+='<g transform="translate('+X+' '+cy+')"><circle r="'+r+'" fill="#ef8d42" stroke="#874825" stroke-width="2"/><circle cx="'+(-r*.31)+'" cy="'+(-r*.32)+'" r="'+r*.22+'" fill="#fff3cd"/></g>'
 }
 if(solved)a+='<path d="M'+(x-8)+' '+(180-base)+'h'+(w+16)+'" stroke="#ad4561" stroke-width="1.6" stroke-dasharray="5 4"/>'
 return a+'</svg>'
}
 function tubePourPrompt(q,t){
   const base=q.views[q.k],short=q.short,tall=Math.max(base.left,base.right)
   const {inner,outer,left,right}=base,tallLeft=left>right
   const rising=t!==undefined?Math.min(1,t/0.45):0
   const water=t===undefined?q.startWater:q.startWater+(short-q.startWater)*rising
   const pouring=t===undefined?true:t<0.92
   const overflowing=t!==undefined&&water>=short&&t<0.98
   const dir=tallLeft?-1:1
   // Shrink the U-tube so the 2x kettle sits clearly beside the tall arm inside 180x194.
   const minX=-outer,maxX=outer,minY=-tall
   const scale=Math.min(76/(maxX-minX),78/(outer-minY))
   const tx=90-dir*28,ty=142
   const ox=-(minX+maxX)/2,oy=-(minY+outer)/2
   const toScreen=(x,y)=>[tx+scale*(x+ox),ty+scale*(y+oy)]
   const tallCenterX=tallLeft?-(outer+inner)/2:(outer+inner)/2
   const shortOuterX=tallLeft?outer:-outer
   const [pourX,pourTopY]=toScreen(tallCenterX,-tall)
   const [,waterY]=toScreen(tallCenterX,-water)
   const [lipX,lipY]=toScreen(shortOuterX,-short)
   // 2x kettle tilted so its spout tip lands right above the tall opening.
   const kScale=2,kTiltDeg=dir*-32,kRad=kTiltDeg*Math.PI/180
   const sx=-dir*29*kScale,sy=-8*kScale
   const spoutDx=sx*Math.cos(kRad)-sy*Math.sin(kRad)
   const spoutDy=sx*Math.sin(kRad)+sy*Math.cos(kRad)
   const kX=pourX-spoutDx,kY=(pourTopY-10)-spoutDy
   let art='<g transform="translate('+tx+' '+ty+') scale('+scale+') translate('+ox+' '+oy+')">'+
     '<path fill="white" d="'+'M'+(-outer)+' '+(-left)+'L'+(-outer)+' 0A'+outer+' '+outer+' 0 0 0 '+outer+' 0L'+outer+' '+(-right)+
     'L'+inner+' '+(-right)+'L'+inner+' 0A'+inner+' '+inner+' 0 0 1 '+(-inner)+' 0L'+(-inner)+' '+(-left)+'Z"/>'+
     '<path fill="#93dcf5" d="'+'M'+(-outer)+' '+(-water)+'L'+(-outer)+' 0A'+outer+' '+outer+' 0 0 0 '+outer+' 0L'+outer+' '+(-water)+
     'L'+inner+' '+(-water)+'L'+inner+' 0A'+inner+' '+inner+' 0 0 1 '+(-inner)+' 0L'+(-inner)+' '+(-water)+'Z"/>'+
     '<path fill="none" stroke="#127fae" stroke-width="3" d="M'+(-outer)+' '+(-water)+'H'+(-inner)+'M'+inner+' '+(-water)+'H'+outer+'"/>'+
     '<path fill="none" stroke="#274659" stroke-width="4" stroke-linecap="round" d="M'+(-outer)+' '+(-left)+'L'+(-outer)+' 0A'+outer+' '+outer+' 0 0 0 '+outer+' 0L'+outer+' '+(-right)+'M'+inner+' '+(-right)+'L'+inner+' 0A'+inner+' '+inner+' 0 0 1 '+(-inner)+' 0L'+(-inner)+' '+(-left)+'"/></g>'
   // Stream from kettle spout into the tall arm opening.
   if(pouring){
     const dash=t===undefined?'':' stroke-dasharray="10 4" stroke-dashoffset="'+(-t*220)+'"'
     art+='<path d="M'+pourX+' '+(pourTopY-10)+'V'+waterY+'" stroke="#159dd6" stroke-width="4.5" stroke-linecap="round"'+dash+'/>'
   }
   // Overflow stream is shown only during the reveal animation, not on the question prompt.
   if(overflowing){
     const dash=' stroke-dasharray="8 5" stroke-dashoffset="'+(-t*180)+'"'
     const outDir=-dir
     art+='<path d="M'+(lipX+outDir*1)+' '+lipY+'q'+(outDir*12)+' 0 '+(outDir*12)+' 14v24" fill="none" stroke="#159dd6" stroke-width="3.5" stroke-linecap="round"'+dash+'/>'
   }
   // Stylized 2x kettle (flipped horizontally depending on tall arm side).
   art+='<g transform="translate('+kX+' '+kY+') rotate('+kTiltDeg+') scale('+(-dir*kScale)+' '+kScale+')" stroke="#274659" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+
     '<path d="M-16 8Q-20 -10 -10 -14H10Q20 -10 16 8Q14 14 0 14Q-14 14 -16 8Z" fill="#f7a544"/>'+
     '<path d="M-10 -14Q0 -20 10 -14" fill="#ffe4ac"/>'+
     '<circle cx="0" cy="-18" r="2.5" fill="#274659"/>'+
     '<path d="M14 -4L28 -10L30 -6L16 2Z" fill="#f7a544"/>'+
     '<path d="M-15 -6Q-26 -6 -25 4Q-24 10 -14 8" fill="none" stroke="#274659" stroke-width="2.5"/></g>'
   // Tight viewBox around U-tube + 2x kettle (+ overflow space when animating) so it fills the board.
   const kc=Math.cos(kRad),ks=Math.sin(kRad)
   const kPts=[[-28,-22],[30,-22],[30,16],[-28,16]].map(([x,y])=>{
     const rx=-dir*x*kScale,ry=y*kScale
     return [kX+rx*kc-ry*ks,kY+rx*ks+ry*kc]
   })
   const uPts=[toScreen(-outer,-tall),toScreen(outer,outer)]
   if(t!==undefined)uPts.push([lipX-dir*16,lipY])
   const allPts=[...uPts,...kPts]
   const pad=4
   const vx=Math.min(...allPts.map(p=>p[0]))-pad
   const vy=Math.min(...allPts.map(p=>p[1]))-pad
   const vw=Math.max(...allPts.map(p=>p[0]))+pad-vx
   const vh=Math.max(...allPts.map(p=>p[1]))+pad-vy
   return '<svg viewBox="'+vx.toFixed(1)+' '+vy.toFixed(1)+' '+vw.toFixed(1)+' '+vh.toFixed(1)+'" aria-hidden="true">'+art+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard topBoard','')
   if(q.kind==='tubePour'){
     board.innerHTML=tubePourPrompt(q,1)
     block(board,'foldLegend',q.atRim?'น้ำล้นออกทางแขนสั้น ระดับน้ำจึงเท่าเดิม':'น้ำสูงขึ้นถึงขอบแขนสั้นแล้วล้นออก')
     return board
   }
   if(q.kind==='shape'){
     board.innerHTML='<svg viewBox="0 0 720 194" aria-hidden="true">'+q.views.map((v,i)=>
       '<g transform="translate('+(180*i)+' 0)">'+glass(90,177,16*v.bottom,16*v.rim,152,WaterLevelQuiz.measure(q.kind,v),false)+'</g>').join('')+'</svg>'
     block(board,'foldLegend','น้ำปริมาณเท่ากันในแต่ละใบ')
     return board
   }
   if(['salt','sugar','sour','tilt','tank','tube','transfer'].includes(q.kind)){
     board.innerHTML=picture(q,q.views[q.k],true)
     block(board,'foldLegend',q.a[q.k])
     return board
   }
   board.innerHTML=picture(q,q.views[q.k],false)+picture(q,q.views[q.k],true)
   block(board,'foldLegend',q.reverse?'หลังทำ → ก่อนทำ':'ก่อนทำ → หลังทำ')
   return board
 }
 function canAnimate(q){
   return q.waterLevel&&(!q.kind||['salt','sugar','sour','hole','tube','tubePour','mix','transfer','tilt','tank','shape'].includes(q.kind))
 }
 function animate(parent,q,order,grid,options){
   const taste=q.kind==='salt'||q.kind==='sugar'||q.kind==='sour'
   const highest=taste?Math.max(...q.views.map(v=>WaterLevelQuiz.measure(q.kind,v))):0
   const board=block(parent,'quizBoard topBoard waterReplay','')
   const cards=grid||(q.kind!=='tubePour'&&block(board,'answers',''))
   const targets=[]
   const tilting=q.kind==='tilt'||q.kind==='tank'
   if(q.kind==='tubePour'){
     const el=block(board,'','')
     if(el.style)el.style.width='100%'
     targets.push(t=>{el.innerHTML=tubePourPrompt(q,t)})
   }else order.forEach((answer,i)=>{
     const index=q.a.indexOf(answer),v=q.views[index]
     if((tilting||q.kind==='tube'||q.kind==='transfer')&&index!==q.k)return
     const card=grid?grid.children[i]:block(cards,'imageChoice','')
     if(!grid){
       card.classList.toggle('waterCorrect',index===q.k)
       block(card,'choiceLetter','กขคง'[i])
     }
     const el=grid?card.querySelector('.quizGlyph'):block(card,'quizGlyph','')
     if(taste){
       el.innerHTML=picture(q,v,false)
       const water=el.querySelector('[fill="#93dcf5"]')
       const grains=el.querySelectorAll('g[stroke] path:first-child')
       const strength=WaterLevelQuiz.measure(q.kind,v)/highest
       targets.push(t=>{
         const drop=Math.min(1,t*2),shade=Math.max(0,(t-.38)/.62)*strength
         for(const grain of grains){
           grain.setAttribute('transform','translate(0 '+((156-v.water*15)*drop**2)+')')
           grain.setAttribute('opacity',1-drop**6)
         }
         water.setAttribute('fill','rgb('+[147-134*shade,220-148*shade,245-86*shade].join(' ')+')')
       })
     }else targets.push(t=>{el.innerHTML=picture(q,v,true,t)})
   })
   const note=taste?'สีเข้มแทนความเข้มข้นสูง น้ำจริงยังใสอยู่':!q.kind?(q.reverse?'ย้อนกลับ • ':'')+'เส้นประคือระดับน้ำในโจทย์':q.kind==='tube'?'ผิวน้ำทั้งสองฝั่งอยู่ระดับเดียวกัน':'น้ำไหลออกเฉพาะรูที่อยู่ต่ำกว่าผิวน้ำ'
   const caption=tilting?'แม้ภาชนะเอียง ผิวน้ำยังอยู่ในแนวราบตามเส้นประ':
     q.kind==='tubePour'?(q.atRim?'น้ำเดิมปริ่มขอบอยู่แล้ว น้ำที่เทเพิ่มจึงล้นออกหมด':'น้ำสูงขึ้นจนถึงขอบแขนสั้น จากนั้นน้ำส่วนเกินล้นออก'):
     q.kind==='shape'?'น้ำเท่ากันทุกใบ ใบที่แคบกว่ามีระดับน้ำสูงกว่า':
     q.kind==='transfer'?'ปริมาณน้ำเท่าเดิม ระดับน้ำเปลี่ยนตามความกว้าง':
     q.kind==='mix'?'เทจากซ้ายไปขวา น้ำส่วนเกินจะล้นออก':note
   const letter=q.kind==='tubePour'&&'กขคง'[order.indexOf(q.a[q.k])]
   block(board,'foldLegend',letter?'ภาพ '+letter+' • '+caption:caption)
   const renderFrame=t=>{
     const eased=t*t*(3-2*t)
     for(const draw of targets)draw(eased)
   }
   if(typeof RevealPlayer!=='undefined'){
     RevealPlayer.mount(board,{
       durationMs:QuestionConfig.waterLevel.revealMs,
       onFrame:renderFrame,
       mandatory:!!options?.mandatory,
       lockTargets:options?.lockTargets,
       onFirstComplete:options?.onFirstComplete,
       startDelayMs:options?.startDelayMs,
       onStart:options?.onStart
     })
     return board
   }
   let frame
   function play(){
     cancelAnimationFrame(frame)
     const start=performance.now()
     function tick(now){
       if(!board.isConnected||board.closest('dialog:not([open])'))return
       const t=Math.max(0,Math.min(1,(now-start)/QuestionConfig.waterLevel.revealMs))
       renderFrame(t)
       if(t<1)frame=requestAnimationFrame(tick)
     }
     tick(start)
   }
   button(board,'เล่นอีกครั้ง',play,'replayHint')
   play()
   return board
 }
 return {render,canAnimate,animate,prompt:q=>tubePourPrompt(q),choice:(q,i)=>picture(q,q.views[i],false)}
})()
