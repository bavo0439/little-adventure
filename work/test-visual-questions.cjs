const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const code=require('../tests/load-questions.cjs')()
const gen=vm.runInNewContext(code+';VisualQuestions')
const state={},icons=Array.from('🐟🐙🐢🐬🦀🐳🐚🍎🍌🍇🍓🍊🌙⭐🌞🌈🔴🔵🟢🟡🐘🐇🐅🐈🐥')
const names='ปลา หมึก เต่า โลมา ปู วาฬ หอย แอปเปิล กล้วย องุ่น สตรอว์เบอร์รี ส้ม พระจันทร์ ดาว พระอาทิตย์ รุ้ง วงกลมสีแดง วงกลมสีน้ำเงิน วงกลมสีเขียว วงกลมสีเหลือง ช้าง กระต่าย เสือ แมว ลูกไก่'.split(' ')
let total=0
for(const skill of gen.skills)for(const level of [1,2,3]){
 const keys=new Set()
 for(let t=0;t<500;t++){
  const q=JSON.parse(JSON.stringify(gen.draw({skill,level},state)))
  const {visual:v,memory:m,a,k}=q,seq=Array.from((v||m||'').replace(/\s/g,'')),answer=a[k]
  keys.add([q.q,v,m,q.steps].join('|'))
  assert(a.length===4&&new Set(a).size===4&&answer&&q.why)
  if(q.images)assert(q.images.length===4&&new Set(q.images).size===4)
  const ref=q.images?.[q.labels.indexOf(answer)]
  const image=ref?.split(':')[0]
  if(ref)assert.equal(ref,q.referenceIcons[image])
  if(skill===2){
   seq.pop()
   const period=[2,3,4].find(n=>seq.length>=2*n&&seq.every((item,i)=>item===seq[i%n]))
   assert.equal(image,seq[seq.length%period])
  }
  if(skill===3||skill===6){
   const rows=v.split('\n').map(s=>Array.from(s.slice(4)))
   if(skill===3){
    assert.equal(new Set(rows.filter((r,i)=>i!==k).map(r=>r.join(''))).size,1)
    assert.equal(rows.filter(r=>r.join('')===rows[k].join('')).length,1)
   }else{
    const rank=rows.map(r=>r.length).filter(n=>q.q.includes('มาก')?n>rows[k].length:n<rows[k].length).length
    assert.equal(rank,level===3?1:0)
   }
  }
  if(skill===4){
   if(level===1)assert.equal(image,seq[[0,3,4,1][['บน','ขวา','ล่าง','ซ้าย'].findIndex(d=>q.q.includes('ด้าน'+d))]])
   else{
    const rotation=q.q.match(/หมุน(ตาม|ทวน)เข็มนาฬิกา.*?(\d+) ครั้ง/)
    assert(rotation,q.q)
    const turns=(rotation[1]==='ตาม'?1:-1)*Number(rotation[2])
    assert.equal(image,'↑→↓←'[('↑→↓←'.indexOf(v)+turns+4)%4])
   }
  }
  if(skill===5){
   const name=level===1?q.q.slice(2,-6):q.q.split('รูป')[1].split(' ')[0]
   const icon=level===1?seq[0]:icons[names.indexOf(name)]
   const count=seq.filter(c=>c===icon).length
   assert.equal(+answer,count+(level===1?0:(q.q.includes('เพิ่ม')?1:-1)*Number(q.q.match(/\d/)[0])))
  }
  if(skill===10){
   if(m.includes('💎'))assert.equal(+answer,Array.from(m.replace(/\s/g,'')).indexOf('💎')+1)
   else if(q.memo){
    const animal=icons[names.indexOf(q.q.split('คู่กับ')[1].split('เป็นสี')[0])]
    assert.equal(image,seq[seq.indexOf(animal)-1])
   }else if(q.q.includes('จากซ้าย'))assert.equal(image,seq[+q.q.match(/\d/)[0]-1])
   else{
    const before=q.q.includes('ก่อน'),word=before?q.q.split('ก่อน')[1].split('ทันที')[0]:q.q.split('ถัดจาก')[1].split('ไปทาง')[0]
    assert.equal(image,seq[seq.indexOf(icons[names.indexOf(word)])+(before?-1:1)])
   }
  }
  if(skill===11){
   const [steps,back=0]=q.q.match(/\d/g).map(Number)
   const start=q.steps.indexOf(icons[names.indexOf(q.q.split('เริ่มที่')[1].split(' ')[0])]),sign=q.q.includes('ขวา')?1:-1
   assert(start+steps*sign>=0&&start+steps*sign<4)
   assert.equal(image,q.steps[start+sign*(steps-back)])
  }
  total++
 }
 assert(keys.size>=6)
}
console.log(total,'random visual questions OK')
