const CannonStatus=(()=>{
  const testing=new URLSearchParams(location.search).get('advanced')==='1'
  const key='little-adventure:broken-cannons:v1'+(testing?':advanced':'')
  const hpKey='little-adventure:cannon-hp:v1'+(testing?':advanced':'')
  const sides=['left','center','right']
  const defaultMax=navalCannons.map(c=>c.hp)
  function clampHp(value,max){
    return Number.isFinite(value)?Math.max(0,Math.min(max,Math.floor(value))):max
  }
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
  function readHp(max=defaultMax){
    const broken=read()
    const raw=localStorage.getItem(hpKey)
    let saved=null
    if(raw){
      const parsed=JSON.parse(raw)
      if(!Array.isArray(parsed)||parsed.length!==sides.length)throw Error('Invalid cannon HP')
      saved=parsed
    }
    return sides.map((side,i)=>{
      if(broken.includes(side))return 0
      return saved?clampHp(saved[i],max[i]):max[i]
    })
  }
  function recordHp(hpList,max=defaultMax){
    const next=sides.map((_,i)=>clampHp(hpList?.[i],max[i]))
    const broken=sides.filter((_,i)=>next[i]===0)
    localStorage.setItem(hpKey,JSON.stringify(next))
    localStorage.setItem(key,JSON.stringify(broken))
    return next
  }
  function repairCost(hpList,max=defaultMax){
    let missing=0
    for(let i=0;i<sides.length;i++)missing+=max[i]-clampHp(hpList?.[i],max[i])
    return Math.ceil(missing/NavalConfig.repairHpPerCoin)
  }
  function repairAll(max=defaultMax){
    const full=sides.map((_,i)=>max[i])
    const prevHp=localStorage.getItem(hpKey)
    const prevBroken=localStorage.getItem(key)
    try{
      localStorage.setItem(hpKey,JSON.stringify(full))
      localStorage.setItem(key,JSON.stringify([]))
    }catch(e){
      try{
        if(prevHp===null)localStorage.removeItem(hpKey)
        else localStorage.setItem(hpKey,prevHp)
        if(prevBroken===null)localStorage.removeItem(key)
        else localStorage.setItem(key,prevBroken)
      }catch{}
      throw e
    }
    refresh()
    return full
  }
  function chargeAndRepair(cost,max=defaultMax,onRepaired){
    if(cost<=0)return {ok:false,reason:'none',coins:CurrencyManager.get('coin'),cost:0}
    const coins=CurrencyManager.get('coin')
    if(coins<cost)return {ok:false,reason:'insufficient',coins,cost}
    const spent=CurrencyManager.spend?CurrencyManager.spend('coin',cost):false
    if(!spent)return {ok:false,reason:'save-failed',coins:CurrencyManager.get('coin'),cost}
    let full
    try{
      full=repairAll(max)
    }catch{
      try{
        CurrencyManager.add('coin',cost)
        if(typeof SaveManager!=='undefined'&&SaveManager.write)SaveManager.write(state)
        else if(typeof save==='function')save()
        CurrencyManager.refreshHUD()
      }catch{}
      return {ok:false,reason:'storage-failed',coins:CurrencyManager.get('coin'),cost}
    }
    try{onRepaired?.(full)}catch{}
    return {ok:true,cost,coins:CurrencyManager.get('coin'),cannons:full.slice()}
  }
  function refresh(){
    const badge=document.getElementById('brokenCannonCount')
    if(!badge)return
    try{badge.textContent=String(read().length)}
    catch{badge.textContent='?'}
  }
  return {read,record,readHp,recordHp,repairCost,repairAll,chargeAndRepair,refresh}
})()
