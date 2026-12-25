require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
let html=require('../tests/browser-fixture.cjs')().replace('<title>', '<base href="../outputs/paper-craft/"><style>#gate.lesson{width:355px!important}</style><title>')
const test=`
try{
 state=fresh();crewInit();speak=()=>{};
 function expect(b,msg){if(!b)throw Error(msg)}
 expect(bank.flat().length===324&&skills.length===19,'bank');
 expect(QuestionEngine.generate(12).paper,'fold');
 const chest=Array.from({length:20},()=>QuestionEngine.generateChest(0)).flat()
 for(const axis of [1,2]){
  const id=12+axis;
  expect(chest.some(q=>q.axis===axis&&q.scene),'chest')
  delete state.reflections
  const used=new Set()
  for(let n=0;n<36;n++){
   progress(id).level=n%3+1
   const orig=QuestionEngine.generate(id)
   if(n<6)used.add(orig.scene.subject)
   const q=JSON.parse(JSON.stringify(orig))
   const v=q.variants[q.k]
   expect(v.pose===(q.scene.face^axis)&&v.star===(q.scene.corner^axis),'axis')
   expect(new Set(q.a).size===4,'labels')
   expect(new Set(q.variants.map((_,i)=>ReflectionArt.choice(q,i))).size===4,'pictures')
   expect(ReflectionArt.choice(q,q.k)===ReflectionArt.choice(orig,orig.k),'save')
   if(n>5)continue
   for(const mark of [null,'◯','✕'])for(const right of [false,true]){
     let pass;
     present(q,'ทดสอบ',(ok,answer,a,m)=>{pass=ok;expect(right===a&&m===(mark!=='✕'),'grading');feedbackCard(answer,[['ต่อไป']],q,a,ok)},mark?'◯':null)
     const buttons=[...gate.querySelectorAll('.reflectionChoice')]
     expect(buttons.length===4&&gate.querySelectorAll('.answers svg').length===4,'choices')
     expect(gate.scrollWidth<=gate.clientWidth+2,'overflow')
     if(mark)gate.querySelectorAll('.symbol')[mark==='◯'?0:1].click()
     buttons.find(b=>b.getAttribute('aria-label').slice(2)===q.a[right?q.k:0]).click()
     gate.lastElementChild.click()
     expect(pass===(right&&mark!=='✕'),'result')
     expect(gate.querySelector('.reflectionBoard svg'),'feedback')
   }
  }
  expect(used.size===6,'deck')
 }
 const q=QuestionEngine.generate(12+AXIS)
 present(q,'หีบสมบัติ • ข้อ 1 / 5',()=>{},'◯')
}catch(e){gate.textContent=e.stack; if(!gate.open)gate.showModal()}
`
fs.writeFileSync('temp/check-reflection.html',html.replace('if(state)init();else chooseLevel();',test.replace('AXIS',process.argv[2])))
