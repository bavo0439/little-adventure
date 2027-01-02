const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const [version,mode]=process.argv.slice(2)
if(!['0.6','0.61','0.62','0.7','0.71','0.72','0.8','0.81','0.9','0.91','0.10','1.1','1.12','1.13','0.14','1.15','1.16','1.17','1.18','1.19','1.20','1.21','1.22','1.23','1.24','1.25','1.26','1.27','1.28','1.29','1.30','2.0','2.1','2.2'].includes(version)||!['--save','--check','--restore'].includes(mode))
 throw Error('Usage: node release.cjs 0.6|0.61|0.62|0.7|0.71|0.72|0.8|0.81|0.9|0.91|0.10|1.1|1.12|1.13|0.14|1.15|1.16|1.17|1.18|1.19|1.20|1.21|1.22|1.23|1.24|1.25|1.26|1.27|1.28|1.29|1.30|2.0|2.1|2.2 --save|--check|--restore')
const root=__dirname,release=path.join(root,'releases','v'+version)
const manifest=path.join(release,'manifest.json')
const game='outputs/paper-craft'
const allowed=/^(outputs\/(paper-craft\/[\w./-]+|little-quiz\/(AGENTS.md|index.html)|[\w-]+\.html)|tests\/shops\/[\w-]+\.js|tests\/[\w-]+\.cjs|work\/test-[\w-]+\.cjs|AGENTS\.md|GAME_MASTER\.md|CHANGELOG\.md|docs\/[\w-]+\.md|MODULES\.md|package-game\.cjs|release\.cjs)$/
function list(dir){
 return fs.readdirSync(path.join(root,dir),{recursive:true,withFileTypes:true})
 .filter(e=>e.isFile()).map(e=>path.relative(root,path.join(e.parentPath,e.name)).replaceAll('\\','/'))
}
function copy(from,to,name){
 const dest=path.join(to,name)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.copyFileSync(path.join(from,name),dest)
}
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
if(mode==='--save'){
 if(!fs.readFileSync(path.join(root,game,'core/config.js'),'utf8').includes("GAME_VERSION='"+version+"'"))throw Error('Wrong version')
 const files=[...list('outputs'),...list('tests'),...list('docs'),'GAME_MASTER.md','CHANGELOG.md',...fs.readdirSync(path.join(root,'work')).map(f=>'work/'+f),'AGENTS.md','MODULES.md','package-game.cjs','release.cjs'].filter(f=>allowed.test(f)).sort()
 fs.mkdirSync(release)
 const entries=files.map(name=>{
   copy(root,release,name)
   return {path:name,sha256:hash(path.join(root,name))}
 })
 fs.writeFileSync(manifest,JSON.stringify(entries,null,2))
}
const entries=JSON.parse(fs.readFileSync(manifest,'utf8'))
const files=new Set(entries.map(e=>e.path))
function verify(folder,keepTool=false){
 if(files.size!==entries.length||!['index.html','sw.js','boss-demo.html','core/config.js'].every(f=>files.has(game+'/'+f)))throw Error('Incomplete release')
 for(const e of entries){
   if(keepTool&&e.path==='release.cjs')continue
   if(!allowed.test(e.path)||e.path.split('/').includes('..')||hash(path.join(folder,e.path))!==e.sha256)
     throw Error('Invalid release entry: '+e.path)
 }
}
verify(release)
console.log('Verified v'+version,files.size,'files with SHA-256')
if(mode==='--restore'){
 const backup=path.join(root,'backups','before-v'+version+'-'+Date.now())
 const previous=list(game)
 for(const f of new Set([...previous,...files])){
   if(fs.existsSync(path.join(root,f)))copy(root,backup,f)
 }
 console.log('Backup:',backup)
 // Older release tools cannot select newer snapshots after rollback.
 for(const f of files)if(f!=='release.cjs')copy(release,root,f)
 verify(root,true)
 // Remove only game files absent from this release, after confirming backup.
 for(const f of previous)if(!files.has(f)){
   const src=path.join(root,f)
   if(hash(src)!==hash(path.join(backup,f)))throw Error('Backup mismatch: '+f)
   fs.unlinkSync(src)
 }
 console.log('Restored v'+version)
}
