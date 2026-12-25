const fs=require('node:fs')
module.exports=()=>{
 const root='outputs/paper-craft/'
 const read=f=>fs.readFileSync(root+f,'utf8')
 return Array.from(read('index.html').matchAll(/<script src="\.\/(core\/random\.js|questions\/[^"]+)">/g),match=>read(match[1])).join('\n')
}
