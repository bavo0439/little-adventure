// Build a static ZIP without publishing it. Keep sw.js at the game root.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.join(__dirname,'outputs','paper-craft')
const work=path.join(__dirname,'work')
fs.mkdirSync(work,{recursive:true})
const temp=path.join(__dirname,'temp')
fs.mkdirSync(temp,{recursive:true})
const out=fs.mkdtempSync(path.join(temp,'offline-build-'))
// Keep standalone scripts for secondary pages, document.write and dynamic imports.
const files=fs.readdirSync(root,{recursive:true}).filter(file=>{
 const stat=fs.lstatSync(path.join(root,file))
 if(stat.isDirectory())return false
 if(!stat.isFile()||!/\.(?:m?js|css|html|png|svg|json|webmanifest|webp|avif|jpe?g|gif|ico|woff2?|ttf|mp3|wav|ogg|m4a|mp4|webm|wasm)$/i.test(file))
   throw Error('Review unsupported game file before deployment: '+file)
 return true
})
const inlined=new Set()
for(const file of files){
 const from=path.join(root,file),to=path.join(out,file)
 fs.mkdirSync(path.dirname(to),{recursive:true})
 if(file!=='index.html'&&file!==path.join('naval','index.html')){fs.copyFileSync(from,to);continue}
 const html=fs.readFileSync(from,'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
   const script=path.resolve(path.dirname(from),src)
   if(!script.startsWith(root+path.sep)||!script.endsWith('.js'))throw Error('Invalid script '+src)
   inlined.add(path.relative(root,script).replaceAll('\\','/'))
   const code=fs.readFileSync(script,'utf8')
   if(/<\/script/i.test(code))throw Error('Cannot inline '+src)
   return '<script>\n'+code+'\n</script>'
 })
 if(html.includes('<script src='))throw Error('Unbundled game script')
 fs.writeFileSync(to,html)
}
// Persist deployment assets separately from temporary builds and local originals.
const assets=path.join(work,'deploy-assets')
fs.mkdirSync(assets,{recursive:true})
const pending=[]
for(const [name,w,h] of [
 ['captain.png',768,768],['little-captain.png',512,768],
 ['captain-down.png',1180,480],['captain-sword.png',768,768]
]){
 const staged=path.join(out,'art',name)
 const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(staged)).digest('hex')
 const saved=path.join(assets,`${name.slice(0,-4)}-${w}x${h}-${hash}.png`)
 if(fs.existsSync(saved)) fs.copyFileSync(saved,staged)
 else pending.push({name,w,h,staged,saved})
}
if(pending.length) execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
function Resize-CaptainImage($name, $width, $height) {
  $file = (Resolve-Path -LiteralPath $name).Path
  $source = [Drawing.Bitmap]::FromFile($file)
  $target = [Drawing.Bitmap]::new($width, $height, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try {
    $graphics = [Drawing.Graphics]::FromImage($target)
    try {
      $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
      $graphics.DrawImage($source, 0, 0, $width, $height)
    } finally {
      $graphics.Dispose()
      $source.Dispose()
    }
    $target.Save($file, [Drawing.Imaging.ImageFormat]::Png)
  } finally { $target.Dispose() }
}
${pending.map(({name,w,h})=>`Resize-CaptainImage ${name} ${w} ${h}`).join('\n')}
`],{cwd:path.join(out,'art'),windowsHide:true})
for(const {staged,saved} of pending) fs.copyFileSync(staged,saved)
const zip=out+'.zip'
// Keep shared scripts if another page still loads them by URL.
const all=files.map(f=>f.replaceAll('\\','/'))
const required=new Set(['sw.js'])
for(const file of all.filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync(path.join(out,file),'utf8')
 for(const [,ref] of html.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi))
   required.add(decodeURIComponent(new URL(ref,'https://game.invalid/'+file).pathname.slice(1)))
}
const entries=all.filter(f=>!inlined.has(f)||required.has(f))
// Pass the list on stdin to avoid the Windows command length limit.
execFileSync('tar',['-acf',zip,'-C',out,'--null','-T','-'],{input:entries.join('\0')+'\0',windowsHide:true})
const packed=new Set(execFileSync('tar',['-tf',zip],{encoding:'utf8',windowsHide:true}).trimEnd().split(/\r?\n/))
const missing=[]
for(const file of entries){
 if(!packed.has(file))missing.push(file)
 if(!/\.(html|css)$/i.test(file))continue
 const source=fs.readFileSync(path.join(root,file),'utf8')
 const pattern=/\.css$/i.test(file)?/url\(\s*["']?([^"')\s]+)/gi:/<(?:script|link|img|audio|video|source|iframe|image)\b[^>]*?\s(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi
 for(const [,ref] of source.matchAll(pattern)){
   if(/^(?:#|\/\/|[a-z]+:)/i.test(ref))continue
   const target=decodeURIComponent(new URL(ref,'https://game.invalid/'+file).pathname.slice(1))
   if(inlined.has(target)&&!required.has(target)&&
      (file==='index.html'||file==='naval/index.html')&&source.includes('<script src="'+ref+'"></script>'))continue
   if(!packed.has(target.endsWith('/')||!target?target+'index.html':target))missing.push(file+' -> '+ref)
 }
}
if(missing.length)throw Error('Missing deployment files (check case):\n'+missing.join('\n'))
fs.renameSync(zip,path.join(work,'little-adventure-offline.zip'))
console.log('Verified ZIP entries:',packed.size)
console.log(out)
