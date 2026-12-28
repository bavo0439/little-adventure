// When magnified, let the browser pan to controls outside the visible area.
function syncPageZoom(){
 sea.classList.toggle('pageZoomed',window.visualViewport?.scale>1.01)
}
window.visualViewport?.addEventListener('resize',syncPageZoom);
syncPageZoom();
// Keep the pressed world point and original SVG target until the gesture resolves.
let pendingSeaTap=null;
function cancelSeaTap(){
 pendingSeaTap=null;tap=false;drag=null
}
window.addEventListener?.('blur',cancelSeaTap);
sea.onpointerdown=e=>{
 if(!e.isPrimary||e.button>0)return cancelSeaTap();
 pendingSeaTap=land?null:{
   id:e.pointerId,target:e.target,
   point:new DOMPoint(e.clientX,e.clientY).matrixTransform(sea.getScreenCTM().inverse())
 };
 tap=true;
 drag=e.pointerType==='touch'&&sea.classList.contains('pageZoomed')
   ?null:{x:e.clientX,y:e.clientY,...cam}
};
sea.onpointermove=e=>{
 if(!drag||land||!zoom)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>8){pendingSeaTap=null;tap=false;camera(drag.cx-dx*drag.width/innerWidth,drag.cy-dy*drag.height/innerHeight)}
};
window.onpointerup=e=>{
 const press=pendingSeaTap;
 drag=null;
 if(!press||press.id!==e.pointerId)return;
 pendingSeaTap=null;
 tap=false; // Ignore the compatibility click following this pointerup.
 if(land||!e.target.closest?.('#sea,#mapShips'))return;
 mapAction(press.target,press.point)
};
window.onpointercancel=cancelSeaTap;
sea.onclick=e=>{
 if(!tap)return;
 const press=pendingSeaTap;
 pendingSeaTap=null;
 mapAction(press?.target||e.target,press?.point||new DOMPoint(e.clientX,e.clientY).matrixTransform(sea.getScreenCTM().inverse()))
};
function mapAction(target,p){
 const el=target.closest('[data-idx]');
 if(land){
 if(target.closest('#ship,.dock'))return returnToShip();
 if(el!==nodes[land.i])return hint('แตะเรือเพื่อกลับทะเล');
 if(!FreeSail.active&&target.closest('.mentor'))return guardianLesson(state.teacher[land.i]);
 if(target.closest('.chest'))return followTrail();
 const bonus=target.closest('[data-bonus]');
 if(bonus){
   if(BossScene.firstMove())return;
   const j=Number(bonus.dataset.bonus);
   return walkTrailTo(j,()=>openSkullBonus(j,bonus))
 }
 const site=target.closest('[data-place]');
 if(site){
 if(BossScene.firstMove())return;
 const j=+site.dataset.place;
 return walkTrailTo(j,()=>hint('สำรวจเกาะกะโหลก'))
 }
 const a=(p.x-land.x)/land.s,b=(p.y-land.y)/land.s;
 if($('shore').isPointInFill(new DOMPoint(a,b))&&!BossScene.firstMove())walk(a*land.s/land.unit,b*land.s/land.unit);return
 }
 if(target.closest('#barrel')&&state.barrelRevealed&&!state.ready&&!state.n)return sail({x:state.bx,y:state.by});
 if(visible(p.x,p.y)){
 if(el){
 const i=+el.dataset.idx,o=state.islands[i];
 if(target.closest('.dock'))return sail(Coast.dock(o),()=>enter(i))
 }
 }
 const destination=Coast.approach(p,safe);
 if(destination)return sail(destination);
 hint(el?'แตะขอบเกาะหรือท่าเรือไม้นะ':'แตะในทะเลนะ')
};
if(typeof mapShips!=='undefined'&&mapShips){
 mapShips.onpointerdown=sea.onpointerdown;
 mapShips.onpointermove=sea.onpointermove;
 mapShips.onclick=sea.onclick
}
