// Frame updates for the camera, pirate and ship.
function revealSea(x,y){
 // The most recent opening usually still covers the moving ship.
 for(let i=state.seen.length-1;i>=0;i--){
   const [a,b]=state.seen[i];
   if((x-a)**2+(y-b)**2<65**2)return
 }
 state.seen.push([x,y]);
 SeaFog.reveal(x,y)
}
function position(){
 const {x,y}=state;at(ship,x,y,.46);
 revealSea(x,y);
 updateScope();
 // Reuse the last viewport during sailing. The resize handler refreshes it.
 camera(state.x,state.y,cam?.w,cam?.h)
}
function walkTrailTo(goal,done){
 const stops=BigIsland.route(px,py,goal);
 function next(){
   if(!stops.length)return done();
   const [x,y]=stops.shift();
   if(Math.hypot(px-x,py-y)<2)return next();
   walk(x,y,next)
 }
 next()
}
function returnToShip(){
 const {foot,end}=Archipelago.pier(land);
 const boardAtEnd=()=>walk(end.x,end.y,board);
 if(px<=foot.x&&Math.abs(px+py-foot.x-foot.y)<2)return boardAtEnd();
 if(land.i===skullIndex(state))return walkTrailTo(3,boardAtEnd);
 walk(foot.x,foot.y,boardAtEnd)
}
function followTrail(){
 const track=nodes[land.i].querySelector('.track'),length=track.getTotalLength();
 let nearest=0,dist=Infinity;
 for(let d=0;d<=length;d+=4){
 const p=track.getPointAtLength(d),gap=Math.hypot(px-p.x,py-p.y);
 if(gap<dist){nearest=d;dist=gap}
 }
 const start=track.getPointAtLength(nearest);
 walk(start.x,start.y,()=>walk(66,50,chestRun,track,nearest))
}
function walk(a,b,done,track,startAt=0){
 cancelAnimationFrame(walking);
 const sx=px,sy=py,start=performance.now(),duration=Math.max(220,track?(track.getTotalLength()-startAt)*8:Math.hypot(a-px,b-py)*6);
 function tick(now){
 const t=Math.min(1,(now-start)/duration);
 if(track){
 const p=track.getPointAtLength(startAt+t*(track.getTotalLength()-startAt));px=p.x;py=p.y
 }else{px=sx+t*(a-sx);py=sy+t*(b-sy)}
 at(kid,px,py);$('stride').setAttribute('transform','translate(0 '+(-Math.abs(Math.sin(t*Math.PI*5))*9)+') rotate('+Math.sin(t*Math.PI*10)*6+')');
 if(t<1)walking=requestAnimationFrame(tick);else if(done)done();else {const {end}=Archipelago.pier(land);if(Math.hypot(px-end.x,py-end.y)<16)board()}
 }
 walking=requestAnimationFrame(tick)
}
function sail(dest,done){
 if(land)return;
 const points=path(dest);if(!points)return hint('แตะน้ำทะเลหรือท่าเรือไม้นะ');
 cancelAnimationFrame(frame);at($('target'),dest.x,dest.y);$('target').removeAttribute('visibility');ship.classList.add('moving');GameSound.sail(true);
 let last=performance.now();
 function tick(now){
 const wasInRange=scopeStatus==='ready';
 const p=points[0],dx=p.x-state.x,dy=p.y-state.y,d=Math.hypot(dx,dy),f=d?Math.min(1,Math.min(now-last,100)*.52/d):1;last=now;
 state.x+=dx*f;state.y+=dy*f;position();
 if(Math.abs(dx)>1)$('direction').setAttribute('transform','scale('+(dx<0?-1:1)+' 1)');
 if(f===1)points.shift();
 // Pause when entering range so a child can use the binoculars before sailing past.
 if(!wasInRange&&scopeStatus==='ready'){pausePlay();hint();return}
 if(wasInRange&&scopeStatus!=='ready')hint();
 const collect=state.barrelRevealed&&!state.ready&&!state.n&&Math.hypot(state.x-state.bx,state.y-state.by)<48;
 if(points.length&&!collect){frame=requestAnimationFrame(tick);return}
 ship.classList.remove('moving');GameSound.sail(false);$('target').setAttribute('visibility','hidden');
 if(collect){VoyageClues.issue(state);state.ready=true;showClue();hint()}
 save();if(!collect)done?.()
 }
 frame=requestAnimationFrame(tick)
}
