// Keep the bitmap at half map resolution, independent of screen density and zoom.
const SeaFog=(()=>{
 const scale=.5;
 let ctx,clipOnly=false;
 function clouds(){
   const cloud=new Path2D('M-166 44Q-190-26-105-28C-94-100-2-112 24-54Q96-93 116-18Q187-20 188 53Q109 119-90 95Z');
   const shade=ctx.createLinearGradient(0,-80,0,100);
   shade.addColorStop(0,'#fcffff');
   shade.addColorStop(.64,'#dcebf3');
   shade.addColorStop(1,'#afcadb');
   ctx.fillStyle='#c7ddea';
   ctx.fillRect(0,0,W,H);
   ctx.fillStyle=shade;
   for(let y=-412;y<H+100;y+=412){
     for(const [dx,dy] of [[70,22],[373,61],[219,153],[534,170],[60,273],[355,267],[206,376],[521,380]]){
       for(let x=dx-620;x<W+190;x+=620){
         ctx.save();
         ctx.translate(x,y+dy);
         ctx.fill(cloud);
         ctx.restore()
       }
     }
   }
 }
 function erase(x,y,r){
   if(clipOnly){
     ctx.save();
     ctx.beginPath();
     ctx.arc(x,y,r*.82,0,Math.PI*2);
     ctx.clip();
     ctx.clearRect(x-r,y-r,2*r,2*r);
     ctx.restore();
     return
   }
   const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
   gradient.addColorStop(.69,'black');
   gradient.addColorStop(.82,'rgba(0,0,0,.91)');
   gradient.addColorStop(.93,'rgba(0,0,0,.32)');
   gradient.addColorStop(1,'transparent');
   ctx.fillStyle=gradient;
   ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function reveal(x,y){
   erase(x,y,351);
   erase(x+73,y-52,294)
 }
 // Keep the canvas outside SVG foreignObject so WebKit composites its
 // transparent holes in screen space. Use the visible camera, not SVG padding.
 function align({cx,cy,width,w,h}){
   const scale=w/width
   const x=w/2-cx*scale,y=h/2-cy*scale
   $('fog').style.transform='matrix('+[scale,0,0,scale,x,y].join(',')+')'
 }
 function reset(seen){
   if(!ctx){
     const canvas=$('seaFog');
     $('fog').style.width=W+'px';
     $('fog').style.height=H+'px';
     canvas.width=W*scale;
     canvas.height=H*scale;
     ctx=canvas.getContext('2d');
     canvas.addEventListener('contextrestored',()=>reset(state.seen))
   }
   ctx.setTransform(scale,0,0,scale,0,0);
   ctx.globalCompositeOperation='source-over';
   clouds();
   // Probe the actual fog surface once per reset, never during sailing.
   // Restore the tiny test patch before replaying the saved route.
   clipOnly=false;
   const patch=ctx.getImageData(0,0,4,4);
   ctx.globalCompositeOperation='destination-out';
   erase(4,4,4);
   clipOnly=ctx.getImageData(2,2,1,1).data[3]!==0;
   ctx.putImageData(patch,0,0);
   if(clipOnly)ctx.globalCompositeOperation='source-over';
   for(const [x,y] of seen)reveal(x,y)
 }
 return {reset,reveal,align}
})();
