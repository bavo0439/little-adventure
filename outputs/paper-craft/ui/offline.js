const Offline=(()=>{
 let status='กำลังเตรียมเกมออฟไลน์',busy=false,ready=false,updated=false;
 let report,pending;
 const supported=typeof window!=='undefined'&&window.isSecureContext&&
   /^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&'caches' in window;
 function render(){
   if(report?.started){
     report.message.textContent=status;
     report.retry.disabled=busy;
     report.note.textContent=busy?'ปิดหน้าต่างได้ เกมจะดาวน์โหลดต่อ':report.success?'กดปิดเพื่อเปิดเกมเวอร์ชันใหม่':pending?'ลองอีกครั้งเพื่อโหลดเฉพาะไฟล์ที่ไม่สำเร็จ':'ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง'
   }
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
   button(row,'🔄 ล้างแคชและโหลดใหม่',showDownload);
   render()
 }
 function showPending(){
   report.failed.replaceChildren();
   block(report.failed,'','โหลดไม่สำเร็จ '+pending.failed.length+' ไฟล์');
   for(const file of pending.failed)block(report.failed,'',file);
   report.failed.hidden=false;
   report.restart.hidden=false;
   report.bar.hidden=true;
   labelAction(report.retry,'🔄 ลองอีกครั้ง')
 }
 function showDownload(){
   if(busy||report)return;
   const dialog=document.createElement('dialog');
   dialog.className='offlineDownload';
   dialog.setAttribute('aria-labelledby','offlineTitle');
   block(dialog,'','ดาวน์โหลดเกมออฟไลน์').id='offlineTitle';
   const message=block(dialog,'','ดาวน์โหลดไฟล์ทั้งหมดใหม่และล้างแคชเดิมเมื่อโหลดครบ');
   message.setAttribute('role','status');
   const bar=document.createElement('progress');
   bar.setAttribute('aria-label','ความคืบหน้าการดาวน์โหลด');
   bar.hidden=true;
   dialog.append(bar);
   const failed=block(dialog,'offlineFailures','');
   failed.hidden=true;
   const note=block(dialog,'','เซฟและการตั้งค่าจะยังอยู่');
   const actions=block(dialog,'offlineActions','');
   button(actions,'ปิด',()=>dialog.close());
   const restart=button(actions,'โหลดใหม่ทั้งหมด',()=>start(),'offlineRestart');
   restart.hidden=true;
   const retry=button(actions,'ดาวน์โหลด',()=>start(pending?.retry));
   function start(token){
     if(busy)return;
     report.started=true;
     report.success=false;
     restart.hidden=true;
     failed.hidden=true;
     bar.hidden=false;
     bar.removeAttribute('value');
     labelAction(retry,'🔄 ลองอีกครั้ง');
     prepare(true,true,token)
   }
   report={message,bar,note,retry,failed,restart};
   if(pending){
     message.textContent='ดาวน์โหลดครั้งก่อนยังไม่ครบ';
     note.textContent='โหลดต่อเฉพาะไฟล์ที่ขาดได้เลย';
     showPending()
   }
   dialog.onclose=()=>{
     const reload=report.success;
     report=null;
     dialog.remove();
     if(reload)location.reload()
   };
   document.body.append(dialog);
   dialog.showModal()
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
 async function prepare(update=false,reload=false,retry){
   if(busy)return;
   busy=true;
   status=retry?'กำลังโหลดเฉพาะไฟล์ที่ไม่สำเร็จ':reload?'กำลังโหลดเกมใหม่ทั้งหมด':update?'กำลังอัปเดตเกม':'กำลังเตรียมเกมออฟไลน์';
   render();
   try{
     const sw=navigator.serviceWorker;
     let reg=await sw.getRegistration('./');
     if(!reg||reg.scope!==new URL('./',location.href).href||!reg.active){
       await sw.register('./sw.js');
       reg=await sw.ready
     }else if(reload&&!retry)await refreshWorker(reg);
     const result=await request(reg.active,reload?{action:'refresh',retry}:update?'update':'prepare');
     ready=result.ready;
     pending=result.retry&&result.failed?.length?result:null;
     if(result.error)throw Error('Incomplete download');
     updated=update;
     status=updated?'อัปเดตสำเร็จ': 'พร้อมเล่นออฟไลน์';
     navigator.storage?.persist?.().catch(()=>{})
     if(reload&&report){
       report.success=true;
       report.bar.value=report.bar.max;
       status='ดาวน์โหลดสำเร็จ'+(result.total?' ครบ '+result.total+' ไฟล์':'')
     }else if(reload&&gate.open&&gate.querySelector('.offlinePanel'))location.reload()
   }catch{
     if(reload&&report){
       report.bar.hidden=true;
       if(pending)showPending()
     }
     status=ready?'อัปเดตไม่สำเร็จ ยังเล่นเวอร์ชันเดิมได้':'ยังไม่พร้อมออฟไลน์ กรุณาตรวจสอบอินเทอร์เน็ต';
   }finally{
     busy=false;render()
   }
 }
 if(supported){
   navigator.serviceWorker.addEventListener('message',event=>{
     const progress=event.data?.offlineProgress;
     if(!busy||!progress)return;
     if(report?.started){
       report.bar.max=progress.total;
       report.bar.value=progress.done
     }
     status='ดาวน์โหลดเกม '+progress.done+' / '+progress.total;
     render()
   });
   window.speechSynthesis?.addEventListener?.('voiceschanged',render);
   window.addEventListener('load',()=>prepare(),{once:true})
 }
 return {panel}
})();
