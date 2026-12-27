const CannonStatus=(()=>{
  const testing=new URLSearchParams(location.search).get('advanced')==='1'
  const key='little-adventure:broken-cannons:v1'+(testing?':advanced':'')
  const sides=['left','center','right']
  function read(){
    const saved=JSON.parse(localStorage.getItem(key)||'[]')
    if(!Array.isArray(saved))throw Error('Invalid cannon status')
    return sides.filter(side=>saved.includes(side))
  }
  function record(broken){
    const saved=read()
    const next=sides.filter(side=>saved.includes(side)||broken.includes(side))
    if(next.length!==saved.length)localStorage.setItem(key,JSON.stringify(next))
    return next
  }
  function refresh(){
    const badge=document.getElementById('brokenCannonCount')
    if(!badge)return
    try{badge.textContent=String(read().length)}
    catch{badge.textContent='?'}
  }
  return {read,record,refresh}
})()
