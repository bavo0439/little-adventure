const EquivalenceArt=(()=>{
 const shapes={
   gift:'<rect x="7" y="14" width="36" height="32" rx="3" fill="#be94ec"/><path d="M25 15V46M7 23H43" stroke="#743cac" stroke-width="5"/><path d="M25 14Q4 2 17 3Q23 3 25 14Q28 1 36 4Q44 10 25 14" fill="#c998ef"/>',
   ball:'<circle cx="25" cy="26" r="20" fill="#4fcabe"/><path d="M9 15Q25 39 41 15M25 6V46" fill="none"/>',
   block:'<rect x="7" y="9" width="37" height="37" rx="4" fill="#efad56"/><path d="M10 13L40 43M10 43L40 13" stroke="#945423"/>',
   crate:'<path fill="#eda559" d="M3 8H47V46H3Z"/><path d="M4 18H46M4 35H46M10 9V45M40 9V45" stroke="#865133"/>',
   box:'<path d="M25 7L45 16L25 25L5 16Z" fill="#e5bd84"/><path d="M5 16L25 25V44L5 35Z" fill="#cf9b5a"/><path d="M45 16L25 25V44L45 35Z" fill="#b47e42"/><path d="M12.5 19.4L32.5 10.4L37.5 12.6L17.5 21.6Z" fill="#f2e0b6" stroke="#9f7b44" stroke-width="1.4"/><path d="M12.5 19.4L17.5 21.6V29.5L12.5 27.3Z" fill="#e8cf97" stroke="#9f7b44" stroke-width="1.4"/><path d="M25 7L45 16V35L25 44L5 35V16ZM5 16L25 25L45 16M25 25V44" fill="none"/>',
   jug:'<path d="M34 16Q58 15 39 37H32" fill="none" stroke-width="4"/><path fill="#a3d8fa" d="M1 8H35L41 42Q41 47 35 47H10Q5 47 7 40L12 19Z"/><path d="M15 19H34L38 44H10Z" fill="#329de6" stroke="none"/>',
   bottle:'<path fill="#a3d8fa" d="M18 6H32V14Q40 19 39 25V43Q39 47 34 47H16Q11 47 11 43V25Q10 19 18 14Z"/><rect x="18" y="2" width="14" height="6" fill="#2777bd"/><path d="M14 22H36V44H14Z" fill="#329de6" stroke="none"/>',
   glass:'<path fill="#a3d8fa" d="M8 8H42L37 47H13Z"/><path d="M11 14H39L35 44H15Z" stroke="none" fill="#329de6"/>',
   song:'<path d="M16 36V12L41 5V31M17 19L41 12" stroke-width="5" fill="none"/><ellipse cx="10" cy="38" rx="8" ry="6"/><ellipse cx="35" cy="33" rx="8" ry="6"/>',
   drum:'<path d="M5 20V40Q25 51 45 40V20Z" fill="#fa7e6d"/><ellipse cx="25" cy="20" rx="20" ry="6" fill="#fff7da"/><path d="M3 3L21 18M47 3L29 18" stroke-width="4"/>',
   bell:'<circle cx="25" cy="41" r="5"/><path d="M5 38Q11 33 12 20Q12 4 25 4Q38 4 38 20Q39 33 45 38Z" fill="#ffd04c"/>'
 }
 for(const [id,color] of Object.entries({gold:'#ffd142',silver:'#cbd5e1',copper:'#db8653'})){
   shapes[id]='<circle cx="25" cy="25" r="21" fill="'+color+'"/><circle cx="25" cy="25" r="15" fill="none" stroke-width="1.4"/><path d="M25 15L32 25L25 35L18 25Z" fill="#fff4ce"/>'
 }
 function icon(id,n){
   if(id==='tile')return '<rect x="'+(25-8*n)+'" y="17" width="'+16*n+'" height="16" fill="#7ec7fd"/>'
   if(id==='square')return '<rect x="17" y="17" width="16" height="16" fill="#83d6b1"/>'
   if(id==='triangle')return '<path d="M17 17V33H33Z" fill="#ffaf61"/>'
   return shapes[id]||'<g transform="scale(.5)" fill="none" stroke-width="4">'+QuizIcons.shape(id)+'</g>'
 }
 function row(q,i){
   const n=i?q.second:q.first,weight=q.type==='weight'
   function group(id,x,count){
     const scale=({jug:1.16,bottle:.94,glass:.72})[id]||1
     const gap=q.type==='area'?30:47
     return Array.from({length:count},(_,j)=>'<g transform="translate('+(x+(j-(count-1)/2)*gap-25*scale)+' '+(60-47*scale)+') scale('+scale+')">'+icon(id,n)+'</g>').join('')
   }
   const mid=weight?'<path d="M146 102L166 67L186 102Z" fill="#ffc75b"/><path d="M81 67H251" stroke-width="7"/><path d="M8 61H154L143 71H19ZM178 61H324L313 71H189Z" fill="#60cdb6"/><circle cx="166" cy="67" r="8" fill="white"/>':'<path d="M147 31H169M147 43H169" stroke-width="5" stroke="#16756c"/>'
   return '<svg viewBox="0 0 332 '+(weight?110:72)+'" style="width:100%;max-width:355px;margin:auto;display:block" stroke="#203d50" stroke-width="2.6" fill="#203d50" stroke-linejoin="round" stroke-linecap="round">'+mid+group(q.icons[i],81,1)+group(q.icons[i+1],251,n)+'</svg>'
 }
 function render(parent,q){
   const board=block(parent,'quizBoard','')
   block(board,'foldLegend',q.title)
   const rows=block(board,'','')
   rows.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:5px'
   rows.innerHTML=row(q,0)+(q.level>1?row(q,1):'')
   return board
 }
 function canAnimate(q){
   return !!(q?.equivalence&&Array.isArray(q.icons)&&q.icons.length===3&&Number.isInteger(q.first)&&Number.isInteger(q.count))
 }
 function animate(parent,q,order,options){
   return EqualityReveal.mount(parent,q,order,options,render,(i,x,y,size)=>
     '<g transform="translate('+x+' '+y+') scale('+size/50+')" stroke="#203d50" stroke-width="2.6" fill="#203d50" stroke-linejoin="round" stroke-linecap="round">'+icon(q.icons[i],i===2?q.second:q.first)+'</g>')
 }
 return {render,canAnimate,animate}
})()
