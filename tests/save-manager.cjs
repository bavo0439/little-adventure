const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('outputs/paper-craft/core/save-manager.js','utf8')
const sample={islands:Array.from({length:5},()=>({s:1,unit:1})),mapVersion:4,order:[1,3,0,2],life:3,difficulty:'hard',coins:7,stars:41}
function run({demo=false,preview=false,raw=JSON.stringify(sample),full=false}={}){
 const warnings=[]
 const storage=new Map([[demo?'pirate-paper-demo-v1':'pirate-paper-v3',raw]])
 const result=vm.runInNewContext(code+';SaveManager',{
  BossScene:{preview},FreeSail:{active:demo},console:{error:msg=>warnings.push(msg)},
  levels:{normal:{},hard:{}},document:{getElementById(){},createElement(){return {setAttribute(){}}},body:{append(){}}},
  localStorage:{getItem:key=>storage.get(key),setItem(key,data){if(full)throw Error('quota');storage.set(key,data)}}
 })
 return {result,storage,warnings}
}
for(const demo of [true,false]){
 const {result,storage}=run({demo})
 const loaded=result.load()
 assert.equal(loaded.saveVersion,5)
 assert.equal(loaded.stars,41)
 assert(result.write({...loaded,coins:14}))
 assert.equal(storage.size,1)
 assert.equal(JSON.parse([...storage.values()][0]).coins,14)
}
for(const raw of ['{',JSON.stringify({}),JSON.stringify({...sample,saveVersion:6})]){
 const {result,storage,warnings}=run({raw})
 assert.equal(result.load(),undefined)
 assert(!result.write(sample))
 assert.equal([...storage.values()][0],raw)
 assert.equal(warnings.length,1)
}
for(const count of [3,4]){
 const save={...sample,difficulty:'easy',order:Array.from({length:count},(_,i)=>i),islands:sample.islands.slice(0,count+1)}
 const {result}=run({raw:JSON.stringify(save)})
 assert.equal(result.load().order.length,count)
}
const preview=run({preview:true})
assert.equal(preview.result.load(),undefined)
assert(!preview.result.write(sample))
const full=run({full:true})
assert(!full.result.write(sample))
assert.equal(full.warnings.length,1)
console.log('Save migration, separate storage keys, corrupt data, quota and preview isolation OK')
