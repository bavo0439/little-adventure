const GodMode=(()=>{
 const {coinIconSvg,compassIconSvg,fishIconSvg,breadIconSvg}=CurrencyIcons;
 function buildGodMode(screen){
   screen.classList.add('godMode');
   const topBar=document.createElement('div');
   topBar.className='godModeTop';
   menuBack(()=>screen.close(),topBar);
   const title=document.createElement('h2');
   title.className='godModeTitle';
   title.textContent='God Mode';
   topBar.append(title);

   const panel=document.createElement('div');
   panel.className='godModePanel';
   const note=document.createElement('p');
   note.className='godModeNote';
   note.textContent='กด Save เพื่อบันทึกยอดและเครื่องแต่งกายในเซฟเกมหลัก';

   const status=document.createElement('div');
   status.className='godModeStatus';
   status.setAttribute('role','status');
   status.setAttribute('aria-live','polite');

   const list=document.createElement('div');
   list.className='godModeList';

   const saveBtn=document.createElement('button');
   saveBtn.type='button';
   saveBtn.className='godModeSaveBtn';
   saveBtn.textContent='Save';

   const loaded=SaveManager.readMainBalances();
   const draft=loaded.ok
     ?{...loaded.balances}
     :{coins:0,compasses:0,fish:0,food:0};
   let editable=loaded.ok;
   const original={...draft};
   const equipped=PirateShopEngine.getEquipped(loaded.data||{});
   const gear=document.createElement('details');
   gear.className='godModeGear';
   const summary=document.createElement('summary');
   summary.textContent='Simple Menu · เลือกเครื่องแต่งกาย';
   const hint=document.createElement('p');
   hint.className='godModeNote';
   hint.textContent='ปลดล็อกและสวมของที่เลือกฟรีเมื่อกด Save';
   const grid=document.createElement('div');
   grid.className='godGearGrid';
   const fitting=document.createElement('div');
   fitting.className='godGearFitting';
   const mirror=document.createElement('div');
   mirror.className='psMirrorWrap';
   mirror.innerHTML=PirateMirror.svg(equipped,{reflection:true});
   fitting.append(mirror,grid);
   gear.append(summary,hint,fitting);
   gear.ontoggle=()=>{
     if(gear.open)gear.scrollIntoView({block:'center'});
   };
   const choices={};
   for(const slot of PirateShopConfig.slots){
     const label=document.createElement('label');
     label.textContent=PirateShopUI.slotLabels[slot];
     const select=document.createElement('select');
     select.name=slot;
     for(const item of PirateShopEngine.listItems(slot)){
       select.add(new Option(item.label,item.id));
     }
     select.value=equipped[slot];
     select.onchange=()=>{
       const preview=Object.fromEntries(PirateShopConfig.slots.map(key=>[key,choices[key].value]));
       PirateMirror.update(mirror,preview,{reflection:true});
       setStatus('dirty','ยังไม่ได้บันทึก');
     };
     choices[slot]=select;
     label.append(select);
     grid.append(label);
   }
   const rowDefs=[
     {key:'coins',label:'เหรียญทอง',art:coinIconSvg('เหรียญทอง')},
     {key:'compasses',label:'เข็มทิศ',art:compassIconSvg('เข็มทิศ')},
     {key:'fish',label:'ปลา',art:fishIconSvg('ปลา')},
     {key:'food',label:'อาหาร',art:breadIconSvg('อาหาร')}
   ];
   const valueEls={};
   const stepBtns=[];

   function setStatus(kind,msg){
     status.dataset.kind=kind;
     status.textContent=msg;
   }
   function syncRow(def){
     const val=String(draft[def.key]);
     const el=valueEls[def.key];
     el.textContent=val;
     el.setAttribute('aria-label',`${def.label} ${val}`);
   }
   function setEditable(flag){
     editable=flag;
     for(const b of stepBtns)b.disabled=!flag;
     for(const select of Object.values(choices))select.disabled=!flag;
     saveBtn.disabled=!flag;
   }

   for(const def of rowDefs){
     const row=document.createElement('div');
     row.className='godModeRow';
     row.dataset.currency=def.key;

     const minusBtn=ShopUI.stepButton('minus',`ลด ${def.label} 1`,()=>{
       if(!editable)return;
       draft[def.key]=Math.max(0,CurrencyManager.adjust(def.key,draft[def.key],-1));
       syncRow(def);
       setStatus('dirty','ยังไม่ได้บันทึก');
     });
     minusBtn.classList.add('godModeStepBtn');

     const icon=document.createElement('div');
     icon.className='godModeIcon';
     icon.innerHTML=def.art;

     const plusBtn=ShopUI.stepButton('plus',`เพิ่ม ${def.label} 1`,()=>{
       if(!editable)return;
       draft[def.key]=CurrencyManager.adjust(def.key,draft[def.key],1);
       syncRow(def);
       setStatus('dirty','ยังไม่ได้บันทึก');
     });
     plusBtn.classList.add('godModeStepBtn');

     const amount=document.createElement('span');
     amount.className='godModeAmount';
     amount.dataset.amount=def.key;
     valueEls[def.key]=amount;
     syncRow(def);

     stepBtns.push(minusBtn,plusBtn);
     row.append(minusBtn,icon,plusBtn,amount);
     list.append(row);
   }

   saveBtn.onclick=()=>{
     if(!editable)return;
     const changes={};
     for(const [slot,select] of Object.entries(choices)){
       if(select.value!==equipped[slot])changes[slot]=select.value;
     }
     const balances=Object.fromEntries(Object.entries(draft).filter(([key,value])=>value!==original[key]));
     const result=SaveManager.patchMainBalances(balances,changes);
     if(!result.ok){
       setStatus('error',result.message);
       if(result.reason==='missing'||result.reason==='corrupt')setEditable(false);
       return;
     }
     Object.assign(draft,result.balances);
     Object.assign(original,result.balances);
     Object.assign(equipped,changes);
     for(const def of rowDefs)syncRow(def);
     setStatus('ok','บันทึกลงเซฟเกมหลักแล้ว');
   };

   if(!loaded.ok){
     setEditable(false);
     setStatus('error',loaded.message);
   }else{
     setStatus('idle','โหลดยอดจากเซฟเกมหลักแล้ว');
   }

   panel.append(note,list,gear,saveBtn,status);
   screen.append(topBar,panel);
   return {start(){},cleanup(){}};
 }

 return {build:buildGodMode}
})();
