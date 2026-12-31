const Offline=(()=>{
 let status='กำลังเตรียมเกมออฟไลน์',busy=false,ready=false,updated=false;
 const supported=typeof window!=='undefined'&&window.isSecureContext&&
   /^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&'caches' in window;
 function render(){
   const panel=document.querySelector('.offlinePanel');
   if(!panel)return;
   panel.querySelector('.offlineStatus').textContent=status;
   for(const control of panel.querySelectorAll('button'))control.disabled=busy;
   const action=panel.querySelector('.offlineUpdate');
   if(!action)return;
   const voices=window.speechSynthesis?.getVoices()||[];
   panel.querySelector('.offlineVoice').textContent=voices.some(v=>/^th/i.test(v.lang)&&v.localService)
     ?'พบเสียงไทยในเครื่อง':'หากไม่มีเสียง ให้ดาวน์โหลดเสียงไทยในเครื่อง';
   labelAction(action,'🔄 '+(updated?'เปิดเวอร์ชันใหม่':ready?'อัปเดตเกม':'ลองอีกครั้ง'))
 }
 function panel({reloadOnly=false}={}){
   if(!supported)return;
   const row=block(gate,'offlinePanel','');
   const info=block(row,'','');
   block(info,'offlineStatus','').setAttribute('role','status');
   if(!reloadOnly){
     block(info,'offlineVoice','');
     button(row,'',()=>updated?location.reload():prepare(ready),'offlineUpdate')
   }
   button(row,'🔄 ล้างแคชและโหลดใหม่',()=>{
     if(window.confirm('ดาวน์โหลดไฟล์เกมออฟไลน์ทั้งหมดผ่านอินเทอร์เน็ต เมื่อครบแล้วจะล้างแคชเดิมและเปิดเกมใหม่อัตโนมัติ เซฟและการตั้งค่าจะยังอยู่ ต้องการดำเนินการต่อไหม?'))
       prepare(true,true)
   });
   render()
 }
 function request(worker,command){
   return new Promise((resolve,reject)=>{
     const channel=new MessageChannel();
     const timer=setTimeout(()=>{channel.port1.close();reject(Error('Download timeout'))},UiConfig.offlineTimeoutMs);
     channel.port1.onmessage=e=>{
       clearTimeout(timer);channel.port1.close();resolve(e.data)
     };
     worker.postMessage(command,[channel.port2])
   })
 }
 async function refreshWorker(reg){
   await reg.update();
   const worker=reg.installing||reg.waiting||reg.active;
   if(worker.state==='activated')return;
   await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>finish(false),UiConfig.offlineTimeoutMs);
     function finish(ok){
       clearTimeout(timer);
       worker.removeEventListener('statechange',check);
       if(ok)resolve();else reject(Error('Worker update failed'))
     }
     function check(){
       if(worker.state==='activated'||worker.state==='redundant')finish(worker.state==='activated')
     }
     worker.addEventListener('statechange',check);
     check()
   })
 }
 async function prepare(update=false,reload=false){
   if(busy)return;
   busy=true;
   status=reload?'กำลังโหลดเกมใหม่ทั้งหมด':update?'กำลังอัปเดตเกม':'กำลังเตรียมเกมออฟไลน์';
   render();
   try{
     const sw=navigator.serviceWorker;
     let reg=await sw.getRegistration('./');
     if(!reg||reg.scope!==new URL('./',location.href).href||!reg.active){
       await sw.register('./sw.js');
       reg=await sw.ready
     }else if(reload)await refreshWorker(reg);
     // update โหลดทุกไฟล์ด้วย no-store แล้วลบชุดเก่าเมื่อชุดใหม่ครบ
     const result=await request(reg.active,update?'update':'prepare');
     ready=result.ready;
     if(result.error)throw Error('Incomplete download');
     updated=update;
     status=updated?'อัปเดตสำเร็จ': 'พร้อมเล่นออฟไลน์';
     navigator.storage?.persist?.().catch(()=>{})
     // หากเริ่มเล่นไปแล้ว ให้ผู้เล่นเปิดเวอร์ชันใหม่เองจากเมนู
     if(reload&&gate.open&&gate.querySelector('.offlinePanel'))location.reload()
   }catch{
     status=ready?'อัปเดตไม่สำเร็จ ยังเล่นเวอร์ชันเดิมได้':'ยังไม่พร้อมออฟไลน์ กรุณาตรวจสอบอินเทอร์เน็ต';
   }finally{
     busy=false;render()
   }
 }
 if(supported){
   navigator.serviceWorker.addEventListener('message',event=>{
     const progress=event.data?.offlineProgress;
     if(!busy||!progress)return;
     status='ดาวน์โหลดเกม '+progress.done+' / '+progress.total;
     render()
   });
   window.speechSynthesis?.addEventListener?.('voiceschanged',render);
   window.addEventListener('load',()=>prepare(),{once:true})
 }
 return {panel}
})();
