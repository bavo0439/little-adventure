// Shared cannon repair dialog for Royal Navy Clash end-of-battle and Pirate Map HUD.
const CannonRepair=(()=>{
  const sideLabels=['ซ้าย','กลาง','ขวา']
  let isOpen=false
  const markup=`<h2 id="repairTitle">ซ่อมปืนใหญ่</h2>
  <div id="repairReward" class="repairReward" hidden></div>
  <div id="repairList" class="repairList"></div>
  <div class="repairSummary">
    <span>ค่าซ่อมรวม <svg class="coinMark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffcf4d" stroke="#7c4714" stroke-width="2.4"/><circle cx="12" cy="12" r="6" fill="none" stroke="#b96d1a" stroke-width="1.8"/></svg><strong id="repairCost">0</strong> เหรียญ</span>
    <span>เหรียญที่มี <strong id="repairCoins">0</strong></span>
  </div>
  <p id="repairNote" class="repairNote" role="status"></p>
  <div class="repairActions">
    <button id="confirmRepairBtn" type="button" class="confirmRepair">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff7d6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.4-.6-.6-2.4z"/></svg>
      <span>ยืนยันซ่อม</span>
    </button>
    <button id="skipRepairBtn" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff7d6" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      <span>ไม่ซ่อม</span>
    </button>
  </div>`
  function escapeText(value){
    return String(value||'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))
  }
  function playSound(fn){
    let sound=null
    try{if(typeof window!=='undefined'&&window.frameElement?.navalSound)sound=window.frameElement.navalSound}catch{}
    if(!sound&&typeof GameSound!=='undefined')sound=GameSound
    if(!sound)return
    try{fn(sound)}catch{}
  }
  function ensureDialog(){
    let dialog=document.getElementById('repairDialog')
    if(dialog?.showModal)return dialog
    if(!document.body?.append)return null
    dialog=document.createElement('dialog')
    dialog.id='repairDialog'
    dialog.setAttribute('aria-labelledby','repairTitle')
    dialog.innerHTML=markup
    document.body.append(dialog)
    return dialog.showModal?dialog:null
  }
  function open({info,title='ซ่อมปืนใหญ่',rewardText='',showBread=false,maxHp=[100,100,100],onRepair,onClose}={}){
    if(!info)return false
    const dialog=ensureDialog()
    if(!dialog?.showModal)return false
    if(isOpen)return true
    isOpen=true
    const titleEl=document.getElementById('repairTitle')
    const rewardEl=document.getElementById('repairReward')
    const listEl=document.getElementById('repairList')
    const costEl=document.getElementById('repairCost')
    const coinsEl=document.getElementById('repairCoins')
    const noteEl=document.getElementById('repairNote')
    const confirmBtn=document.getElementById('confirmRepairBtn')
    const skipBtn=document.getElementById('skipRepairBtn')
    if(titleEl)titleEl.textContent=title
    if(rewardEl){
      if(rewardText){
        rewardEl.hidden=false
        if(showBread&&typeof CurrencyIcons!=='undefined'&&CurrencyIcons.breadIconSvg){
          rewardEl.innerHTML=CurrencyIcons.breadIconSvg('อาหาร')+'<span>'+escapeText(rewardText)+'</span>'
        }else{
          rewardEl.textContent=rewardText
        }
      }else{
        rewardEl.hidden=true
        rewardEl.textContent=''
      }
    }
    if(listEl){
      listEl.replaceChildren()
      info.cannons.forEach((value,i)=>{
        const max=maxHp[i]??100
        const status=value===0?'broken':value<max?'damaged':'ok'
        const card=document.createElement('div')
        card.className='repairItem'
        card.dataset.status=status
        const name=document.createElement('div')
        name.className='sideName';name.textContent=sideLabels[i]
        const hpText=document.createElement('div')
        hpText.className='sideHp';hpText.textContent=value+'/'+max
        const badge=document.createElement('div')
        badge.className='sideStatus';badge.textContent=status==='broken'?'พัง':status==='damaged'?'เสียหาย':'ปกติ'
        card.append(name,hpText,badge)
        listEl.append(card)
      })
    }
    if(costEl)costEl.textContent=String(info.cost)
    if(coinsEl)coinsEl.textContent=String(info.coins)
    const none=info.cost<=0
    const short=!none&&info.coins<info.cost
    if(confirmBtn)confirmBtn.disabled=none||short
    if(noteEl)noteEl.textContent=none?'ปืนทุกกระบอกปกติ ไม่ต้องซ่อม':short?'เหรียญไม่พอสำหรับซ่อม':''
    const skipLabel=skipBtn?.querySelector?.('span')
    if(skipLabel)skipLabel.textContent=none?'กลับแผนที่':'ไม่ซ่อม'
    let closed=false
    const exit=()=>{
      if(closed)return
      closed=true
      isOpen=false
      try{if(dialog.open)dialog.close()}catch{}
      onClose?.()
    }
    if(skipBtn)skipBtn.onclick=exit
    dialog.oncancel=e=>{e.preventDefault();exit()}
    let busy=false
    if(confirmBtn)confirmBtn.onclick=()=>{
      if(busy||confirmBtn.disabled||closed)return
      busy=true
      confirmBtn.disabled=true
      let res
      try{res=onRepair?.()}
      catch{res={ok:false,reason:'storage-failed',coins:info.coins}}
      if(res?.ok){playSound(s=>s.cannonRepair?.());exit();return}
      if(res?.reason==='already'){exit();return}
      playSound(s=>s.answer?.(false,true))
      if(coinsEl&&Number.isFinite(res?.coins))coinsEl.textContent=String(res.coins)
      if(noteEl)noteEl.textContent=res?.reason==='insufficient'?'เหรียญไม่พอสำหรับซ่อม':
        'บันทึกไม่สำเร็จ คืนเหรียญแล้ว กด “ไม่ซ่อม” เพื่อกลับแผนที่'
      busy=false
    }
    dialog.showModal()
    return true
  }
  function reset(){isOpen=false}
  return {open,reset}
})()
