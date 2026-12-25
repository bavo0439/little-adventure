// Build a static ZIP without publishing it. Keep sw.js at the game root.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.join(__dirname,'outputs','paper-craft')
const work=path.join(__dirname,'work')
fs.mkdirSync(work,{recursive:true})
const temp=path.join(__dirname,'temp')
fs.mkdirSync(temp,{recursive:true})
const out=fs.mkdtempSync(path.join(temp,'offline-build-'))
const files=fs.readdirSync(root,{recursive:true}).filter(f=>f==='sw.js'||/\.(css|html|png|json)$/.test(f))
for(const file of files){
 const from=path.join(root,file),to=path.join(out,file)
 fs.mkdirSync(path.dirname(to),{recursive:true})
 if(file!=='index.html'){fs.copyFileSync(from,to);continue}
 const html=fs.readFileSync(from,'utf8').replace(/<script src="\.\/([^"]+)"><\/script>/g,(_,src)=>{
   const code=fs.readFileSync(path.join(root,src),'utf8')
   if(/<\/script/i.test(code))throw Error('Cannot inline '+src)
   return '<script>\n'+code+'\n</script>'
 })
 if(html.includes('<script src='))throw Error('Unbundled game script')
 fs.writeFileSync(to,html)
}
const zip=path.join(work,'little-adventure-offline.zip')
execFileSync('tar',['-acf',zip,'-C',out,...files.map(f=>f.replaceAll('\\','/'))],{windowsHide:true})
console.log(out)
