// The cut lines use artwork coordinates at 600 units high. Foot placement,
// wrist position and combat bounds stay independent of the artwork scale.
const LittleHero=(()=>{
 const headScale=1.8,swordScale=1.25;
 const OUTFITS=Object.freeze(['deckhand','mate','captain','legend']);
 const HATS=Object.freeze(['none','mate','captain','legend']);
 const DEFAULT_LOOK=Object.freeze({outfit:'deckhand',hat:'none'});
 // Shared 1024x1746 coordinates aligned with docs/design/shop-hats-phase1/layers/ (210px headroom above 1024x1536).
 const LAYER_W=1024,LAYER_H=1746,HEAD_PIVOT_X=512,HEAD_PIVOT_Y=778;
 const LAYER_SEAM='M0 753H410Q512 817 614 753H1024';
 const FLOATING_HATS=Object.freeze({
   mate:'mate-floating.png',
   captain:'captain-floating.png',
   legend:'legend-floating.png'
 });
 let uid=0;
 const scale=(x,y,s)=>'translate('+x+' '+y+') scale('+s+') translate('+(-x)+' '+(-y)+')';
 function layer(id,path,image,transform=''){
   return '<clipPath id="'+id+'"><path d="'+path+'"/></clipPath><g transform="'+transform+'"><g clip-path="url(#'+id+')">'+image+'</g></g>'
 }
 function normalizeLook(look){
   const src=look&&typeof look==='object'?look:{};
   const outfit=OUTFITS.includes(src.outfit)?src.outfit:DEFAULT_LOOK.outfit;
   const hat=HATS.includes(src.hat)?src.hat:DEFAULT_LOOK.hat;
   return {outfit,hat};
 }
 function assetUrl(file,basePath='art/pirate-shop/'){
   const base=basePath?String(basePath).replace(/\/?$/,'/'):'';
   return base+file;
 }
 function fullImg(file,basePath){
   return '<image href="'+assetUrl(file,basePath)+'" width="'+LAYER_W+'" height="'+LAYER_H+'"/>';
 }
 function headStack(hat,basePath){
   // Keeps slim red bandana ONLY when wearing a hat (matching hats-fit.png).
   if(hat==='mate') return fullImg('mate-fitted.png',basePath)+fullImg('mate-wearer.png',basePath);
   if(hat==='captain') return fullImg('captain-back.png',basePath)+fullImg('base-bare-head.png',basePath)+fullImg('captain-slim.png',basePath)+fullImg('captain-front.png',basePath);
   if(hat==='legend') return fullImg('legend-full.png',basePath)+fullImg('legend-wearer.png',basePath);
   return fullImg('base-bare-head.png',basePath);
 }
 function hatThumbnail(hat,opts={}){
   const file=FLOATING_HATS[hat];
   if(!file) return null;
   return assetUrl(file,opts.basePath);
 }
 // Tight viewBox around the floating hat artwork so shop cards display crisp, well-sized hats.
 const HAT_VIEWBOX=Object.freeze({
   mate:'176 234 638 292',
   captain:'116 222 794 434',
   legend:'74 0 848 568'
 });
 function hatThumbnailSvg(hat,opts={}){
   const url=hatThumbnail(hat,opts);
   if(!url) return '';
   const vb=opts.sharedScale?'84 0 832 640':HAT_VIEWBOX[hat];
   const label=opts.ariaLabel||hat;
   return '<svg class="pirateHatThumb" viewBox="'+vb+'" role="img" aria-label="'+label+'"><image href="'+url+'" width="'+LAYER_W+'" height="'+LAYER_H+'"/></svg>';
 }
 function layered(look,opts={}){
   const {outfit,hat}=normalizeLook(look);
   const basePath=opts.basePath||'art/pirate-shop/';
   const prefix=opts.prefix||('heroLayer_'+(++uid)+'_');
   const hScale=typeof opts.headScale==='number'?opts.headScale:1;
   const bodyImg=fullImg('outfit-'+outfit+'.png',basePath);
   const headMarkup=headStack(hat,basePath);
   const headTransform=hScale===1?'':scale(HEAD_PIVOT_X,HEAD_PIVOT_Y,hScale);
   const body=layer(prefix+'Body',LAYER_SEAM+'V'+LAYER_H+'H0Z',bodyImg);
   const head=layer(prefix+'Head',LAYER_SEAM+'V0H0Z',headMarkup,headTransform);
   return '<g class="layeredHero" data-outfit="'+outfit+'" data-hat="'+hat+'">'+body+head+'</g>';
 }
 function walking(look,opts={}){
   if(look&&typeof look==='object'){
     const inner=layered(look,{
       prefix:opts.prefix||'walkLayered',
       basePath:opts.basePath,
       headScale:typeof opts.headScale==='number'?opts.headScale:headScale
     });
     // Map 1024x1746 (with 210px headroom) directly into legacy 400x600 walking box.
     return '<g transform="translate(0 -82.03125) scale(0.390625)">'+inner+'</g>';
   }
   const img='<image href="art/little-captain.png" width="400" height="600"/>';
   const seam='M0 212H160Q200 237 240 212H400';
   return layer('walkBody',seam+'V600H0Z',img)+
    layer('walkFace',seam+'V0H0Z',img,scale(200,222,headScale))
 }
 function armed(prefix){
   const img='<image href="art/captain-sword.png" width="600" height="600"/>';
   const cut=(name,path,transform)=>layer(prefix+name,path,img,transform);
   const seam='M0 292H164L169 248L203 245L219 242Q249 257 288 248Q305 246 315 231L357 227L369 195';
   const body=cut('Body',seam+'L379 237L403 258L399 285L402 298L387 319L375 348L435 425V600H0Z');
   const head=cut('Face',seam+'V0H0Z',scale(238,248,headScale));
   const blade=cut('Blade','M372 0H600V296L451 259L436 256Q433 246 421 244L375 216Z',scale(432,252,swordScale));
   const pommel=cut('Pommel','M378 350V318L399 309L407 294L415 287L427 300L429 353Z',scale(415,293,swordScale));
   const grip=cut('Grip','M378 236L400 242L408 255Q421 239 435 251L436 256L457 260L460 298L429 304L414 291L406 297L399 306L379 318Z');
   return body+head+'<g class="bladeHand"><g class="heldSword">'+blade+pommel+'</g>'+grip+'</g>'
 }
 function fallen(img){
   const seam='M720 0V320Q850 420 746 495L609 588L596 629L600 800';
   return '<g transform="rotate(6 1870 715)">'+layer('fallenBody',seam+'H1966V0Z',img)+layer('fallenFace',seam+'H0V0Z',img,scale(751,478,headScale))+'</g>'
 }
 return {
   OUTFITS,HATS,DEFAULT_LOOK,LAYER_W,LAYER_H,
   normalizeLook,assetUrl,hatThumbnail,hatThumbnailSvg,layered,walking,armed,fallen
 }
})();
