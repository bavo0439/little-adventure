// Observe animated groups, not whole islands. The camera can show the shore
// while the animal or dragon is entirely outside the viewport.
const SeaMotion=(()=>{
 let observer;
 function observe(){
   if(typeof IntersectionObserver==='undefined')return;
   observer?.disconnect();
   observer=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries){
       target.classList.toggle('seaPaused',!isIntersecting)
     }
   },{rootMargin:'16px'});
   for(const group of document.querySelectorAll('#world .mentor,#world .dockDragon,#ship,#barrel')){
     observer.observe(group)
   }
 }
 return {observe}
})();
