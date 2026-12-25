// The cut lines use artwork coordinates at 600 units high. Foot placement,
// wrist position and combat bounds stay independent of the artwork scale.
const LittleHero=(()=>{
 const headScale=1.8,swordScale=1.25;
 const scale=(x,y,s)=>'translate('+x+' '+y+') scale('+s+') translate('+(-x)+' '+(-y)+')';
 function layer(id,path,image,transform=''){
   return '<clipPath id="'+id+'"><path d="'+path+'"/></clipPath><g transform="'+transform+'"><g clip-path="url(#'+id+')">'+image+'</g></g>'
 }
 function walking(){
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
 return {walking,armed,fallen}
})();
