// Independent of voyage saves. A disabled level never changes learned progress.
const QuestionSettings=(()=>{
 const key='little-adventure.question-settings.v1'
 const levels=[1,2,3]
 const mix={easy:60,normal:60,hard:60}
 const mixStep=10
 const snap=value=>Math.round(value/mixStep)*mixStep
 function weights(mode){
   const main=mix[mode],rest=100-main
   if(mode==='easy')return [main,rest,0]
   if(mode==='hard')return [0,rest,main]
   if(mode==='normal')return [rest/2,main,rest/2]
   return null
 }
 function setMix(mode,value){
   if(!Object.hasOwn(mix,mode)||!Number.isInteger(value)||value<0||value>100)return false
   mix[mode]=snap(value)
   return save()
 }
 function mixedLevel(id,mode){
   const w=weights(mode)
   if(!w)return null
   // Roll the global mix first, then substitute only within the selected skill.
   let roll=GameRandom.next()*100
   for(const n of levels)if((roll-=w[n-1])<0)return nearest(id,n)
   return null
 }
 // Shipped capabilities are independent of saved preferences. New skills opt in.
 const shipped={
   [Skill.listeningSeries]:{seriesSupport:true},
   [Skill.boxCount]:{reversibleSupport:true,reversible:true},
   [Skill.backView]:{reversibleSupport:true,reversible:true},
   [Skill.perspective]:{reversibleSupport:true,reversible:true},
   [Skill.cube]:{reversibleSupport:true},
   [Skill.paperFold]:{reversibleSupport:true},
   [Skill.mirror]:{reversibleSupport:true},
   [Skill.water]:{reversibleSupport:true},
   [Skill.equivalence]:{reversibleSupport:true,negationSupport:true,reversible:true,negation:false},
   [Skill.overlay]:{reversibleSupport:true,reversible:true},
   [Skill.waterLevel]:{reversibleSupport:true,negationSupport:false,reversible:true,negation:false},
   [Skill.shadow]:{negationSupport:true,negation:true}
 }
 const global=Object.freeze(Object.fromEntries(activeSkillIds.map(id=>[id,Object.freeze({
   reversibleSupport:shipped[id]?.reversibleSupport??false,
   seriesSupport:shipped[id]?.seriesSupport??false,
   negationSupport:shipped[id]?.negationSupport??false
 })])))
 function supports(id,feature){return global[id]?.[feature+'Support']===true}
 function flag(id,feature,value){
   if(!supports(id,feature))return false
   return typeof value==='boolean'?value:shipped[id]?.[feature]??false
 }
 const options=new Map()
 let lastSaved, persisted=true
 function apply(stored){
   for(const mode of Object.keys(mix)){
     const n=stored?.mix?.[mode]
     mix[mode]=Number.isInteger(n)&&n>=0&&n<=100?snap(n):60
   }
   for(const id of activeSkillIds){
     const entry=stored?.[id]
     const allowed=levels.filter(level=>Array.isArray(entry?.levels)&&entry.levels.includes(level))
     // Older saves used "reverse". An explicitly empty levels array disables the skill.
     // Old saves wrote false placeholders before either switch existed.
     const legacy=id===Skill.equivalence&&entry&&!stored.equivalenceFlags
     const reversible=legacy?undefined:entry?.reversible??entry?.reverse
     // Preserve references held by an open settings panel.
     const config=options.get(id)||{}
     const disabled=Array.isArray(entry?.levels)&&entry.levels.length===0
     config.master=entry?.master!==false
     config.levels=allowed.length||disabled?allowed:levels.slice()
     config.reversible=flag(id,'reversible',reversible)
     config.negation=flag(id,'negation',legacy?undefined:entry?.negation)
     options.set(id,config)
   }
 }
 function refresh(){
   try{
     const raw=localStorage.getItem(key)
     if(raw===lastSaved)return
     apply(JSON.parse(raw))
     lastSaved=raw
     persisted=true
   }catch{return}
   if(typeof window!=='undefined')window.dispatchEvent(new Event('question-settings-changed'))
 }
 apply(null)
 refresh()
 if(typeof window!=='undefined'){
   window.addEventListener('storage',event=>{
     if(event.key===key||event.key===null)refresh()
   })
   window.addEventListener('pageshow',refresh)
   window.addEventListener('focus',refresh)
 }
 function save(){
   try{
     const raw=JSON.stringify({...Object.fromEntries(options),mix,equivalenceFlags:1})
     localStorage.setItem(key,raw)
     lastSaved=raw
     persisted=true
     return true
   }
   catch{persisted=false;return false}
 }
 function toggle(id,level){
   const config=options.get(id)
   if(!levels.includes(level))return false
   if(config.levels.includes(level)){
     config.levels=config.levels.filter(n=>n!==level)
   }else config.levels.push(level)
   save()
   return true
 }
 function setReverse(id,value){
   if(supports(id,'reversible')){options.get(id).reversible=!!value;save()}
 }
 function setNegation(id,value){
   if(supports(id,'negation')){options.get(id).negation=!!value;save()}
 }
 function setAllMasters(value){
   for(const config of options.values())config.master=value
   return save()
 }
 function toggleMaster(id){
   const config=options.get(id)
   config.master=!config.master
   return save()
 }
 // Only the synchronous Advanced category preview bypasses the saved master.
 let previewId=null
 function previewCategory(id,draw){
   const previous=previewId
   previewId=id
   try{return draw(id)}finally{previewId=previous}
 }
 function enabled(id){
   const config=options.get(id)
   return !!(config?.levels.length&&(config.master||id===previewId))
 }
 function enabledSkills(){return activeSkillIds.filter(enabled)}
 function nearest(id,requested){
   if(!enabled(id))return null
   const allowed=options.get(id).levels
   if(allowed.includes(requested))return requested
   const distance=Math.min(...allowed.map(n=>Math.abs(n-requested)))
   const matches=allowed.filter(n=>Math.abs(n-requested)===distance)
   return matches.length===1?matches[0]:pick(matches)
 }
 function randomDifficulty(id){
   if(!enabled(id))return null
   return ['easy','normal','hard'][pick(options.get(id).levels)-1]
 }
 // console.table(QuestionSettings.report()) shows this browser's effective values.
 function report(){
   return activeSkillIds.map(id=>{
     const {master,levels,reversible,negation}=options.get(id)
     return {category:skills[id],...global[id],master,reversible,negation,levels:levels.slice().sort().join(',')}
   })
 }
 return {global,report,weights,setMix,mixStep,mixedLevel,get:id=>options.get(id),get persisted(){return persisted},supports,enabled,enabledSkills,previewCategory,setAllMasters,toggleMaster,toggle,setReverse,setNegation,nearest,randomDifficulty,save,refresh}
})()
