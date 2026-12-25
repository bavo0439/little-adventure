const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const read=p=>fs.readFileSync('outputs/paper-craft/'+p,'utf8');
for(const style of ['png','svg']){
const ctx=vm.createContext({assert,style});
const html=read('index.html'),art=read('art.js');
assert(html.indexOf('./art/guardians.js')<html.indexOf('./art.js'));
vm.runInContext(read('art/guardians.js')+';'+read('art/guardian-portrait.js').replace(/const guardianStyle='[^']+'/, 'const guardianStyle=style')+';'+art.slice(art.indexOf('function guardian(')),ctx);
vm.runInContext(`
let photo;
function menuBack(previous){assert.equal(previous,menu)}
const document={createElement:()=>({style:{},setAttribute(){},append(){}})};
const gate={childNodes:[],classList:{add(){},toggle(){}},append(p){photo=p}};
for(let i=0;i<4;i++)for(const halt of [true,false]){
 guardian(i,false,halt);
 if(style==='png'){
  assert.equal(photo.style.backgroundImage,halt?'url("art/guardians-stop.png")':'url("art/guardians.png")');
  assert.equal(photo.style.backgroundPosition,['0% 0%','100% 0%','0% 100%','100% 100%'][i]);
  continue
 }
 assert(photo.innerHTML.includes('guardBlink'));
 assert.equal(photo.innerHTML.includes('guardStop'),halt);
 assert(!photo.innerHTML.includes('undefined'))
}
`,ctx);
console.log(style,'8 guardian poses passed')

}
