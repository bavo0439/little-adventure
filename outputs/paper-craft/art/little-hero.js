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
   const weapon=['wooden','cutlass','legend'].includes(src.weapon)?src.weapon:'none';
   const boots=OUTFITS.includes(src.boots)?src.boots:'deckhand';
   return {outfit,hat,weapon,boots};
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
 function outfitStack(look,basePath){
   const base=fullImg('outfit-'+look.outfit+'.png',basePath);
   if(!look.boots||look.boots==='deckhand')return base;
   return base+['left','right','shadow'].map(piece=>fullImg('boots/'+look.boots+'-'+piece+'.png',basePath)).join('');
 }
 function weaponStack(look,basePath){
   if(look.weapon==='none')return '';
   const [x,y]=PirateShopConfig.gripOffsets[look.outfit];
   const id=look.weapon;
   const layers=[id+'-back',id+'-shadow','hand-front',id+'-guard-front'];
   return '<g transform="translate('+x+' '+y+')">'+layers.map(file=>fullImg('weapons/'+file+'.png',basePath)).join('')+'</g>';
 }
 function layered(look,opts={}){
   const equipped=normalizeLook(look);
   const {outfit,hat}=equipped;
   const basePath=opts.basePath||'art/pirate-shop/';
   const prefix=opts.prefix||('heroLayer_'+(++uid)+'_');
   const hScale=typeof opts.headScale==='number'?opts.headScale:1;
   const bodyImg=outfitStack(equipped,basePath)+weaponStack(equipped,basePath);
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
 function sceneLook(){
   if(typeof PirateShopEngine!=='undefined') return PirateShopEngine.sceneLook();
   if(typeof location==='undefined') return DEFAULT_LOOK;
   const params=new URLSearchParams(location.search);
   return normalizeLook({outfit:params.get('outfit'),hat:params.get('hat')});
 }
 function weapon(prefix,img){
   const cut=(name,path,transform)=>layer(prefix+name,path,img,transform);
   const blade=cut('Blade','M372 0H600V296L451 259L436 256Q433 246 421 244L375 216Z',scale(432,252,swordScale));
   const pommel=cut('Pommel','M378 350V318L399 309L407 294L415 287L427 300L429 353Z',scale(415,293,swordScale));
   const grip=cut('Grip','M378 236L400 242L408 255Q421 239 435 251L436 256L457 260L460 298L429 304L414 291L406 297L399 306L379 318Z');
   return '<g class="bladeHand"><g class="heldSword">'+blade+pommel+'</g>'+grip+'</g>'
 }

 // Keep the original wrist, foot and neck coordinates. Hat and clothing are independent.
 function pose(prefix,look,basePath='art/pirate-shop/'){
   let part=0;
   const cut=(path,content,t)=>layer(prefix+'Part'+(++part),path,content,t);
   const group=(t,content)=>'<g transform="'+t+'">'+content+'</g>';
   const img=outfitStack(normalizeLook(look),basePath);
   function torso(){return cut('M340 760H668L663 904L635 987L660 1165H391L439 1080L408 1050L350 1060L360 985Z',img)+cut('M512 1020H640V1165H512Z',img,'translate(1024 0) scale(-1 1)')}
   function restingLegs(a){return [-1,1].map(s=>cut(s<0?'M0 1170L300 1160L390 1137H512L485 1320V1746H0Z':'M506 1135H648L760 1180H1024V1746H480V1320Z',img,'rotate('+(-s*a)+' '+(510+s*90)+' 1135)')).join('')}
   function sleeve(t){return cut('M301 809L392 827L353 946L316 1017L334 1062L257 1120L177 1070L184 959Z',img,t+' translate(-344 -867)')}

   const up='<image href="art/captain-sword.png" width="600" height="600"/>',down='<image href="art/captain-down.png" width="983" height="400"/>'
   function topHat(t){
     const art=headStack(look.hat,basePath)
     return group(t+' translate(-512 -454)',cut(look.hat!=='none'?'M0 0H1024V750H700V546L670 481Q510 418 350 488L300 593H0Z':'M0 0H1024V527H0Z',art))}
   function profileHead(){
     return group(scale(238,248,headScale),topHat('translate(232 136) rotate(-16) scale(.38)')+layer(prefix+'Face','M158 198Q183 149 220 132Q275 98 309 128L332 217L304 237Q287 262 228 245L169 241Z',up))}
   function lying(){
     const head=cut('M197 328Q134 214 266 109L299 105L388 154L405 216L381 258L326 307L290 330L225 357L196 337Z',down)
     const body=cut('M306 336L306 275L357 233L391 214L375 175L402 128H477V65H983V400H316Z',down)
     let arms=cut('M324 314Q361 246 409 256L476 298L514 341L539 346L562 368V400H340Z M418 173L530 135L548 89L671 81L679 142L565 170Z',down)
     if(look.outfit==='deckhand'||look.outfit==='mate')arms='<defs><filter id="linen'+prefix+'" color-interpolation-filters="sRGB"><feColorMatrix values=".35 .35 .3 0 .64 .35 .35 .3 0 .55 .35 .35 .3 0 .39 0 0 0 1 0"/></filter></defs><g filter="url(#linen'+prefix+')">'+arms+'</g>'
     const uniform=group('translate(376 226) rotate(-88) scale(.50 .552) translate(-512 -778)',restingLegs(-7)+torso())
     const palms=cut('M465 354Q473 332 499 336L523 348L539 347L560 361V400H462Z M596 100H694V143L618 157Z',down)
     const boots=cut('M783 72H982V400H797V253L780 206Z',down)
     return '<ellipse cx="541" cy="359" rx="437" ry="22" fill="#9c633e38"/>'+(look.outfit==='captain'?body:cut('M0 0H816V400H0Z',uniform)+boots+arms+palms)+topHat('translate(216 156) rotate(-47) scale(.406)')+head}

   function stance(){
     const id='brown'+prefix
     const trousers='<defs><linearGradient id="'+id+'" x2=".25" y2="1"><stop stop-color="#43241c"/><stop offset=".54" stop-color="#86503a"/><stop offset="1" stop-color="#4b281e"/></linearGradient></defs>'+
     '<path fill="url(#'+id+')" stroke="#321c19" stroke-width="5" stroke-linejoin="round" d="M187 376Q177 400 146 419Q91 452 109 490L166 503Q185 500 196 477L240 448L285 477Q278 501 312 505L352 491Q371 452 335 429Q295 404 276 376Z"/>'+
     '<path fill="#42221c" opacity=".72" d="M117 466L180 434L152 456L223 422L244 410L275 439L321 459L269 444L316 478L289 477L240 450L191 481L164 500L110 488Z"/>'+
     '<path fill="none" stroke="#391e18" stroke-width="4" d="M241 448Q249 433 250 411M242 448Q255 441 280 440M239 448L192 468"/>'+
     '<path fill="#ac7050" opacity=".56" d="M132 438Q162 419 188 392L230 397Q188 403 172 415ZM272 401Q318 416 340 446Z"/>'
     const boots=cut('M0 487L97 486L119 481L165 495L178 489L178 600H0Z M282 479L309 486L355 470L364 479H440V600H282Z',up)
     const patches=look.outfit==='deckhand'?'<g stroke="#4d291c" stroke-width="3" fill="#ac7949"><path d="M127 433L155 449L141 475L113 460Z M300 416L332 433L318 456L287 438Z"/><path stroke-dasharray="5 5" fill="none" d="M129 438L150 450L140 470L118 459Z M301 421L326 434L317 451L293 437Z"/></g>':''
     const coat=look.outfit==='legend'?cut('M82 458L125 434L184 380L293 378L431 405V470L383 478L332 439L291 408L224 413L171 499L78 473Z',up):''
     const folds='<path fill="#391e17" opacity=".63" d="M111 479Q130 462 154 462L131 472L159 474L131 483ZM351 478L311 485L338 470L300 467Q333 460 351 478ZM195 388L220 402L184 399ZM271 389L244 405L282 396Z"/>'
     return trousers+folds+boots+patches+coat}
   function armed(){
     const sword=weapon(prefix,up)
     if(look.outfit==='captain')return cut('M0 302H157L180 254L207 242L289 243L332 233L358 224L386 248L408 250L398 295L373 362L451 436V600H0Z',up)+profileHead()+sword;
     return stance()+group('translate(250 245) skewX(-6) scale(.35 .37) translate(-512 -778)',sleeve('translate(358 880) rotate(27) scale(1.12)')+sleeve('translate(648 883) rotate(-65) scale(-1.46 1.52)')+torso())+cut('M85 297L133 312L130 360L117 369L80 354Z',up)+profileHead()+sword}

   function diving(){
     const face=layer(prefix+'Head',LAYER_SEAM+'V0H0Z',headStack(look.hat,basePath));
     return {
       head:group('translate(0 -82) scale(.49) translate(-512 -778)',face),
       body:group('translate(0 -82) scale(.46 .53) translate(-512 -778)',torso())
     };
   }
   return {armed,lying,diving};
 }
 function dressed(look,content){
   return '<g data-outfit="'+look.outfit+'" data-hat="'+look.hat+'">'+content+'</g>';
 }
 function armed(prefix,look=sceneLook()){
   return dressed(look,pose(prefix,look).armed());
 }
 function fallen(look=sceneLook()){
   return dressed(look,'<g transform="rotate(6 1870 715) scale(2)">'+pose('fallen',look).lying()+'</g>');
 }
 function diving(look=sceneLook()){
   const parts=pose('diving',look,'../art/pirate-shop/').diving();
   return {head:dressed(look,parts.head),body:dressed(look,parts.body)};
 }
 return {
   OUTFITS,HATS,DEFAULT_LOOK,LAYER_W,LAYER_H,
   normalizeLook,assetUrl,hatThumbnail,hatThumbnailSvg,layered,walking,armed,fallen,diving,sceneLook
 }
})();
