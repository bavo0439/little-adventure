const Fishing=(()=>{
 const rod=$('fishingRod')
 const radius=170
 function place(s,random=GameRandom.next){
   if(s.fishingArea!==undefined)return
   s.fishingArea=null
   if(random()>=.5)return
   const pool=[]
   for(let x=190;x<=W-190;x+=65)for(let y=210;y<=H-120;y+=65){
     if(Math.hypot(x-s.bx,y-s.by)<340||Math.hypot(x-s.x,y-s.y)<300)continue
     pool.push({x,y})
   }
   while(pool.length){
     const i=Math.floor(random()*pool.length)
     const {x,y}=pool[i]
     pool[i]=pool[pool.length-1];pool.pop()
     let open=true
     for(let j=y-115;j<=y+45&&open;j+=10)
       open=clearLine({x:x-130,y:j},{x:x+130,y:j})
     if(open){s.fishingArea={x,y};return}
   }
 }
 function near(s){
   const p=s.fishingArea
   return !!p&&s.ashore==null&&Math.hypot(s.x-p.x,s.y-p.y)<=radius&&clearLine(s,p)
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
 return {place,near,update}
})()
