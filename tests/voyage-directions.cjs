const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const engine=vm.runInNewContext(fs.readFileSync('outputs/paper-craft/core/random.js','utf8')+';GameRandom.reset(23);'+fs.readFileSync('outputs/paper-craft/gameplay/voyage-config.js','utf8')+fs.readFileSync('outputs/paper-craft/gameplay/direction-engine.js','utf8')+';'+fs.readFileSync('outputs/paper-craft/gameplay/voyage-clues.js','utf8')+';VoyageClues')
const compass=['ทิศเหนือ','ทิศตะวันออก','ทิศใต้','ทิศตะวันตก']
const sides=['ด้านหน้า','ขวามือ','ด้านหลัง','ซ้ายมือ']
const orientations=[[0,1,2,3],[1,2,3,0],[2,3,0,1],[3,0,1,2]]
for(const [key,name] of Object.entries({north:'ดาวเหนือ',south:'ดาวใต้',sunrise:'พระอาทิตย์ตอนเช้า',sunset:'พระอาทิตย์ตอนเย็น'})){
 const state={order:[0,1],routes:[{},{text:'เกาะถัดไป'}],skyClues:['moon',key]}
 assert.deepEqual([...engine.read(state,1).lines],['คำใบ้ของเจ้าคือ '+name,'จงจำไว้ให้ดี','เพราะเจ้าจะต้องใช้มันสำหรับการเดินทางไปยังสถานที่ในตำนาน','เจ้าจงไปตามหาเบาะแสของขุมทรัพย์ที่หลับใหล ได้ที่เกาะถัดไป'])
 assert.equal(engine.read(state,0).lines.length,2)
}
for(const key of ['sun','moon','north','south']){
 const state={n:0,order:[0],routes:[{text:'เกาะแรก'}],skyClues:[key]}
 assert.equal(engine.directionIndex(state),-1)
 assert.equal(engine.riddle(state)[2],'คำใบ้ของเจ้า คืออะไร')
 assert.deepEqual([...engine.read(state,1).lines],[engine.finalMessage])
}
let count=0
for(const [id,n] of Object.entries({north:0,sunrise:1,south:2,sunset:3}))
 for(const turn of [0,1,2,3])
 for(const askSide of [true,false]){
   const [,,q,...a]=engine.directionPuzzle(id,turn,askSide)
   const facing=orientations[n]
   const move=(askSide?compass:sides)[turn]
   assert.equal(q,askSide?'เมื่อเจ้ามองไปยังคำใบ้ที่ได้มา, ทาง'+move+'อยู่ด้านไหน':'เมื่อเจ้ามองไปยังคำใบ้ที่ได้มา, ทาง'+move+'คือทิศอะไร')
   assert.deepEqual([...a].sort(),[...(askSide?sides:compass)].sort())
   assert.equal(new Set(a).size,4)
   if(askSide){
     assert.equal(a[0],sides[facing.indexOf(compass.indexOf(move))])
   }else{
     assert.equal(a[0],compass[facing[sides.indexOf(move)]])
   }
   count++
 }
for(const difficulty of ['easy','normal','hard']){
 const hits=new Set()
 const state={difficulty,n:1,order:[0,1],routes:[{},{}],skyClues:['moon','sunrise']}
 for(let i=0;i<300;i++){
   const q=engine.riddle(state)[2]
   hits.add(q)
 }
 assert.equal(hits.size,8)
}
console.log(count,'direction puzzles passed')
