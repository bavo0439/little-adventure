const Offline=(()=>{
 let status='กำลังเตรียมเกมออฟไลน์',busy=false,ready=false,updated=false;
 const supported=typeof window!=='undefined'&&window.isSecureContext&&
   /^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&'caches' in window;
 function render(){
   const panel=document.querySelector('.offlinePanel');
   if(!panel)return;
   panel.querySelector('.offlineStatus').textContent=status;
   const voices=window.speechSynthesis?.getVoices()||[];
   panel.querySelector('.offlineVoice').textContent=voices.some(v=>/^th/i.test(v.lang)&&v.localService)
     ?'พบเสียงไทยในเครื่อง':'หากไม่มีเสียง ให้ดาวน์โหลดเสียงไทยในเครื่อง';
   const action=panel.querySelector('button');
   action.disabled=busy;
   labelAction(action,'🔄 '+(updated?'เปิดเวอร์ชันใหม่':ready?'อัปเดตเกม':'ลองอีกครั้ง'))
 }
 function panel(){
   if(!supported)return;
   const row=block(gate,'offlinePanel','');
   const info=block(row,'','');
   block(info,'offlineStatus','').setAttribute('role','status');
   block(info,'offlineVoice','');
   button(row,'',()=>updated?location.reload():prepare(ready));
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
 async function prepare(update=false){
   if(busy)return;
   busy=true;
   status=update?'กำลังอัปเดตเกม':'กำลังเตรียมเกมออฟไลน์';
   render();
   try{
     const sw=navigator.serviceWorker;
     let reg=await sw.getRegistration('./');
     if(!reg||reg.scope!==new URL('./',location.href).href||!reg.active){
       await sw.register('./sw.js');
       reg=await sw.ready
     }
     const result=await request(reg.active,update?'update':'prepare');
     ready=result.ready;
     if(result.error)throw Error('Incomplete download');
     updated=update;
     status=updated?'อัปเดตสำเร็จ': 'พร้อมเล่นออฟไลน์';
     navigator.storage?.persist?.().catch(()=>{})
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
