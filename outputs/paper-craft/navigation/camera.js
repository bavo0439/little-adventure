// cam always describes the visible map. Only the rendering surface has padding.
let seaLayer=null;
function camera(cx=state.x,cy=state.y,w=innerWidth,h=innerHeight){
 if(!w||!h)return;
 const view=NavigationConfig.camera;
 const r=w/h,follow=zoom&&!land;
 if(land){cx=land.x;cy=land.y+(land.i===skullIndex(state)?0:view.islandOffset)*land.unit}
 const width=land?(land.i===skullIndex(state)?Math.max(view.skullWidth,view.skullHeight*r):Math.max(view.islandWidth,view.islandHeight*r))*land.unit:zoom?Math.max(view.zoomWidth,view.zoomHeight*r):Math.max(W,H*r)*view.mapScale;
 const height=width/r;
 if(!land){
   cx=width>=W?W/2:Math.max(width*view.edgeRatio,Math.min(W-width*view.edgeRatio,cx));
   cy=height>=H?H/2:Math.max(height*view.edgeRatio,Math.min(H-height*view.edgeRatio,cy))
 }
 if(!cam||cam.ashore!==!!land){
   if(typeof Fishing!=='undefined')Fishing.update()
   $('hurt').toggleAttribute('hidden',!!land);
   $('compass').toggleAttribute('hidden',!!land)
 }
 // เรือยังเคลื่อนที่ได้แม้กล้องหยุดที่ขอบแผนที่
 if(typeof DiveSpot!=='undefined')DiveSpot.update(cx,cy,width,w,h);
 if(cam&&cam.cx===cx&&cam.cy===cy&&cam.width===width&&cam.height===height&&
    cam.w===w&&cam.h===h&&cam.follow===follow&&cam.ashore===!!land)return;
 cam={cx,cy,width,height,w,h,follow,ashore:!!land};
 const surfaces=typeof mapShips!=='undefined'&&mapShips?[sea,mapShips]:[sea];
 SeaFog.align(cam);
 if(typeof JumpingFish!=='undefined')JumpingFish.show(land?null:state.fishingArea,cam,land?null:state.secondFishingArea,land?null:state.thirdFishingArea,land?null:state.fourthFishingArea);
 if(!follow){
   if(seaLayer){
     seaLayer=null;
     for(const surface of surfaces){
       surface.classList.remove('following');
       for(const prop of ['--pad-x','--pad-y','transform'])surface.style.removeProperty(prop)
     }
   }
   for(const surface of surfaces)surface.setAttribute('viewBox',[cx-width/2,cy-height/2,width,height].join(' '));
   if(typeof syncMapBackdrop==='function')syncMapBackdrop(!land);
   return
 }

 // Move a bounded, native-resolution SVG layer. Recenter it before an edge
 // reaches the visible screen, including after large drags or a spyglass jump.
 const scale=w/width;
 if(!seaLayer&&typeof syncMapBackdrop==='function')syncMapBackdrop(false);
 if(!seaLayer||seaLayer.w!==w||seaLayer.h!==h){
   const padX=Math.min(NavigationConfig.camera.maxPadding,Math.ceil(w/6)),padY=Math.min(NavigationConfig.camera.maxPadding,Math.ceil(h/6));
   seaLayer={w,h,padX,padY};
   for(const surface of surfaces){
     surface.style.setProperty('--pad-x',padX+'px');
     surface.style.setProperty('--pad-y',padY+'px');
     surface.classList.add('following')
   }
 }
 const layer=seaLayer;
 let dx=0,dy=0;
 if(layer.x!==undefined){
   dx=(layer.x-cx)*scale;dy=(layer.y-cy)*scale
 }
 if(layer.x===undefined||Math.abs(dx)>=layer.padX-1||Math.abs(dy)>=layer.padY-1){
   layer.x=cx;layer.y=cy;dx=dy=0;
   const vw=(w+2*layer.padX)/scale,vh=(h+2*layer.padY)/scale;
   for(const surface of surfaces)surface.setAttribute('viewBox',[cx-vw/2,cy-vh/2,vw,vh].join(' '))
 }
 for(const surface of surfaces)surface.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
}
