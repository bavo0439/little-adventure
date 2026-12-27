const Fishing=(()=>{
 const rod=$('fishingRod')
 const radius=170
 const slots=["fishingArea","secondFishingArea","thirdFishingArea","fourthFishingArea"]
 function place(s,random=GameRandom.next){
   if(s.fishingArea!==undefined)return
   s.fishingArea=null
   const roll=random(),count=roll<.15?1:roll<.45?2:roll<.85?3:4
   const chosen=[]
   const apart=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)>=200
   const pool=[]
   for(let x=190;x<=W-190;x+=65)for(let y=210;y<=H-120;y+=65){
     if(Math.hypot(x-s.bx,y-s.by)<340||Math.hypot(x-s.x,y-s.y)<300)continue
     pool.push({x,y})
   }
   // Retry earlier picks if they block a valid group. Check each shoreline only once.
   let best=[]
   function select(start){
     for(let i=start;i<pool.length;i++){
       if(!pool[i].drawn){
         const j=i+Math.floor(random()*(pool.length-i))
         ;[pool[i],pool[j]]=[pool[j],pool[i]]
         pool[i].drawn=true
       }
       const p=pool[i]
       if(chosen.some(q=>!apart(p,q)))continue
       if(p.open===undefined){
         p.open=true
         for(let y=p.y-115;y<=p.y+45&&p.open;y+=10)
           p.open=clearLine({x:p.x-130,y},{x:p.x+130,y})
       }
       if(!p.open)continue
       chosen.push(p)
       if(chosen.length>best.length)best=chosen.slice()
       if(best.length===count||select(i+1))return true
       chosen.pop()
     }
     return false
   }
   select(0)
   best.forEach(({x,y},i)=>s[slots[i]]={x,y})
 }
 function inRange(s,p){
   return !!p&&s.ashore==null&&Math.hypot(s.x-p.x,s.y-p.y)<=radius&&clearLine(s,p)
 }
 function near(s){
   return slots.some(key=>inRange(s,s[key]))
 }
 function consume(s){
   let used=-1,nearest=Infinity
   for(const [i,key] of slots.entries()){
     const p=s[key]
     if(!inRange(s,p))continue
     const distance=Math.hypot(s.x-p.x,s.y-p.y)
     if(distance<nearest){nearest=distance;used=i}
   }
   if(used<0)return
   for(let i=used;i<slots.length-1;i++)s[slots[i]]=s[slots[i+1]]??null
   s[slots[slots.length-1]]=null
 }
 function update(){
   const hide=!!land||state.ashore!=null||FreeSail.active
   if(rod.hidden!==hide)rod.hidden=hide
   const enabled=!hide&&near(state)
   if(rod.disabled===enabled)rod.disabled=!enabled
 }
 rod.onclick=()=>{
   if(!near(state)||land)return
   FishingGame.open()
 }
 return {place,near,consume,update}
})()
