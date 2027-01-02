const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
process.chdir(path.resolve(__dirname,'..'))
const game='outputs/paper-craft/'
for(const page of ['index.html','advanced.html','demo.html','boss-demo.html','../visual-practice.html','../cube-demo.html','../perspective-demo.html','../viewpoint.html']){
 const html=fs.readFileSync(game+page,'utf8')
 const refs=[...html.matchAll(/<(?:script|link) [^>]*?(?:src|href)="([^"]+)"/g)].map(m=>m[1])
 for(const file of refs)assert(fs.existsSync(path.resolve(path.dirname(game+page),file)),page+' missing '+file)
 // The favicon and iOS Home Screen icon share a PNG but have distinct roles.
 const roles=[...html.matchAll(/<(script|link)\b([^>]*?)\b(?:src|href)="([^"]+)"/g)]
   .map(([,tag,attrs,url])=>[tag,attrs.match(/rel="([^"]+)"/)?.[1],url].join('|'))
 assert.equal(new Set(roles).size,roles.length)
 if(page==='index.html'){
   const manifest=JSON.parse(fs.readFileSync(game+'manifest.json','utf8'))
   assert.equal(manifest.display,'standalone')
   assert(html.includes('name="apple-mobile-web-app-title" content="'+manifest.short_name+'"'))
   assert(html.includes('name="apple-mobile-web-app-capable" content="yes"'))
   assert(manifest.icons.some(icon=>roles.includes('link|apple-touch-icon|'+icon.src)))
 }
}
console.log('Local page dependencies OK')
for(const file of ['tests/currency-manager','tests/shop-engine','tests/chest-speech','tests/sea-camera','tests/sea-routes','tests/fishing','tests/voyage-directions','tests/direction-encounter','tests/math-engine','tests/question-engine','tests/question-settings','tests/top-view','tests/box-count','tests/shadow','tests/fold-symmetry','tests/question-reveal-order','tests/clock','tests/analogy','tests/water-level','tests/box-water-reveal','tests/balance','tests/equivalence','tests/complex-equivalence','tests/equality-reveal','tests/overlay-equality-frames','tests/save-manager',...['visual-questions','listening','fold-random','cube','island-flow','free-sail','boss','fire','sound','guardians'].map(s=>'work/test-'+s)]){
 const out=execFileSync(process.execPath,[file+'.cjs'],{encoding:'utf8',windowsHide:true})
 console.log(file,out.trim().split('\n').at(-1))
}
