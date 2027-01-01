// Optional inventory check. Requires the local static scan, no synthesis or API access.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx={}
for(const file of ['config','speech'])
  vm.runInNewContext(fs.readFileSync('outputs/paper-craft/audio/'+file+'.js','utf8'),ctx)
const source=require('../temp/tts-static-scan/hybrid/hybrid-1500.json')
const byId=new Map(source.clips.map(c=>[c.clip_id,c.text]))
const clips=[],index=new Map(),changes={}
function register(text,voice){
  assert(text)
  if(!index.has(text)){
    index.set(text,clips.length)
    clips.push({text,voices:[],uses:0})
  }
  const id=index.get(text),clip=clips[id]
  if(!clip.voices.includes(voice))clip.voices.push(voice)
  clip.uses++
  return id
}
const groups=['เมื่อพับเป็นกล่องให้รูป','แผ่นคลี่ข้อใดพับแล้วได้กล่องที่มีรูป','ภาพใดอยู่ถัดจาก','วงกลมที่อยู่คู่กับ']
const images=new Map(),counts=groups.map(()=>0)
const mappings=source.mappings.map(row=>{
  const text=row.original_text,plan=ctx.hybridSpeechPlan(text)
  if(plan)changes[row.pattern_id]=(changes[row.pattern_id]||0)+1
  const parts=plan?.clips??row.clip_ids.split(' | ').map(id=>byId.get(id))
  const joiners=plan?.joiners??JSON.parse(row.joiners)
  assert.equal(joiners.length,parts.length-1)
  const ids=parts.map(part=>register(part,row.voice_profile))
  const spoken=ids.map((id,i)=>(i?joiners[i-1]:'')+clips[id].text).join('')
  assert.equal(spoken,text.replace(/^(หมดเวลา ลองใหม่อีกครั้งนะ) \d+ แต้ม$/,'$1'))
  const group=groups.indexOf(parts[0])
  if(group>=0){
    counts[group]++
    assert(plan)
    assert.equal(parts.length,group<2?3:4)
    assert.equal(ctx.hybridSpeechPlan(parts.slice(0,3).join('')).clips.length,3)
    const name=parts[1]
    if(!images.has(name))images.set(name,{id:ids[1],voice:row.voice_profile,counts:groups.map(()=>0)})
    const image=images.get(name)
    assert.equal(ids[1],image.id)
    assert.equal(row.voice_profile,image.voice)
    image.counts[group]++
  }
  return {id:row.original_id,text,voice:row.voice_profile,ids,joiners,group,spoken,pattern:row.pattern_id}
})
assert.deepEqual(counts,[22,22,25,12])
assert.equal(clips.length,1032)
assert.equal(mappings.length,1500)
assert.equal(changes['M6-08'],5)
assert.equal(changes['M6-17'],26)
assert.equal(Object.values(changes).reduce((a,b)=>a+b,0),17+81+93+28+83)
assert.equal(changes['M5-RELATIONSHIP-Q'],8)
assert.equal(changes['M5-SEQUENCE-Q'],31)
assert.equal(changes['M4-03'],9)
for(const word of ['สูงที่สุด','ต่ำที่สุด']){
  assert.equal(clips[index.get(word)].uses,10)
}
assert.equal(ctx.hybridSpeechPlan('มีภาพทั้งหมดกี่รูป'),null)
assert.equal(ctx.hybridSpeechPlan('ทางด้านหน้าคือทิศอะไร').joiners.length,2)
for(const m of mappings){
  if(/^(มี.+กี่รูป|ภาพใดอยู่ก่อน)/.test(m.text)&&m.ids.length>1)
    assert.equal(images.get(clips[m.ids[1]].text).id,m.ids[1])
}
assert.equal(images.size,26)
assert.equal([...images.values()].filter(x=>x.counts.every(Boolean)).length,12)
const size=list=>list.reduce((n,c)=>n+[...c.text].length,0)
assert.equal(size(clips),17132)
const stats={rows:mappings.length,changes,before:source.clips.length,after:clips.length,
  beforeChars:size(source.clips),afterChars:size(clips)}
fs.mkdirSync('temp/tts-hybrid-plan',{recursive:true})
fs.writeFileSync('temp/tts-hybrid-plan/plan.json',JSON.stringify({stats,clips,mappings},null,2))
console.log(stats)
if(process.argv.includes('--csv')){
  const dir='docs/tts-review/hybrid-1032'
  fs.mkdirSync(dir,{recursive:true})
  function csv(file,rows){
    const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"'
    fs.writeFileSync(dir+'/'+file+'.csv','\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n')
  }
  const label=id=>'CL-'+String(id+1).padStart(4,'0')
  const ranked=clips.map((c,id)=>({...c,id})).sort((a,b)=>b.uses-a.uses||a.id-b.id)
  csv('unique-phrases',[['รหัสเสียง','วลี','จำนวนครั้งที่ใช้ทั้งหมด','จำนวนครั้งที่ใช้ซ้ำหลังครั้งแรก','รูปแบบเสียง'],
    ...ranked.map(c=>[label(c.id),c.text,c.uses,c.uses-1,c.voices.join(' | ')])])
  const width=Math.max(...mappings.map(m=>m.ids.length))
  const headers=['รหัสข้อความ','กลุ่มโจทย์ภาพ','ประโยคเต็ม','ข้อความที่อ่าน','ชื่อภาพ','รหัสเสียงชื่อภาพ','รูปแบบเสียง','หมวดเดิม','จำนวนชิ้น','รหัสเสียงตามลำดับ',...Array.from({length:width},(_,i)=>'วลี '+(i+1))]
  function review(m){
    const parts=m.ids.map(id=>clips[id].text)
    const picture=m.group>=0
    return [m.id,picture?m.group+1:'',m.text,m.spoken,picture?parts[1]:'',picture?label(m.ids[1]):'',m.voice,m.pattern,m.ids.length,m.ids.map(label).join(' | '),...Array.from({length:width},(_,i)=>parts[i])]
  }
  csv('all-sentences',[headers,...mappings.map(review)])
  if(process.argv.includes('--water-fold'))
    csv('changed-sentences',[headers,...mappings.filter(m=>['M6-08','M6-17'].includes(m.pattern)&&ctx.hybridSpeechPlan(m.text)).map(review)])
  csv('picture-questions',[headers,...mappings.filter(m=>m.group>=0).sort((a,b)=>a.group-b.group).map(review)])
  csv('picture-names',[['รหัสเสียง','ชื่อภาพ','รูปแบบเสียง','1 พับกล่อง','2 แผ่นคลี่','3 ภาพถัดไป','4 จับคู่สี','รวมใน 81 ข้อ'],
    ...Array.from(images,([name,x])=>[label(x.id),name,x.voice,...x.counts,x.counts.reduce((a,b)=>a+b)])])
}
