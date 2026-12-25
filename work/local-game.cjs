const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = fs.realpathSync(path.resolve(__dirname,'../outputs/paper-craft'))
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg'}
http.createServer((req,res)=>{
  if(req.headers.host !== '127.0.0.1:8080' || !['GET','HEAD'].includes(req.method)) return res.writeHead(403).end()
  try {
    const name = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1) || 'index.html'
    if(!/^[a-zA-Z0-9_./-]+$/.test(name) || name.includes('..')) throw Error()
    const file = fs.realpathSync(path.join(root,name))
    const type = types[path.extname(file)]
    if(!file.startsWith(root+path.sep) || !type || !fs.statSync(file).isFile()) throw Error()
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  } catch { res.writeHead(404).end() }
}).listen(8080,'127.0.0.1')
