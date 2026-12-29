require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs')
const html=fs.readFileSync('outputs/paper-craft/index.html','utf8').replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/check-advanced.html',html.replace('</html>',`<script>
window.addEventListener('load',()=>{
const testErrors=[]
const prefsKey='little-adventure.question-settings.v1'
const originalPrefs=localStorage.getItem(prefsKey)
window.onerror=(m,s,l)=>testErrors.push(m+' '+s+' '+l)
try{
 const expect=(v,msg)=>{if(!v)throw Error(msg+' '+testErrors.join())}
 const click=t=>{
   const b=Array.from(gate.querySelectorAll('button')).find(b=>b.textContent.includes(t))
   expect(b,t);b.click()
 }
 const before=localStorage.getItem(key)
 expect(Advanced.active,'query')
 const cardsInGate=()=>gate.querySelectorAll('.testCard')
 function check(){
   expect(cardsInGate().length===10,'cards')
   for(const card of cardsInGate()){
     expect(card.querySelectorAll('.answers button').length===4,'options')
     card.querySelector('.answers button').click()
     expect(card.querySelectorAll('.testRight').length===1,'grading')
   }
 }
 click('สุ่มคละ')
 expect(!gate.querySelector('.testSettings'),'no shared settings')
 check()
 const first=cardsInGate()[0]
 click('สุ่มใหม่');check();expect(!first.isConnected,'old cards')
 const back=()=>{
   expect(gate.querySelectorAll('button.menuBack').length===1,'one Back')
   expect(!gate.textContent.includes('กลับ Advanced'),'duplicate')
   click('Back')
 }
 back()
 click('เลือกหมวดโจทย์')
 expect(gate.querySelectorAll('.tiles .categoryTile').length===activeSkillIds.length&&!gate.textContent.includes('สังเกตภาพ'),'active categories')
 expect(gate.querySelectorAll('.tiles .categoryMaster').length===activeSkillIds.length,'category switches')
 for(const id of activeSkillIds){
   const name=skills[id]
   const btn=Array.from(gate.querySelectorAll('.tiles button')).find(b=>b.textContent===name)
   expect(btn,name);btn.click();check()
   const toggle=v=>gate.querySelector('[data-setting="'+v+'"]')
   const pressed=v=>toggle(v).getAttribute('aria-pressed')==='true'
   expect(gate.querySelectorAll('.testSettings').length===1,'settings')
   for(const level of [1,2,3])if(!pressed(level))toggle(level).click()
   toggle(1).click();toggle(3).click()
   expect(!pressed(1)&&pressed(2)&&!pressed(3),'levels')
   toggle(2).click()
   const generate=gate.querySelector('.testTools button:not(.menuBack)')
   expect(!pressed(2)&&generate.disabled&&!cardsInGate().length,'disabled category')
   const master=gate.querySelector('.categoryMaster')
   expect(master.textContent==='เปิด'&&master.classList.contains('inactive'),'master on without levels')
   master.click()
   expect(generate.disabled&&!cardsInGate().length,'master off without levels')
   toggle(2).click()
   expect(pressed(2)&&!generate.disabled&&master.textContent==='ปิด'&&master.classList.contains('inactive'),'preview with master off')
   generate.click()
   expect(cardsInGate().length===10&&[...cardsInGate()].every(card=>card.querySelector('.topic').textContent.includes('ระดับ 2')),'preview uses enabled level')
   expect(!QuestionSettings.enabledSkills().includes(id)&&JSON.parse(localStorage.getItem(prefsKey))[id].master===false,'preview keeps master off')
   master.click()
   expect(!master.classList.contains('inactive')&&pressed(2),'restore level')
   expect(!generate.disabled,'enabled category')
   expect(cardsInGate().length===10&&[...cardsInGate()].every(card=>card.querySelector('.topic').textContent.includes('ระดับ 2')),'nearest level')
   toggle(1).click();toggle(3).click()
   if(id===Skill.overlay){
     toggle(1).click();toggle(2).click()
     for(let batch=0;batch<2;batch++){
       if(batch)click('สุ่มใหม่')
       expect(cardsInGate().length===10,'ten overlay cards')
       for(const card of cardsInGate()){
         expect(card.querySelector('.topic').textContent.includes('ระดับ 3'),'hard overlay')
         const grids=card.querySelectorAll('path[d^="M0 0H90V90H0Z"]')
         expect(grids.length===6&&[...grids].every(g=>g.getAttribute('d').includes('M67.5 0V90 M0 67.5H90')),'4x4 prompt and choices')
       }
     }
     toggle(1).click();toggle(2).click()
   }
   expect(!!toggle(true)===((QuestionSettings.supports(id,'reversible')||QuestionSettings.supports(id,'negation'))),'supported')
   if(id===Skill.waterChange)expect(!gate.querySelector('[aria-label*="Negation"]'),'water negation hidden')
   if(toggle(true)){
     const original=pressed(true)
     toggle(true).click()
     expect(pressed(true)&&!pressed(false),'enabled')
     check()
     if(id===Skill.shadow)expect([...cardsInGate()].some(c=>c.querySelector('.testPrompt').textContent.includes('ไม่อยู่')),'negation present')
     else if(id!==Skill.perspective)expect([...cardsInGate()].some(c=>c.querySelector('.topic').textContent.includes('ย้อนกลับ')),'reverse present')
     if(id===Skill.cube){
       expect(gate.querySelectorAll('.cubeChoice .observerName').length===0,'picture answers')
       expect(gate.querySelectorAll('.cubeChoice svg[aria-label="แผ่นคลี่กล่อง"]').length>=4,'net choices')
     }
     toggle(false).click()
     expect(!pressed(true)&&pressed(false)&&![...cardsInGate()].some(c=>c.querySelector('.topic').textContent.includes('ย้อนกลับ')),'disabled')
     toggle(original).click()
   }
   click('สุ่มใหม่');check()
   back()
   expect(!gate.classList.contains('testGallery')&&gate.querySelector('.tiles'),'categories')
 }
 back()
 click('Settings')
 const rows=()=>gate.querySelectorAll('.skillSummary tbody tr')
 const sampleId=activeSkillIds[0]
 const selected=QuestionSettings.get(sampleId).levels.slice()
 for(const n of selected)QuestionSettings.toggle(sampleId,n)
 const levelsBefore=JSON.stringify(activeSkillIds.map(id=>QuestionSettings.get(id).levels))
 for(const [label,value] of [['ปิดทั้งหมด',false],['เปิดทั้งหมด',true]]){
   Array.from(gate.querySelectorAll('.testTools button')).find(b=>b.textContent===label).click()
   const saved=JSON.parse(localStorage.getItem(prefsKey))
   expect(activeSkillIds.every(id=>saved[id].master===value),'bulk master saved')
   expect(JSON.stringify(activeSkillIds.map(id=>saved[id].levels))===levelsBefore,'bulk preserves levels')
   expect([...rows()].every(row=>row.querySelector('.categoryMaster').textContent===(value?'เปิด':'ปิด')),'bulk labels')
   expect(!QuestionSettings.enabled(sampleId),'empty category stays inactive')
 }
 for(const n of selected)QuestionSettings.toggle(sampleId,n)
 expect(rows().length===activeSkillIds.length,'settings rows')
 for(const [index,id] of activeSkillIds.entries()){
   const row=rows()[index]
   expect(row.cells[0].textContent===skills[id],'summary category')
   expect((row.cells[3].textContent==='✓')===(id===Skill.listeningSeries),'summary series')
   expect(!('seriesSupport' in QuestionSettings.get(id)),'global only')
   if(id===Skill.waterChange)expect(row.cells[5].textContent==='N/A','water negation N/A')
   expect((row.cells[1].textContent==='✓')===QuestionSettings.supports(id,'reversible'),'summary reverse')
   expect((row.cells[2].textContent==='✓')===QuestionSettings.supports(id,'negation'),'summary negation')
   const control=row.querySelector('.categoryMaster')
   control.click()
   expect(!QuestionSettings.enabled(id)&&JSON.parse(localStorage.getItem(prefsKey))[id].master===false,'saved master')
   control.click()
   row.querySelector('button').click()
   check()
   expect(gate.querySelector('.testTitle').textContent.includes(skills[id]),'correct gallery')
   back()
 }
 const last=()=>rows()[activeSkillIds.length-1]
 gate.scrollTop=gate.scrollHeight
 const pos=gate.scrollTop
 last().querySelector('button').click()
 for(const b of gate.querySelectorAll('[data-setting][aria-pressed=true]'))b.click()
 back()
 expect(last().cells[6].textContent==='ปิดหมวด'&&gate.scrollTop===pos,'summary updates and scroll')
 last().querySelector('button').click()
 expect(!cardsInGate().length,'empty from summary')
 gate.querySelector('[data-setting="1"]').click()
 check()
 back()
 back()
 // No categories: empty mixed list, no rewards or stuck chest demo.
 const selectOnly=id=>{
   localStorage.setItem(prefsKey,JSON.stringify(Object.fromEntries(activeSkillIds.map(s=>[s,{levels:s===id?[2]:[]}]))))
   QuestionSettings.refresh()
 }
 selectOnly(null)
 click('สุ่มคละ')
 expect(!cardsInGate().length&&gate.querySelector('.testTools button:not(.menuBack)').disabled,'disabled mixed')
 selectOnly(Skill.shadow)
 check()
 expect([...cardsInGate()].every(c=>c.querySelector('.topic').textContent.includes('เงาดำ')),'mixed only enabled')
 selectOnly(null)
 expect(!cardsInGate().length,'empty after live update')
 back()
 click('ทดสอบเปิดหีบ')
 speakLines=(lines,pause,fairy,done)=>done?.()
 click('Easy')
 expect(gate.textContent.includes('อย่างน้อยหนึ่งหมวด')&&!state.islands[state.ashore].questions,'empty chest')
 back()
 back()
 // One different allowed level per category, changed while Advanced is open.
 const allowed=id=>1+(id%3)
 localStorage.setItem(prefsKey,JSON.stringify(Object.fromEntries(activeSkillIds.map(id=>[id,{levels:[allowed(id)]}]))))
 click('สุ่มคละ')
 for(let n=0;n<5;n++){
   check()
   for(const card of cardsInGate()){
     const topic=card.querySelector('.topic').textContent
     const id=activeSkillIds.find(id=>topic.includes(' · '+skills[id]+' · '))
     expect(id!==undefined&&topic.includes('ระดับ '+allowed(id)),'mixed level '+topic)
   }
   click('สุ่มใหม่')
 }
 back()
 click('ทดสอบเปิดหีบ')
 for(const label of ['Easy','Normal','Hard']){
   click(label)
   const questions=state.islands[state.ashore].questions
   expect(questions.length===5&&questions.every(q=>q.level===allowed(q.skill)),'chest levels '+label)
   back()
 }
 speakLines=(lines,pause,fairy,done)=>done?.()
 click('Easy')
 expect(state.difficulty==='easy'&&state.islands[state.ashore].questions.length===5,'chest')
 expect(!save()&&localStorage.getItem(key)===before,'save')
 click('เปิดหีบ')
 back()
 expect(gate.textContent.includes('Easy'),'chest levels')
 back()
 const games=['Boss Fight Demo','Fishing','Royal Navy Clash']
 expect(games.every(name=>!gate.textContent.includes(name)),'games only in submenu')
 click('Mini Games')
 expect(games.every(name=>gate.textContent.includes(name)),'all mini games')
 back()
 expect(gate.textContent.includes('Mini Games'),'home')
 expect(!testErrors.length,testErrors.join())
 gate.close()
 document.body.innerHTML='<h2>PASS all 31 categories, mixed sets, grading, chest and save isolation</h2>'
}catch(error){gate.close();document.body.innerText=error.stack;document.body.style.cssText='display:block;background:white;color:black;white-space:pre-wrap'}
finally{
 if(originalPrefs===null)localStorage.removeItem(prefsKey)
 else localStorage.setItem(prefsKey,originalPrefs)
}
})
</script></html>`))
