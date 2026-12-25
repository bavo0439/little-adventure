require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
let html=require('../tests/browser-fixture.cjs')().replace('<title>', '<base href="../outputs/paper-craft/"><style>#gate.lesson{width:355px!important}</style><title>')
const test=`
try{
 state=fresh();crewInit();speak=()=>{};
 function expect(b,msg){if(!b)throw Error(msg)}
 const id=skills.indexOf('มองจากด้านหลัง')
 expect(bank.flat().length===324&&skills.length===19,'bank')
 expect(Array.from({length:25},()=>QuestionEngine.generateChest(0)).flat().some(q=>q.child),'chest')
 const samples=[[0,1,1,-1,true,0,0],[2,0,-1,1,false,1,1],[3,2,1,1,true,2,0]]
 const used=[]
 for(const [prop,pose,hand,side,near,shirt,hair] of samples){
   state.backScenes=[{prop,pose,hand,side,near,shirt,hair}]
   const q=QuestionEngine.generate(id,used)
   expect(q.views[q.k].hand===-hand&&q.views[q.k].side===-side&&q.views[q.k].near!==near,'example')
   used.push(q.id)
 }
 expect(new Set(used).size===3,'templates')
 delete state.backScenes
 delete state.backViewModes
 const directions=new Set()
 for(let n=0;n<24;n++){
  progress(id).level=n%3+1
  const orig=QuestionEngine.generate(id)
  const q=JSON.parse(JSON.stringify(orig)),s=q.child,v=q.views[q.k]
  directions.add(q.fromBack)
  expect(q.q.includes(q.fromBack?'ไปดูด้านหน้า':'ไปดูด้านหลัง'),'question')
  expect(v.hand===-s.hand&&v.side===-s.side&&v.near!==s.near,'perspective')
  expect(new Set(q.a).size===4,'labels')
  expect(new Set(q.views.map((_,i)=>BackViewArt.choice(q,i))).size===4,'unique')
  expect(BackViewArt.choice(q,q.k)===BackViewArt.choice(orig,orig.k),'save')
  for(const mark of [null,'◯','✕'])for(const right of [false,true]){
    let pass
    present(q,'ทดสอบ',(ok,answer,a,m)=>{pass=ok;expect(right===a&&m===(mark!=='✕'),'grading');feedbackCard(answer,[['ต่อไป']],q,a,ok)},mark?'◯':null)
    const buttons=[...gate.querySelectorAll('.backChoice')]
    const front='M0 69L4 76L11'
    expect(gate.querySelector('.backFrame').innerHTML.includes(front)===!q.fromBack,'prompt art')
    expect(buttons.every(b=>b.innerHTML.includes(front)===q.fromBack),'choice art')
    expect(buttons.length===4&&gate.querySelectorAll('.answers svg').length===4,'choices')
    expect(gate.scrollWidth<=gate.clientWidth+2,'overflow')
    if(mark)gate.querySelectorAll('.symbol')[mark==='◯'?0:1].click()
    buttons.find(b=>b.getAttribute('aria-label').slice(2)===q.a[right?q.k:(q.k+1)%4]).click()
    gate.lastElementChild.click()
    expect(pass===(right&&mark!=='✕'),'result')
    expect(Array.from(gate.querySelectorAll('.backBoard .foldLegend'),el=>el.textContent).join('')===(q.fromBack?'ด้านหลังด้านหน้า':'ด้านหน้าด้านหลัง'),'feedback labels')
    const parts=gate.querySelectorAll('.backBoard [data-part]')
    expect(parts.length===4&&parts[0].dataset.part===parts[3].dataset.part,'depth')
  }
 }
 expect(directions.size===2,'both directions')
 state.backViewModes=[true]
 state.backScenes=[{prop:0,pose:1,hand:1,side:-1,near:true,shirt:0,hair:0}]
 const q=QuestionEngine.generate(id)
 present(q,'หีบสมบัติ • ข้อ 1 / 5',()=>{},'◯')
 if(SOLVED)feedbackCard('ถูกต้อง ⭐',[['ข้อต่อไป']],q,true,true)
}catch(e){gate.textContent=e.stack; if(!gate.open)gate.showModal()}
`
fs.writeFileSync('temp/check-back.html',html.replace('if(state)init();else chooseLevel();',test.replace('SOLVED',process.argv[2]||'false')))

