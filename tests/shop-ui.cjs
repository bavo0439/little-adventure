// Run only in a fresh browser profile. Fixtures deliberately exercise localStorage.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const chrome=process.env.CHROME_BIN||[
 'C:/Program Files/Google/Chrome/Application/chrome.exe',
 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 '/usr/bin/google-chrome','/usr/bin/chromium'
].find(p=>fs.existsSync(p))
assert(chrome,'Set CHROME_BIN to a Chrome/Chromium executable')
const cases=['low-food','direction','trading','advanced','god-mode','hud-reload','performance','pirate','pirate-advanced']
const selected=process.argv.slice(2).filter(arg=>arg!=='--inline')
const root=path.resolve(__dirname,'..')
const game=path.join(root,'outputs/paper-craft')
let html=fs.readFileSync(path.join(game,'index.html'),'utf8')
 .replace('<title>', '<base href="../../outputs/paper-craft/"><title>')
assert(html.includes('<base '))
// Exercise the same classic-script loading order as the offline ZIP, without publishing or replacing it.
if(process.argv.includes('--inline')){
 html=html.replace(/<script src="\.\/([^"]+)"><\/script>/g,(_,src)=>{
   const js=fs.readFileSync(path.join(game,src),'utf8')
   assert(!/<\/script/i.test(js),src)
   return '<script>\n'+js+'\n</script>'
 })
 assert(!html.includes('<script src='))
}
fs.mkdirSync(path.join(root,'temp'),{recursive:true})
const dir=fs.mkdtempSync(path.join(root,'temp/shop-ui-'))
for(const name of selected.length?selected:cases){
 assert(cases.includes(name),'Unknown case '+name)
 const script=fs.readFileSync(path.join(__dirname,'shops',name+'.js'),'utf8')
 const page=path.join(dir,name+'.html')
 fs.writeFileSync(page,html.replace('</html>',()=>'<script>\n'+script+'\n</script></html>'))
 const url=pathToFileURL(page)
 if(['advanced','god-mode','hud-reload','performance','pirate-advanced'].includes(name))url.search='advanced=1'
 const sizes=['advanced','hud-reload'].includes(name)?['1280,720']:['1280,720','500,892']
 for(const size of sizes){
   const output=execFileSync(chrome,['--headless=new','--disable-gpu','--no-first-run',
     '--window-size='+size,'--user-data-dir='+path.join(dir,name+'-'+size),
     ...(name==='performance'?[]:['--virtual-time-budget=25000']),'--dump-dom',url.href],
   {encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']})
   const result=output.match(/id="testResult">([^<]*)</)?.[1]||'Missing testResult in '+page
   console.log(name,size,result)
   assert.match(result,/^PASS:/)
   assert(!result.includes('ERRS:'))
 }
}
