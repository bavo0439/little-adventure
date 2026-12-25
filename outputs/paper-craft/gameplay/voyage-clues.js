// One clue per small-island stage, shared by the barrel, guardian and replay.
const VoyageClues=(()=>{
 const finalMessage='สมบัติล้ำค่าซ่อนอยู่ที่เกาะกะโหลก'
 const barrelClues=Object.freeze({
 sun:'สว่างที่สุดตอนกลางวัน',
 moon:'สว่างที่สุดตอนกลางคืน',
 north:'อยู่ทางทิศเหนือ',
 south:'อยู่ทางทิศใต้'
})
const barrelClueNames=Object.freeze({sun:'พระอาทิตย์',moon:'พระจันทร์',north:'ดาวเหนือ',south:'ดาวใต้'})

 function directionFor(s,n){
  const origin=s.order[n-1],from=n?s.islands[origin]:{x:s.bx,y:s.by};
  if(!Number.isFinite(from.x)||!Number.isFinite(from.y))return;
  const angle=o=>Math.atan2(o.x-from.x,from.y-o.y)*2/Math.PI;
  const bearing=angle(s.islands[s.order[n]]),axis=Math.round(bearing);
  // Target within 22.5 degrees. Reject even a second island on the 45-degree boundary.
  if(Math.abs(bearing-axis)>.25)return;
  const matches=s.islands.slice(0,s.order.length).filter((o,i)=>i!==origin&&
    Math.cos((angle(o)-axis)*Math.PI/2)>=Math.SQRT1_2-1e-8);
  if(matches.length!==1)return;
  const name=['เหนือ','ตะวันออก','ใต้','ตะวันตก'][(axis-s.navigation.north+8)%4];
  return {kind:'direction',text:'เกาะที่อยู่ทางทิศ'+name+(n?' จากเกาะ'+fauna[s.species[origin]][0]:' จากถังลอยน้ำ')}
 }
 function destinationFor(s,n){
  if(n===s.order.length)return {kind:'final',text:finalMessage};
  const direction=directionFor(s,n);
  const target=s.order[n],id=s.species[target];
  const direct=[];
  for(const [name,members,uncertain=[]] of animalGroups){
   if(!members.includes(id)||s.species.some(other=>other!==id&&
      (members.includes(other)||uncertain.includes(other))))continue;
   direct.push({kind:'group',text:'เกาะที่มี'+name})
  }
  if(direction&&(!direct.length||GameRandom.next()<.5))return direction;
  if(direct.length)return pick(direct);
  // Pre-v2 saved maps may have several animals from one class.
  return {kind:'riddle',text:'เกาะที่มีสัตว์ที่'+s.riddles[target]}
 }

 function init(s){
   if(s.routeVersion!==3||!s.routes){
     s.routes=Array.from({length:s.order.length+1},(_,n)=>destinationFor(s,n))
     s.routeVersion=3
   }
   s.skyClues??=s.barrelClue?[s.barrelClue]:[]
   // Keep an older, already-issued object clue until the next departure.
 }
 // Both lists advance clockwise in quarter turns. The puzzle is independent
 // of the map compass and the actual bearing of the destination island.
 const bearings=['ทิศเหนือ','ทิศตะวันออก','ทิศใต้','ทิศตะวันตก']
 const sides=['หน้า','ขวามือ','หลัง','ซ้ายมือ']
 const skies=['north','sunrise','south','sunset']
 const names={...barrelClueNames,sunrise:'พระอาทิตย์ตอนเช้า',sunset:'พระอาทิตย์ตอนเย็น'}
 const places=['เกาะมหาสมบัติ','ดินแดนลี้ลับ','ท่าเรือร้าง','น้ำวนปีสาจ']
 function directionPuzzle(key,index,askSide,place){
   const facing=skies.indexOf(key)
   const move=askSide?bearings[index]:sides[index]
   const options=askSide?sides:bearings
   const correct=options[askSide?(index-facing+4)%4:(facing+index)%4]
   const q='กัปตันน้อย หากเจ้าต้องการไปยังสถานที่ในตำนาน, ยามเมื่อเจ้ามองดูคำใบ้ที่ได้มา, '+place+' จะอยู่ทาง'+move+', เจ้าจะต้องแล่นหัวเรือไปทางใด'
   return [null,null,q,correct,...options.filter(v=>v!==correct)]
 }
 function issue(s){
   if(s.n>=s.order.length)return
   s.skyClues??=[]
   const pool=s.n===0?Object.keys(barrelClues):skies
   s.skyClues[s.n]??=pick(pool.filter(key=>!s.skyClues.slice(1).includes(key)))
   if(s.n===0)s.barrelClue=s.skyClues[0]
 }
 function read(s,n){
   const route=s.routes[n]
   if(n===s.order.length)return {route,lines:[finalMessage]}
   const key=s.skyClues?.[n]??(n===0?s.barrelClue:null)
   const lines=['เจ้าจงไปตามหาเบาะแสของขุมทรัพย์ที่หลับใหล ได้ที่'+route.text]
   if(key){
     if(n)lines.unshift('จงจำไว้ให้ดี','เพราะเจ้าจะต้องใช้มันสำหรับการเดินทางไปยังสถานที่ในตำนาน')
     lines.unshift('คำใบ้ของเจ้าคือ '+names[key])
   }
   return {route,lines,key}
 }
 function directionIndex(s){
   return s.n>0?skies.indexOf(s.skyClues?.[s.n]):-1
 }
 function riddle(s){
   const {key}=read(s,s.n)
   if(!key)return
   // Keep the original riddle for a sun or moon already issued in an older save.
   if(s.n>0&&skies.includes(key)){
     return directionPuzzle(key,pick([0,1,2,3]),pick([true,false]),pick(places))
   }
   const correct=barrelClues[key]
   return [null,null,'คำใบ้ของเจ้า คืออะไร',correct,...Object.values(barrelClues).filter(v=>v!==correct)]
 }
 return {init,issue,read,riddle,directionPuzzle,directionIndex,finalMessage}
})()
