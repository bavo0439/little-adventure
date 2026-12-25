const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>a.slice().sort(()=>Math.random()-.5)
const L=vm.runInNewContext(require('../tests/load-questions.cjs')()+';Listening')
let n=0,z=0,ties=0
for(const topic of ['food','pack'])for(const level of [1,2,3])for(let i=0;i<1000;i++){
 const chest=i%2===0,qs=JSON.parse(JSON.stringify(L.series({level,topic},chest)))
 const story=qs[0].story
 assert.equal(new Set(qs.map(q=>q.q)).size,qs.length)
 assert(qs.length>=(chest?2:3)&&qs.length<=(chest?3:5))
 const nums=story.match(/\d+/g).map(Number)
 for(const [j,entry] of qs.entries()){
  const {q,a,k}=entry
  assert(entry.part===j+1&&entry.parts===qs.length&&entry.story===story)
  assert(a.length===4&&new Set(a).size===4&&a[k]!==undefined)
  let expected
  if(topic==='food'){
   const [start,buy,take,gift=0]=nums
   expected=q.startsWith('ตอนนี้')?start+buy-take+gift:q.startsWith('พ่อ')?buy:q.startsWith('แม่')?take:q.startsWith('ก่อน')?start:q.startsWith('คุณยาย')?gift:start+buy
   assert(expected>=0)
   if(!expected)z++
  }else{
   const m=story.match(/เริ่มด้วย(\S+) (\d+) \S+ วาง(\S+) (\d+) \S+ ทับ แล้ววาง(\S+) (\d+) \S+ ไว้บนสุด กระเป๋าปิดไม่ได้ จึงดึง(\S+)ออก (\d+)/)
   const things=[m[1],m[3],m[5]],removed=m[7],left=nums[things.indexOf(removed)]-nums[3]
   const other=nums[things.findIndex(x=>x!==removed&&!['ร่ม','กระบอกน้ำ','ลูกบอล'].includes(x))]
   assert(left>0)
   expected=q.includes('บนสุด')?things[2]:q.includes('ล่างสุด')?things[0]:q.includes('รวมกัน')?left+other:q.includes('เหลือ')?left:Math.abs(left-other)
   if(expected===0){assert(q.includes('ต่างกัน'));ties++}
  }
  assert.equal(a[k],String(expected))
  n++
 }
 if(i===1&&level===1)console.log(story,qs.map(x=>x.q+' '+x.a[x.k]))
}
console.log({n,z,ties})
