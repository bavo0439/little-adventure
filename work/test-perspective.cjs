require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
let html=require('../tests/browser-fixture.cjs')().replace('<title>', '<base href="../outputs/paper-craft/"><style>#gate.lesson{width:355px!important}</style><title>')
const test=`
try{
 state=fresh();crewInit();speak=()=>{};
 function expect(b,msg){if(!b)throw Error(msg)}
 const id=skills.indexOf('มองวัตถุหลายด้าน')
 expect(bank.flat().length===324&&skills.length===19,'bank')
 expect(Array.from({length:30},()=>QuestionEngine.generateChest(0)).flat().some(q=>q.perspective),'chest')
 delete state.viewSides
 const all=new Set(),modes=new Set()
 for(let n=0;n<500;n++){
   progress(id).level=n%3+1
   const orig=QuestionEngine.generate(id),q=JSON.parse(JSON.stringify(orig))
   if(n<5)all.add(q.d)
   const h=Math.max(...q.cells.map(c=>c.length))
   expect(h>=2&&h<=3&&q.cells.some(c=>c.length===1),'height')
   const ids=q.cells.flat()
   expect(ids.every(Boolean)&&ids.includes(7)&&ids.some(i=>[2,5,9].includes(i))&&ids.some(i=>[1,3,4,6,8].includes(i)),'mixed')
   const t=q.d===4
   const answer=Array(t?9:3*h).fill(0)
   q.cells.flatMap((stack,i)=>stack.map((v,z)=>({v,x:i%3,y:Math.floor(i/3),z}))).map(({v,x,y,z})=>({v,col:t?3*y+x:(h-1-z)*3+[x,2-y,2-x,y][q.d],near:[y,x,-y,-x,z][q.d]})).sort((a,b)=>a.near-b.near).forEach(({col,v})=>{
     const prev=answer[col],round=i=>i===7||t&&[2,5,9].includes(i)
     answer[col]=v+(round(v)?10*(round(prev%10)?Math.floor(prev/10):prev):0)
   })
   expect(new Set(q.observers).size===5&&q.observers[4]==='owl','animals')
   modes.add(q.reverse)
   if(q.reverse){
     expect(q.candidates[q.k]===q.d&&q.a[q.k]===fauna[q.observers[q.d]][0],'animal key')
     expect(answer.join()===q.target.join(),'reverse projection')
     expect([0,1,2,3,4].filter(i=>PerspectiveQuiz.project(q.cells,i).join()===q.target.join()).length===1,'ambiguity')
   }else expect(answer.join()===q.views[q.k].join(),'projection')
   expect(q.a.length===4,'count')
   expect(new Set(q.a).size===4&&(q.reverse||new Set(q.views.map(v=>v.join())).size===4),'unique')
   if(n>9)continue
   for(const mark of [null,'◯','✕'])for(const right of [false,true]){
    let pass
    present(q,'ทดสอบ',(ok,answer,a,m)=>{pass=ok;expect(right===a&&m===(mark!=='✕'),'grading');feedbackCard(answer,[['ต่อไป']],q,a,ok)},mark?'◯':null)
    const cycle=gate.querySelector('.layerTools button'),frame=gate.querySelector('.viewScene'),before=frame.innerHTML
    for(let step=0;step<h;step++){cycle.click();expect(frame.innerHTML!==before,'layer')}
    cycle.click();expect(frame.innerHTML===before,'restore')
    const buttons=[...gate.querySelectorAll('.perspectiveChoice,.observerChoice')]
    expect(buttons.length===4&&gate.querySelectorAll('.answers svg').length===4,'choices')
    expect(gate.scrollWidth<=gate.clientWidth+2,'overflow')
    if(mark)gate.querySelectorAll('.symbol')[mark==='◯'?0:1].click()
    buttons.find(b=>b.getAttribute('aria-label').slice(2)===q.a[right?q.k:(q.k+1)%4]).click()
    gate.lastElementChild.click()
    expect(pass===(right&&mark!=='✕'),'result')
    expect(gate.querySelector('.viewKey svg'),'solution')
   }
 }
 expect(all.size===5&&modes.size===2,'cycle')
 state.viewModes=[REVERSE]
 state.viewSides=[SIDE]
 progress(id).level=3
 present(QuestionEngine.generate(id),'หีบสมบัติ • ข้อ 1 / 5',()=>{},'◯')
}catch(e){gate.textContent=e.stack; if(!gate.open)gate.showModal()}
`
fs.writeFileSync('temp/check-perspective.html',html.replace('if(state)init();else chooseLevel();',test.replace('SIDE',process.argv[2]||'1').replace('REVERSE',process.argv[3]||'false')))
