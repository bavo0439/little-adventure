const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync('outputs/paper-craft/ui/config.js','utf8')+fs.readFileSync('outputs/paper-craft/ui/fps-monitor.js','utf8')
const data=new Map()
function scene(popover,parent){
  let raf=0,observer,modal=null,naval=false
  const listeners={},queue=new Map()
  const events={
    addEventListener(k,fn){listeners[k]=fn},
    removeEventListener(k){delete listeners[k]}
  }
  function element(){
    const node={style:{},children:[],setAttribute(){},
      append(...nodes){for(const n of nodes){n.remove();n.parentNode=this;n.isConnected=true;this.children.push(n)}},
      remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this)
        this.parentNode=null;this.isConnected=false;this.open=false}}
    if(popover)Object.assign(node,{matches(){return this.open},showPopover(){this.open=true},hidePopover(){this.open=false}})
    return node
  }
  const document={...events,body:element(),documentElement:element(),createElement:element,
    querySelector(s){return s.includes('iframe')?naval:s.includes('dialog')?modal:null},
    querySelectorAll(){return modal?[modal]:[]}}
  events.parent=parent||events
  const env={document,window:events,innerHeight:768,innerWidth:1024,
    localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
    MutationObserver:class{constructor(fn){observer=fn}observe(){}disconnect(){}},
    requestAnimationFrame(fn){queue.set(++raf,fn);return raf},cancelAnimationFrame(id){queue.delete(id)}}
  const monitor=vm.runInNewContext(source+';FpsMonitor',env)
  function tick(t){assert.equal(queue.size,1);const fn=[...queue.values()][0];queue.clear();fn(t)}
  function change(){observer([{type:'attributes'}])}
  return {monitor,document,queue,tick,listeners,change,element,
    dialog(next,iframe=false){modal=next;naval=iframe;change()}}
}
for(const popover of [true,false]){
  data.clear()
  const a=scene(popover)
  assert.equal(a.monitor.enabled,false)
  assert.equal(a.queue.size,0)
  const advanced=fs.readFileSync('outputs/paper-craft/ui/advanced.js','utf8')
  const home=advanced.slice(advanced.indexOf('function home(){'),advanced.indexOf('function masterButton('))
  const buttons=[]
  vm.runInNewContext(home+';home()',{
    GAME_VERSION:'test',size:10,FpsMonitor:a.monitor,clearTimeout,memoryTimer:null,box(){},gate:{classList:{add(){}}},block(){},
    miniGames(){},categories(){},chestMenu(){},menuBack(){},close(){},
    button(parent,label,onclick){
      const b={textContent:label,onclick,setAttribute(k,v){this[k]=v}}
      buttons.push(b)
      return b
    }
  })
  const toggle=buttons.find(b=>b.textContent.startsWith('FPS Monitor'))
  assert.equal(toggle['aria-pressed'],'false')
  toggle.onclick()
  assert.equal(toggle['aria-pressed'],'true')
  const panel=a.document.body.children[0]
  const [now,stats]=panel.children
  for(let i=0;i<=30;i++)a.tick(i*500/30)
  assert.equal(now.textContent,'60 FPS')
  for(let i=1;i<=10;i++)a.tick(500+i*50)
  assert.equal(stats.textContent,'AVG 40  MIN 20')
  assert.equal(now.style.color,'#ffab62')
  const modal=a.element()
  a.dialog(modal)
  assert.equal(panel.parentNode,popover?a.document.body:modal)
  a.dialog(modal,true)
  a.tick(1050)
  assert.equal(panel.parentNode,popover?a.document.body:modal)
  const child=scene(popover,{FpsMonitor:a.monitor})
  assert.equal(child.monitor,a.monitor)
  assert.equal(child.queue.size,0)
  assert.equal(child.monitor.enabled,true)
  panel.remove()
  a.tick(1100)
  assert.equal(panel.parentNode,popover?a.document.body:modal)
  a.dialog(null)
  a.document.hidden=true;a.listeners.visibilitychange()
  assert.equal(a.queue.size,0)
  a.document.hidden=false;a.listeners.visibilitychange()
  a.tick(50000)
  for(let i=1;i<=15;i++)a.tick(50000+i*500/15)
  assert.equal(stats.textContent,'AVG 30  MIN 30')
  toggle.onclick()
  assert.equal(toggle['aria-pressed'],'false')
  assert.equal(a.queue.size,0)
  assert.equal(panel.isConnected,false)
  assert.equal(scene(popover).monitor.enabled,false)
}
console.log('FPS monitor passed: defaults, interval, average/minimum, modal, iframe, pause, restore, disable')
