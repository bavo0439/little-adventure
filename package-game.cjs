// Build a static ZIP without publishing it. Keep sw.js at the game root.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.join(__dirname,'outputs','paper-craft')
const work=path.join(__dirname,'work')
fs.mkdirSync(work,{recursive:true})
const temp=path.join(__dirname,'temp')
fs.mkdirSync(temp,{recursive:true})
const out=fs.mkdtempSync(path.join(temp,'offline-build-'))
const files=fs.readdirSync(root,{recursive:true}).filter(f=>f==='sw.js'||/\.(css|html|png|svg|json)$/.test(f))
for(const file of files){
 const from=path.join(root,file),to=path.join(out,file)
 fs.mkdirSync(path.dirname(to),{recursive:true})
 if(file!=='index.html'&&file!==path.join('naval','index.html')){fs.copyFileSync(from,to);continue}
 const html=fs.readFileSync(from,'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
   const script=path.resolve(path.dirname(from),src)
   if(!script.startsWith(root+path.sep)||!script.endsWith('.js'))throw Error('Invalid script '+src)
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
const zip=path.join(work,'little-adventure-offline.zip')
execFileSync('tar',['-acf',zip,'-C',out,...files.map(f=>f.replaceAll('\\','/'))],{windowsHide:true})
console.log(out)
