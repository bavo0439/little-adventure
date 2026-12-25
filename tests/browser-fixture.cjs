const fs=require('node:fs')
module.exports=()=>{
 const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')
 return read('index.html').replace('<script src="./main.js"></script>',()=>'<script>\n'+read('main.js')+'\n</script>')
}
