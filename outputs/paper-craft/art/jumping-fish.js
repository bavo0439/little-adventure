const JumpingFish=(()=>{
 const paths=new Map()
 function create(canvas){
 const timing=FishingConfig.jump
 const g=canvas.getContext('2d')
 g.scale(2,2)
 let time=0,start=0,timer,frame,fish,active=false
 const colors=['#ff9748','#ffd049','#ff7377']
 function oval(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
function shape(path,col,line=1.6){
 let p=paths.get(path)
 if(!p){p=new Path2D(path);paths.set(path,p)}
 g.fillStyle=col;g.fill(p)
 if(line){g.lineWidth=line;g.strokeStyle='#653c35';g.stroke(p)}
}
function splash(x,y,t){
 if(t<0||t>1)return
 g.save();g.translate(x,y);g.globalAlpha=1-t;g.strokeStyle='white';g.lineWidth=2
 for(let i=0;i<2;i++){g.beginPath();g.ellipse(0,0,5+31*t+i*6,2+8*t+i*2,0,0,7);g.stroke()}
 for(let j=-3;j<=3;j++){let k=t*1.55;if(k<1)oval(j*12*k,-(24+12*Math.cos(j*4))*4*k*(1-k),2,3.4,'#edffff')}
 g.restore()
}
function draw(f){
 let t=(time-f.start)/f.duration
 if(t<0)return
 splash(f.x,f.y,t*1.35);splash(f.x+f.d*f.w,f.y,(t-1)*1.45)
 if(t>1.12)return
 let x=f.x+f.d*f.w*t,y=f.y-4*f.h*t*(1-t)
 oval(x,f.y,16,4,'#07587255')
 g.save();g.beginPath();g.rect(0,0,300,f.y);g.clip();g.translate(x,y);g.scale(f.d,1);g.rotate(Math.atan2(4*f.h*(2*t-1),f.w));g.lineJoin='round'
 shape('M-12 -6Q-8 -22 3 -10L4 -5Z','#ff7942')
 g.save();g.translate(-13,0);g.rotate(.36*Math.sin(t*19));shape('M0 0Q-8 -11 -15 -9L-12 0L-15 9Q-7 10 0 0Z',f.color);g.restore()
 shape('M-17 0Q-3 -19 13 -9Q20 -5 20 1Q17 13 2 11Q-9 10 -17 0Z',f.color)
 shape('M-10 4Q3 7 18 2Q12 16 -10 4','#fff1c5',0)
 shape('M-3 -8Q-7 -1 -3 9L2 10Q-2 0 2 -10Z','#fff9dc',0)
 oval(10,-3,4.5,5,'white');oval(11,-3,3,3.6,'#193347');oval(12,-4,1,1,'white')
 shape('M11 3Q14 6 17 2','transparent',1.2)
 shape('M1 1Q-11 -3 -8 5Q-4 9 1 1','#ff763c',1)
 g.restore()
}

 function jump(){
   clearTimeout(timer)
   cancelAnimationFrame(frame)
   const d=Math.random()<.5?1:-1
   const w=106+Math.random()*54
   fish={x:150-d*w/2+Math.random()*24-12,y:132+Math.random()*20,d,w,h:57+Math.random()*36,
     color:colors[Math.floor(Math.random()*colors.length)],duration:timing.minSeconds+Math.random()*timing.secondsSpread,start:0}
   start=performance.now()
   paint(start)
 }
 function paint(now){
   time=(now-start)/1000
   g.clearRect(0,0,300,200)
   if(time<fish.duration*1.75){
     draw(fish)
     frame=requestAnimationFrame(paint)
   }else timer=setTimeout(jump,timing.minDelayMs+Math.random()*timing.delaySpreadMs)
 }
 function show(point,view){
   const scale=view.w/view.width
   const x=point?(point.x-view.cx)*scale+view.w/2:0
   const y=point?(point.y-view.cy)*scale+view.h/2:0
   const visible=!!point&&x>-150*scale&&x<view.w+150*scale&&y>-60*scale&&y<view.h+140*scale
   if(visible)canvas.style.transform='translate('+(x-150*scale)+'px,'+(y-140*scale)+'px) scale('+scale+')'
   if(visible===active)return
   active=visible
   canvas.hidden=!visible
   if(visible)jump()
   else{clearTimeout(timer);cancelAnimationFrame(frame)}
 }
 return {show,jump}
 }
 const canvas=document.getElementById('fishLayer')
 const first=create(canvas)
 const extra=[]
 let suspended=false,lastView
 function suspend(value){
   suspended=value
   if(!lastView)return
   if(value){
     first.show(null,lastView[1])
     for(const layer of extra)layer?.show(null,lastView[1])
   }else show(...lastView)
 }
 function show(point,view,...others){
   lastView=[point,view,...others]
   if(suspended)return
   first.show(point,view)
   for(let i=0;i<Math.max(extra.length,others.length);i++){
     if(others[i]&&!extra[i]){
       const layer=canvas.cloneNode(false)
       layer.id=['secondFishLayer','thirdFishLayer','fourthFishLayer'][i]
       canvas.after(layer)
       extra[i]=create(layer)
     }
     extra[i]?.show(others[i],view)
   }
 }
 return {show,suspend,jump(){if(!suspended)first.jump()}}
})()
