// Poll in real time. Chrome virtual time can expire before PNG decoding finishes.
const {spawn}=require('node:child_process')
const path=require('node:path')
module.exports=async function chromeTitle(folder,file,done,flags=[]){
 const chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
   ['--headless','--disable-background-networking','--no-first-run','--remote-debugging-pipe',
    '--user-data-dir='+path.join(folder,'profile'),...flags,'about:blank'],
   {windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
 const pending=new Map()
 let id=0,buffer=''
 function call(method,params={},sessionId){
   return new Promise((resolve,reject)=>{
     const key=++id
     const timer=setTimeout(()=>reject(Error(method+' timed out')),10000)
     pending.set(key,msg=>{clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result)})
     chrome.stdio[3].write(JSON.stringify({id:key,method,params,sessionId})+'\0')
   })
 }
 chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
   const parts=(buffer+chunk).split('\0')
   buffer=parts.pop()
   for(const part of parts){
     const msg=JSON.parse(part)
     pending.get(msg.id)?.(msg)
     pending.delete(msg.id)
   }
 })
 try{
   const {targetId}=await call('Target.createTarget',{url:'about:blank'})
   const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true})
   await call('Page.navigate',{url:require('node:url').pathToFileURL(file).href},sessionId)
   let title
   for(let i=0;i<100;i++){
     await new Promise(resolve=>setTimeout(resolve,100))
     const {result}=await call('Runtime.evaluate',{expression:'document.title'},sessionId)
     title=result.value
     if(done.test(title))break
   }
   return title
 }finally{chrome.kill()}
}
