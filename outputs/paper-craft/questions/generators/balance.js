const BalanceQuiz=(()=>{
 const items=[['🍎','แอปเปิล'],['🍌','กล้วย'],['🍇','องุ่น'],['🍓','สตรอว์เบอร์รี'],['🍊','ส้ม'],['🐚','เปลือกหอย'],['💎','เพชร'],['⭐','ดาว']]
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'คานน้ำหนัก',[],{balance:true,level})
 }
 function draw(base){
   const chosen=shuffle(items.slice()).slice(0,4)
   const a=chosen.map(o=>o[1]),images=chosen.map(o=>o[0])
   const order=shuffle([0,1,2,3]) // heaviest first
   const high=pick([true,false])
   const extra=pick([0,1,2])
   const rows=order.slice(0,3).map((heavy,i)=>{
     const light=order[i+1]
     const down=[heavy],up=[light]
     if(base.level===3){
       const other=pick(order.filter(v=>v!==heavy&&v!==light))
       if(i===extra)up.push(light)
       if(i===(extra+1)%3){down.push(other);up.unshift(other)}
     }
     const left=pick([true,false])
     return {left:left?down:up,right:left?up:down,leftDown:left}
   })
   return {...base,a,images,labels:a.slice(),high,k:order[high?0:3],scales:base.level===1?rows:shuffle(rows),
     q:'จากคานชั่งน้ำหนักทั้งสามรูป สิ่งของชิ้นใด'+(high?'หนัก':'เบา')+'ที่สุด',
     why:'คานด้านต่ำหนักกว่า'+(base.level===3?' ถ้าทั้งสองด้านมีของเหมือนกัน ให้ตัดออกด้านละชิ้นก่อน':'')+' เรียงจากหนักไปเบาได้ดังนี้ '+order.map(i=>a[i]).join(' → ')}
 }
 // Infer the chain from the visible pans using only positive weights.
 function valid(q){
   if(q.scales?.length!==3||!q.images)return false
   const beats=Array.from({length:4},()=>new Set())
   for(const row of q.scales){
     const down=(row.leftDown?row.left:row.right).slice()
     const up=(row.leftDown?row.right:row.left).slice()
     for(const v of down.slice()){
       if(up.includes(v)){up.splice(up.indexOf(v),1);down.splice(down.indexOf(v),1)}
     }
     if(down.length!==1||!up.length||!beats[down[0]])return false
     for(const v of up)beats[down[0]].add(v)
   }
   for(let i=0;i<4;i++)for(const set of beats)if(set.has(i))for(const v of beats[i])set.add(v)
   return beats.every((s,i)=>!s.has(i))&&new Set(beats.map(s=>s.size)).size===4&&beats[q.k]?.size===(q.high?3:0)
 }
 return {register,draw,valid,items}
})()
