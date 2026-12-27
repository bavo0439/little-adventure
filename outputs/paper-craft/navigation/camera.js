// cam always describes the visible map. Only the rendering surface has padding.
let seaLayer=null;
function camera(cx=state.x,cy=state.y,w=innerWidth,h=innerHeight){
 if(!w||!h)return;
 const r=w/h,follow=zoom&&!land;
 if(land){cx=land.x;cy=land.y+(land.i===skullIndex(state)?0:54)*land.unit}
 const width=land?(land.i===skullIndex(state)?Math.max(1350,1040*r):Math.max(600,720*r))*land.unit:zoom?Math.max(850,800*r):Math.max(W,H*r)*1.05;
 const height=width/r;
 if(!land){
   cx=width>=W?W/2:Math.max(width*.35,Math.min(W-width*.35,cx));
   cy=height>=H?H/2:Math.max(height*.35,Math.min(H-height*.35,cy))
 }
 if(!cam||cam.ashore!==!!land){
   if(typeof Fishing!=='undefined')Fishing.update()
   $('hurt').toggleAttribute('hidden',!!land);
   $('compass').toggleAttribute('hidden',!!land)
 }
 if(cam&&cam.cx===cx&&cam.cy===cy&&cam.width===width&&cam.height===height&&
    cam.w===w&&cam.h===h&&cam.follow===follow&&cam.ashore===!!land)return;
 cam={cx,cy,width,height,w,h,follow,ashore:!!land};
 SeaFog.align(cam);
 if(typeof JumpingFish!=='undefined')JumpingFish.show(land?null:state.fishingArea,cam,land?null:state.secondFishingArea,land?null:state.thirdFishingArea,land?null:state.fourthFishingArea);
 if(!follow){
   if(seaLayer){
     seaLayer=null;
     sea.classList.remove('following');
     for(const prop of ['--pad-x','--pad-y','transform'])sea.style.removeProperty(prop)
   }
   sea.setAttribute('viewBox',[cx-width/2,cy-height/2,width,height].join(' '));
   return
 }

 // Move a bounded, native-resolution SVG layer. Recenter it before an edge
 // reaches the visible screen, including after large drags or a spyglass jump.
 const scale=w/width;
 if(!seaLayer||seaLayer.w!==w||seaLayer.h!==h){
   const padX=Math.min(160,Math.ceil(w/6)),padY=Math.min(160,Math.ceil(h/6));
   seaLayer={w,h,padX,padY};
   sea.style.setProperty('--pad-x',padX+'px');
   sea.style.setProperty('--pad-y',padY+'px');
   sea.classList.add('following')
 }
 const layer=seaLayer;
 let dx=0,dy=0;
 if(layer.x!==undefined){
   dx=(layer.x-cx)*scale;dy=(layer.y-cy)*scale
 }
 if(layer.x===undefined||Math.abs(dx)>=layer.padX-1||Math.abs(dy)>=layer.padY-1){
   layer.x=cx;layer.y=cy;dx=dy=0;
   const vw=(w+2*layer.padX)/scale,vh=(h+2*layer.padY)/scale;
   sea.setAttribute('viewBox',[cx-vw/2,cy-vh/2,vw,vh].join(' '))
 }
 sea.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
}
