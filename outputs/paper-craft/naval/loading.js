(() => {
  const screen=document.getElementById('loading')
  const status=screen.querySelector('[role=status]')
  const progress=screen.querySelector('progress')
  const retry=screen.querySelector('button')
  const assets=new Set(['../art/broken-cannon.svg'])
  for(const node of document.querySelectorAll('svg image[href]')){
    assets.add(node.getAttribute('href'))
  }
  for(const {side} of mounts){
    for(const state of ['normal','broken'])assets.add('cannon-'+side+'-'+state+'.png')
  }
  progress.max=assets.size
  // Keep decoded sprites available for the first shot and damage transitions.
  const images=new Map()
  function load(src){
    return new Promise((resolve,reject)=>{
      const image=new Image()
      const timer=setTimeout(fail,NavalConfig.loadTimeoutMs)
      function finish(){
        clearTimeout(timer)
        image.onload=image.onerror=null
      }
      function fail(){
        finish()
        reject(new Error('Cannot load '+src))
      }
      image.onerror=fail
      image.onload=async()=>{
        try{
          if(image.decode)await image.decode()
          if(!image.onload)return // Timed out while decoding.
          finish()
          images.set(src,image)
          progress.value=images.size
          status.textContent='กำลังเตรียมเรือรบ… '+Math.floor(100*images.size/assets.size)+'%'
          resolve()
        }catch{fail()}
      }
      image.src=src
    })
  }
  async function prepare(){
    retry.hidden=true
    status.textContent='กำลังเตรียมเรือรบ…'
    const pending=[...assets].filter(src=>!images.has(src))
    await Promise.all(pending.map(src=>load(src).catch(error=>console.warn(error))))
    if(images.size!==assets.size){
      status.textContent='โหลดภาพไม่ครบ กรุณาลองอีกครั้ง'
      retry.hidden=false
      return
    }
    retry.onclick=null
    status.hidden=progress.hidden=true
    const start=document.getElementById('startClash')
    const stage=document.getElementById('clashStage')
    stage.setAttribute('inert','')
    resizeClash()
    draw()
    screen.classList.add('preview')
    start.hidden=false
    start.onclick=()=>{
      start.onclick=null
      stage.removeAttribute('inert')
      screen.remove()
      startClash(images)
      window.dispatchEvent(new Event('naval-ready'))
    }
  }
  retry.onclick=prepare
  prepare()
})()
