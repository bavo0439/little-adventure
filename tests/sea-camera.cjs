const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const views=[],holes=[],hidden={}
const state={x:900,y:700,seen:[],islands:[{},{}]}
let moves=0,scans=0
const ctx={
 state,ship:{},zoom:false,land:null,cam:null,innerWidth:960,innerHeight:540,
 sea:{classList:{add(){},remove(){}},style:{
   setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}
 },setAttribute(name,value){assert.equal(name,'viewBox');views.push(value)}},
 at(){moves++},updateScope(){scans++},SeaFog:{align(cam){assert.equal(cam,ctx.cam)},reveal:(x,y)=>holes.push([x,y])},
 $:id=>({
   toggleAttribute(name,on){assert.equal(name,'hidden');hidden[id]=on}
 })
}
for(const file of ['core/config.js','navigation/config.js','navigation/camera.js','animation.js']){
 vm.runInNewContext(fs.readFileSync('outputs/paper-craft/'+file,'utf8'),ctx)
}
for(const x of [900,964,965,1000,900]){
 state.x=x
 ctx.position()
}
assert.equal(moves,5)
assert.equal(scans,5)
assert.deepEqual(holes,[[900,700],[965,700]])
assert.equal(state.seen.length,2)
assert.equal(views.length,1)
ctx.zoom=true
ctx.camera()
ctx.camera(920,720)
assert.equal(views.length,2)
assert.match(ctx.sea.style.transform,/^translate3d\(-[\d.]+px,-[\d.]+px,0\)$/)
ctx.camera(1100,700)
assert.equal(ctx.cam.cx,1100)
ctx.camera(1100,700)
assert.equal(views.length,2)
ctx.camera(1500,900)
assert.equal(views.length,3)
assert.equal(ctx.sea.style.transform,'translate3d(0px,0px,0)')
ctx.innerHeight=960
ctx.innerWidth=540
ctx.camera()
assert.equal(views.length,4)
assert.equal(ctx.cam.width/ctx.cam.height,540/960)
ctx.land={i:0,x:500,y:400,unit:1}
ctx.camera()
assert.equal(ctx.cam.cy,454)
assert.equal(ctx.sea.style.transform,undefined)
assert.deepEqual(hidden,{hurt:true,compass:true})
ctx.land=null
ctx.zoom=false
ctx.camera()
assert.deepEqual(hidden,{hurt:false,compass:false})
assert.equal(ctx.cam.cx,1225)
assert.equal(ctx.cam.cy,735)
assert.equal(views.length,6)
console.log('Sea camera, exploration spacing, zoom, pan, rotation and boarding OK')
