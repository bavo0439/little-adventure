require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/check-menu.html',html.replace('if(state)init();else chooseLevel();',`
try{
 const expect=(v,msg)=>{if(!v)throw Error(msg)}
 const click=label=>{
   const b=[...gate.querySelectorAll('button')].find(b=>b.textContent.includes(label))
   expect(b,label);b.click()
 }
 function back(title){
   const bs=gate.querySelectorAll('button.menuBack')
   expect(bs.length===1&&bs[0].querySelector('.actionIcon'),'single icon Back')
   bs[0].click()
   expect(title?gate.textContent.includes(title):!gate.open,'return '+title)
 }
 save=()=>{};speak=()=>{};speakLines=()=>{}
 state=fresh('normal');state.ready=true;init()
 expect(!$('closet')&&typeof menu==='undefined'&&typeof games==='undefined','parked menu')
 expect($('advancedMenu').querySelector('svg.actionIcon'),'map shortcut')
 let origin
 Advanced.open=page=>{origin=page}
 $('advancedMenu').click();expect(origin==='map','map')
 chooseLevel(true)
 expect(gate.querySelectorAll('.levelList button').length===3,'levels')
 back()
 chooseLevel()
 expect([...gate.querySelectorAll('button')].filter(b=>b.textContent.includes('Advanced')).length===1,'single Advanced')
 gate.close()
 guardianLesson(0)
 expect(gate.open&&gate.querySelector('button'),'island lesson')
 gate.close()
 document.body.innerHTML='<h2>PASS menu navigation</h2>'
}catch(e){gate.close();document.body.innerText=e.stack}
`))
