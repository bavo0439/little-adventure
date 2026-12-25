// Hybrid treasure chest. SVG exists only during offscreen layer decoding.
const TreasureArt=(()=>{
const gradients={
 steel:['#fcffff','#d0e2f1','#8298b7','#f3fafc','#a3b9ce'],
 chrome:['#8697b2','#fff','#b6cee1','#7389ac','#f7ffff','#aabbd2','#fff','#91a6c1'],
 shadow:['#90aac5','#5d7394','#a8bacd','#5a7399'],
 oak:['#ffbd56','#f28a29','#df5a19','#a93615'],
 side:['#cc591b','#8a2913','#5e1b17'],
 lid:['#ffdb70','#ff9a29','#dc5616','#923111'],
 inside:['#46121a','#74231b','#bf561e','#ffab3c'],
 brass:['#fff7a5','#ffca27','#ff9507','#de5a08'],
 gold:['#ffffbc','#ffe34a','#ffba04'],
 lock:['#fff7a4','#ffdd35','#f48908','#ffca12'],
 bolt:['#fff','#cfe1ef','#5c7290'],
}
const ink='#50212a',metal='#41536e'
const fill=c=>c.startsWith('#')||c==='none'?c:'url(#'+c+')'
const pen=(s,w)=>s?' stroke="'+s+'" stroke-width="'+w+'"':''
const path=(d,c,s,w=3,a='')=>'<path d="'+d+'" fill="'+fill(c)+'"'+pen(s,w)+a+'/>'
const line=(d,c,w,a='')=>path(d,'none',c,w,a)
const gr=(tr,s,a='')=>'<g transform="'+tr+'"'+a+'>'+s+'</g>'
const rect=(x,y,w,h,r,c,s,b=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill(c)+'"'+pen(s,b)+'/>'
const oval=(x,y,w,h,c,s,b=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill(c)+'"'+pen(s,b)+'/>'
const bolt=(x,y)=>oval(x,y,4.6,4.6,'bolt',metal,1.3)
const shine=(d,w=3)=>line(d,'#fff',w,' opacity=".72"')
function base(){
 let s=path('M-110 -88L0 0H338V165Q338 180 324 180H9Q0 180 -10 172L-110 91Z','side',ink,6)
 s+=line('M-104 -22L-3 58M-104 33L-3 115','#641619',5)
 s+=line('M-98 -16L-6 59M-98 39L-7 118','#ed7327',2)
 s+=path('M-110 -87L-94 -74V87L-110 88Z','shadow',metal)
 s+=path('M-110 67L5 155V178L-110 90Z','shadow',metal)
 s+=path('M-109 -88L1 0V21L-110 -65Z','shadow',metal)
 s+=rect(0,0,338,177,11,'oak',ink,4)
 for(const y of [20,69,118]){
 s+=gr('translate(10 '+y+')',line('M0 8C42 -4 66 23 105 10S148 5 175 7S218 18 262 8T316 8M15 30C55 20 78 39 123 29S162 23 180 28S229 27 257 29T314 25M86 18Q98 10 110 16T131 16M204 20Q221 24 238 17T275 17','#993315',2,' opacity=".43"'))
 }
 s+=line('M7 61H325M7 111H325','#7c2015',6)+line('M7 65H325M7 115H325','#ffb340',3)
 s+=line('M98 90q22 -11 34 -3q6 6 -14 7t-20 -4M201 143q26 -12 38 -5t-15 7t-23 -2','#9a3114',2.6)
 for(const x of [0,68,255,316]){
 const w=x===0||x===316?22:15
 s+=rect(x,7,w,160,4,'steel',metal,2.5)+shine('M'+(x+3)+' 21V151',2.5)
 }
 s+=rect(-6,155,348,24,7,'chrome',metal,3)+rect(-8,-2,351,25,6,'chrome',metal,3)
 s+=shine('M0 2H333M1 159H333')
 for(const x of [6,75,169,262,330])s+=bolt(x,10)+bolt(x,167)
 for(const x of [-101,-55])s+=bolt(x,x*.8+10)+bolt(x,x*.8+167)
 return s
}
function clasp(open){
 const face=rect(126,-4,86,46,8,'chrome',metal)+rect(149,10,40,18,8,'#3f3141',metal,2)
 const loop='M150 62V45C150 18 188 18 188 45V60'
 let s=face+line(loop,'#77370e',16)+line(loop,'#ffb512',11)+shine('M148 51V44Q149 29 163 28')
 s+=path('M134 56H204V89Q203 114 169 125Q135 115 134 89Z','brass','#753119',4)
 s+=path('M140 61H198V87Q195 106 169 116Q143 107 140 87Z','lock','#fff196',2)
 s+=path('M164 85a10 10 0 1 1 10 0l3 15h-16Z','#62222a')
 s+=shine('M144 79V66H157',4)
 return open?face+rect(154,13,31,12,6,'brass','#94431c',2):s
}
function coin(x,y,ang=0,scale=1){
 return '<use href="#treasureCoin" transform="translate('+x+' '+y+') rotate('+ang+') scale('+scale+')"/>'
}
function goldPiece(){
 return gr('translate(0 0)',
 path('M-24 0V8C-24 21 24 21 24 8V0Z','brass','#b85209',2.3)+
 line('M-15 9v4M-8 10v5M0 10v6M8 10v5M15 9v4','#fff279',2)+
 oval(0,0,24,10,'gold','#c0690d',2)+oval(0,0,17,6,'#ffac0a','#fff590',2)+
 shine('M-20 -3Q-15 -8 -4 -8',2.5))
}
function treasure(){
 let s=path('M-107 -88H230L338 1H0Z','#6c251b',ink,4)+line('M-104 -87H230L335 0','#c6d9ec',12)
 s+=path('M-90 -81H218L309 -6H-1Z','brass','#d76e14',2)
 const rows=[
 [[-52,-75,2],[-5,-81,-12],[43,-96,5],[87,-89,18],[135,-76,-2],[185,-74,5]],
 [[-27,-48,-9],[12,-63,15],[59,-69,-5],[111,-61,4],[153,-53,-25],[205,-52,9],[243,-47,14]],
 [[8,-24,7],[47,-39,-11],[94,-39,17],[131,-27,-5],[181,-28,19],[225,-27,-10],[268,-22,6]],
 [[38,-10,6],[84,-15,-4],[175,-6,-12],[213,-7,-8],[254,-6,4]]
 ]
 for(const row of rows)for(const [x,y,a] of row)s+=coin(x,y,a,1.08)
 for(const [x,y,n] of [[72,-22,5],[199,-17,3],[-11,-52,3],[125,-57,5]]){
 for(let j=0;j<n;j++)s+=coin(x+(j%2)*2,y-j*9,0,1)
 }
 s+=coin(39,-79,-38,.93)+coin(167,-66,49,.9)+coin(233,-46,-34,.95)+coin(118,-14,21,1.03)
 s+=line('M-105 -86L0 0M231 -85L335 -1',metal,14)+line('M-105 -86L0 0M231 -85L335 -1','#d8e9fb',10)
 return s
}

// Draw the moving lid directly. Static wood, coins and lock are decoded once.
function drawLid(ctx,paints,t){
const path=(d,c,s,w=3,a='')=>{
 const p=new Path2D(d)
 ctx.globalAlpha=a?Number(a.split('"')[1]):1
 if(c!=='none'){ctx.fillStyle=paints[c]||c;ctx.fill(p)}
 if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke(p)}
 ctx.globalAlpha=1
}
const line=(d,c,w,a)=>path(d,'none',c,w,a)
const shine=(d,w=3)=>line(d,'#ffffffbb',w)
const rect=(x,y,w,h,r,c,s,b=3)=>{
 const p=new Path2D()
 if(p.roundRect)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h)
 ctx.fillStyle=gradients[c]?paint(ctx,c,x,y,w,h):c;ctx.fill(p)
 ctx.strokeStyle=s;ctx.lineWidth=b;ctx.stroke(p)
}
const bolt=(x,y)=>{ctx.beginPath();ctx.arc(x,y,4.6,0,Math.PI*2);ctx.fillStyle=paint(ctx,'bolt',x-5,y-5,10,10);ctx.fill();ctx.strokeStyle=metal;ctx.lineWidth=1.3;ctx.stroke();}

 const P=[[-108,-88],[-132-14*t,-271+16*t],[-12-106*t,-239-100*t],[-56*t*t,-20-212*t]]
 const pt=t=>[0,1].map(i=>Math.round((P[0][i]*(1-t)**3+3*P[1][i]*(1-t)**2*t+3*P[2][i]*(1-t)*t*t+P[3][i]*t**3)*10)/10)
 const [x,y]=P[3],curve='M-108 -88 C'+P.slice(1).join(' ')
 const start=.427+.216*t
 const face=Array.from({length:12},(_,i)=>pt(start+(1-start)*i/11))
 path('M'+face.join(' ')+' L'+face.slice().reverse().map(([a,b])=>[a+338,b]).join(' ')+'Z','lid',ink,5)
 for(const t of ([start+.25*(1-start),start+.55*(1-start),start+.8*(1-start)])){
 if(t>.985)continue
 const [a,b]=pt(t)
 line('M'+a+' '+b+'h338','#8d3719',3);line('M'+a+' '+(b+2.8)+'h338','#ffcb59',2)
 }
 for(const t of ([start+.42*(1-start),start+.65*(1-start),start+.82*(1-start)])){
 const [a,b]=pt(t)
 ctx.save();ctx.translate(a,b);line('M15 0q40 -7 65 1t63 0q30 -6 40 0t57 0t79 -1M112 7q20 -5 27 0t25 0M243 -6q16 4 44 0','#ac4118',1.9,' opacity=".55"');ctx.restore()
 }
 path(curve+'L-108 -88Z','side',ink,4)

 const band=(offset,w)=>{
 const q=pt(start-.01)
 const side=Array.from({length:9},(_,i)=>pt(start-.01+(1.01-start)*i/8))
 const a=side.map(([X,Y])=>[X+offset,Y]).join(' '),b=side.reverse().map(([X,Y])=>[X+offset+w,Y]).join(' ')
 path('M'+a+' L'+b+'Z','steel',metal,2);shine('M'+[q[0]+offset+4,q[1]+2]+' L'+side.slice().reverse().slice(2,-1).map(([X,Y])=>[X+offset+4,Y]).join(' '),2)
 }
 line(curve,metal,21);line(curve,'#869ab2',16);line(curve,'#d7e5f4',6)
 band(0,17);band(68,14);band(255,14);band(318,19)
 const r=y+19
 path('M-108 -88L'+x+' '+y+'v19Z','side',ink,2)
 if(r<-88){
 path('M-106 -88L'+x+' '+r+'h338L231 -88Z','inside',ink,4)
 for(const f of [.33,.66]){
 const a=-106+(x+106)*f,b=-88+(r+88)*f
 line('M'+a+' '+b+'h337','#77301c',3);line('M'+a+' '+(b+2)+'h337','#e89148',2)
 }
 for(const a of [0,337]){
 const d='M'+(a-106)+' -88L'+(x+a)+' '+r
 line(d,metal,14);line(d,'shadow',10)
 }
 rect(x+138,y-30,66,27,10,'steel',metal);rect(x+152,y-23,38,13,5,'#65301f')
 }
 rect(x-9,y-6,352,25,7,'chrome',metal,3);shine('M'+(x-1)+' '+(y-2)+'h336',3)
 for(const u of [5,75,169,262,329])bolt(x+u,y+6)

}

function paint(ctx,id,x,y,w,h){
 const colors=gradients[id],g=ctx.createLinearGradient(x,y,id==='chrome'?x+w:x,id==='chrome'?y:y+h)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
 return g
}
async function cache(content,x,y,w,h,coins=false){
 const defs=Object.entries(gradients).map(([id,colors])=>'<linearGradient id="'+id+'" '+(id==='chrome'?'':'x2="0" y2="1"')+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+(coins?goldPiece().replace('<g ','<g id="treasureCoin" '):'')+'</defs>'+gr('translate(184 352) skewY(-5.4)',content)+'</svg>'
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
 try{
  const img=new Image();img.src=url;await img.decode()
  const layer=document.createElement('canvas');layer.width=w;layer.height=h
  layer.getContext('2d').drawImage(img,0,0)
  return (ctx,dx=0,dy=0)=>ctx.drawImage(layer,x+dx,y+dy)
 }finally{URL.revokeObjectURL(url)}
}

const clamp=x=>Math.max(0,Math.min(1,x))
// All islands share the same two small sprites. Build only states in use.
const sprites=new Map()
let layers
function load(){
 return layers??=Promise.all([
  cache(base()+clasp(true),60,250,480,290),
  cache(treasure(),60,200,480,170,true),
  cache(clasp(false).slice(clasp(false).indexOf('<path')),300,345,110,145)
 ])
}
function renderer(canvas,[box,coins,lock]){
 const star=new Path2D('M0 -24 Q3 -3 18 0 Q3 3 0 24 Q-3 3 -18 0 Q-3 -3 0 -24')
 const ctx=canvas.getContext('2d')
 ctx.scale(canvas.width/600,canvas.height/580)
 ctx.lineCap=ctx.lineJoin='round'
 const paints={}
 for(const id of ['side','inside','shadow','steel','lid'])paints[id]=paint(ctx,id,0,-270,340,210)
 const halo=ctx.createRadialGradient(290,250,0,290,250,195)
 halo.addColorStop(0,'#fffaca');halo.addColorStop(1,'#ffca2200')
 return function draw(time){
  const z=clamp((time-.21)/.23)
  const t=(1-Math.cos(Math.PI*z))/2+.09*Math.sin(Math.PI*z)**2*z*3
  ctx.clearRect(0,0,600,580)
  ctx.fillStyle='#54283d22';ctx.beginPath();ctx.ellipse(288,481,244,44,0,0,Math.PI*2);ctx.fill()
  const lid=()=>{ctx.save();ctx.translate(184,352);ctx.transform(1,-.09453,0,1,0,0);drawLid(ctx,paints,t);ctx.restore()}
  if(t>.41)lid()
  if(t>.3){ctx.fillStyle=halo;ctx.globalAlpha=clamp((t-.3)*1.5)*(.45+.45*Math.exp(-(((time-.38)*15)**2)));ctx.fillRect(80,50,420,400);ctx.globalAlpha=1}
  if(t>.001)coins(ctx)
  if(t<=.41)lid()
  box(ctx)
  if(time<.225){const p=clamp((time-.16)/.065);ctx.globalAlpha=1-p;lock(ctx,time>.06?Math.sin(time*130)*4:0,-10*Math.sin(p*Math.PI));ctx.globalAlpha=1}
  if(time>.3)for(const [i,[x,y,size]] of [[188,202,1.1],[274,232,.65],[430,212,1.25],[506,264,.67],[346,275,.77],[120,253,.8]].entries()){
   const p=clamp((time-.31-i*.031)/.34),s=size*Math.sin(2*Math.PI*p)**2
   if(s<.01)continue
   ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#ffbf13';ctx.fill(star);ctx.scale(.65,.65);ctx.fillStyle='#fffde0';ctx.fill(star);ctx.restore()
  }
 }

}
function sprite(open){
 if(!sprites.has(open))sprites.set(open,load().then(parts=>{
   const canvas=document.createElement('canvas')
   canvas.width=240;canvas.height=232
   renderer(canvas,parts)(open?1:0)
   return canvas.toDataURL()
 }))
 return sprites.get(open)
}
function setMap(slot,open){
 // Detach the previous image synchronously. A pending decode can only update
 // its own image, never a replacement or an island in a new game.
 const image=document.createElementNS('http://www.w3.org/2000/svg','image')
 for(const [name,value] of Object.entries({x:-100,y:-164,width:200,height:193.33}))image.setAttribute(name,value)
 slot.replaceChildren(image)
 slot.classList.toggle('open',open)
 sprite(open).then(url=>{
   if(image.parentNode===slot)image.setAttribute('href',url)
 })
}
function celebrate(gate){
 gate.querySelector('.treasureShow')?.remove()
 const canvas=document.createElement('canvas')
 canvas.className='treasureShow'
 canvas.width=600;canvas.height=580
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','หีบเปิดออกพร้อมเหรียญทอง')
 gate.prepend(canvas)
 const start=performance.now()
 load().then(parts=>{
   if(!canvas.isConnected||!gate.open)return
   const draw=renderer(canvas,parts)
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return draw(1)
   function step(now){
     if(!canvas.isConnected||!gate.open)return
     const time=Math.max(0,(now-start)/1800)
     draw(time)
     if(time<.82)requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
 })
}
return {
 map:'<g transform="translate(94 55) scale(.54)" id="chest" tabindex="0" role="button" aria-label="หีบสมบัติ"></g>',
 setMap,celebrate
}
})()
