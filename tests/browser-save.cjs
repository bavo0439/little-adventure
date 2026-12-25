require('node:fs').mkdirSync('temp',{recursive:true})
// Generate two local fixtures for the same URL. Use an isolated browser profile.
const fs=require('node:fs')
const previous=process.argv[2]==='old'
const root=previous?'releases/v0.4/outputs/paper-craft/':'outputs/paper-craft/'
const html=fs.readFileSync(root+'index.html','utf8').replace('<title>','<base href="../'+root+'"><title>')
const prepare=`
 localStorage.removeItem(key)
 state=fresh('normal')
 init()
 state.stars=37
 state.coins=11
 state.life=4
 state.ready=true
 const first=state.order[0],island=state.islands[first]
 island.questions=chestSet(first)
 island.count=2
 state.crew.log[10]={level:2,last:[1],recent:['10-5'],miss:[]}
 save()
 localStorage.setItem('expected',JSON.stringify(island.questions))
 expect(!JSON.parse(localStorage.getItem(key)).saveVersion,'unexpected version')
`
const resume=`
 expect(state.life===4&&state.stars===37&&state.coins===11,'rewards')
 expect(progress(Skill.memory).level===2,'log')
 const first=state.order[0],island=state.islands[first]
 expect(state.saveVersion===5&&island.count===2,'progress')
 expect(JSON.stringify(island.questions)===localStorage.getItem('expected'),'changed queue')
 expect(PirateNavigation.scopeRange(state,clearLine)!==undefined,'navigation')
 const route=path({x:state.bx,y:state.by})
 expect(route?.length&&route.every((p,i)=>clearLine(route[i-1]||state,p)),'route')
 gate.close();$('briefing').close()
 land={...island,i:first}
 chestRun()
 gate.querySelector('button').click()
 if(island.questions[2].part===1)gate.querySelector('button:last-child').click()
 if(island.questions[2].memory&&!gate.querySelector('.answers'))gate.querySelector('button').click()
 expect(gate.querySelectorAll('.answers button').length===4,'resumed answers')
 expect(gate.textContent.includes('3 / 5'),'counter')
 gate.close()
 practice()
 expect(gate.querySelectorAll('.practiceLevel').length===19,'practice')
`
fs.writeFileSync('temp/save-resume.html',html.replace('</html>',`<script>
try{
 const expect=(ok,msg)=>{if(!ok)throw Error(msg)}
 speak=speakLines=()=>{}
 ${previous?prepare:resume}
 document.body.innerHTML='<h1>PASS ${previous?'v0.4 save':'v0.5 resume'}</h1>'
}catch(e){document.body.innerText=e.stack}
</script></html>`))
