// A separate page session uses real game modules without reading or writing a voyage.
const Advanced=(()=>{
 const params=typeof location==='undefined'?null:new URLSearchParams(location.search);
 const active=params?.get('advanced')==='1'&&!FreeSail.active;
 const size=QuestionConfig.previewCount;
 // Carry only known menu names across isolated demo sessions.
 const from=params?.get('from')||'start';
 const demo=params?.get('returnDemo')==='1';
 const requested=params?.get('difficulty');
 const fishingLevel=Object.hasOwn(levels,requested)?requested:'normal';
 function origin(page,free){
   const level=active||BossScene.preview?fishingLevel:state?.difficulty??'normal'
   return '&from='+encodeURIComponent(page)+(free?'&returnDemo=1':'')+'&difficulty='+encodeURIComponent(level)
 }
 function open(page){
   hush();location.href='index.html?advanced=1'+origin(page,FreeSail.active)
 }
 function shortcut(page){
   button(gate,'⚙ Advanced · ทดสอบเกม',()=>open(page))
 }
 function close(){
   location.replace('index.html?menu='+encodeURIComponent(from)+(demo?'&demo=1':''))
 }
 function restore(){
   const page=params.get('menu');
   if(!page)return;
   history.replaceState(null,'',location.pathname+(FreeSail.active?'?demo=1':''));
   if(!state)return;
   if((page==='map'||page==='levels')&&$('briefing').open)$('briefing').close();
   if(page==='levels')chooseLevel(true)
 }
 function fromBoss(){
   location.replace('index.html?advanced=1&miniGames=1'+origin(from,demo))
 }
 function miniGames(){
   box('Mini Games',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   button(list,'⚔ Boss Fight Demo',()=>{location.href='index.html?demo=1&boss=1'+origin(from,demo)});
   button(list,'🎣 Fishing',()=>{
     gate.close()
     state=fresh(fishingLevel);crewInit()
     FishingGame.open()
   });
   button(list,'⚓ Royal Navy Clash',()=>{
     location.href='naval/index.html?advanced=1&miniGames=1'+origin(from,demo)
   });
   const raid=button(list,'ปล้นเรือสินค้า',()=>{
     location.href='minigames/merchant-raid.html?advanced=1&miniGames=1'+origin(from,demo)
   });
   raid.insertAdjacentHTML('afterbegin','<svg class="actionIcon" viewBox="0 0 56 62" aria-hidden="true"><use href="#raidSkull"/></svg>');
   button(list,'ไล่จับ',()=>{
     location.href='minigames/merchant-chase.html?advanced=1&miniGames=1'+origin(from,demo)
   });
   button(list,'🔑 เขาวงกตสมบัติมังกร',()=>{
     location.href=(typeof PirateShopEngine==='undefined'?url=>url:PirateShopEngine.sceneUrl)('minigames/dragon-maze.html?advanced=1&miniGames=1'+origin(from,demo))
   });
   const dive=button(list,'ดำน้ำล่าสมบัติ',()=>{
     location.href=(typeof PirateShopEngine==='undefined'?url=>url:PirateShopEngine.sceneUrl)('minigames/treasure-dive.html?advanced=1&miniGames=1'+origin(from,demo))
   });
   const mask=$('diveBtn')?.querySelector('svg')?.cloneNode(true);
   if(mask){
     mask.classList.add('actionIcon');
     mask.style.cssText='background:#07567e;border-radius:50%';
     dive.prepend(mask)
   }
   menuBack(home)
 }
 const rewards=AdvancedRewards;
 // Keep the Advanced wallet, unclaimed items, and test pirate wardrobe in one isolated write.
 const rewardKey='little-adventure.advanced.rewards.v1';
 function readRewardWallet(){
   const previous=localStorage.getItem(rewardKey);
   const wallet=previous===null?{gold:UiConfig.advancedStartingGold,items:{}}:JSON.parse(previous);
   const valid=n=>Number.isSafeInteger(n)&&n>=0;
   if(!valid(wallet.gold)||!wallet.items||wallet.items.constructor!==Object||
      !Object.values(wallet.items).every(valid))throw Error();
   return {previous,wallet};
 }
 function pirateStore(){
   let previous=null,wallet=null;
   function read(){
     try{
       const loaded=readRewardWallet();
       previous=loaded.previous;
       wallet=loaded.wallet;
       return {
         ok:true,
         data:{coins:wallet.gold,wardrobe:wallet.wardrobe}
       };
     }catch{
       return {ok:false,reason:'read-failed'};
     }
   }
   function write(next){
     try{
       if(localStorage.getItem(rewardKey)!==previous)return false;
       const nextWallet={...wallet,gold:next.coins,items:{...wallet.items},wardrobe:next.wardrobe};
       const raw=JSON.stringify(nextWallet);
       localStorage.setItem(rewardKey,raw);
       previous=raw;
       wallet=nextWallet;
       return true;
     }catch{
       return false;
     }
   }
   return {read,write,label:'ทองทดสอบ'};
 }
 function rewardExchange(chest=false,selected=null,message=''){
   box(chest?'หีบสมบัติ':'แลกรางวัล',[]);
   gate.classList.add('book');
   const back=selected?()=>rewardExchange(chest):chest?()=>rewardExchange():home;
   menuBack(back);
   let wallet,previous;
   try{
     ({previous,wallet}=readRewardWallet());
   }catch{
     block(gate,'total','อ่านข้อมูลรางวัลไม่ได้ กรุณาลองใหม่');
     return
   }
   const {gold,items}=wallet;
   const count=rewards.reduce((sum,[id])=>sum+(items[id]||0),0);
   const panel=block(gate,'rewardPanel','');
   const bar=block(panel,'rewardBar','');
   const balance=block(bar,'rewardGold','');
   balance.innerHTML=CurrencyIcons.coinIconSvg();
   balance.append('ทองทดสอบ '+gold.toLocaleString('en-US'));
   if(chest||selected)block(bar,'','ในหีบ '+count+' ชิ้น');
   else button(bar,'🎁 หีบสมบัติ · '+count,()=>rewardExchange(true));
   const status=block(panel,'rewardStatus',message);
   status.setAttribute('role','status');
   function picture(parent,id){
     const img=document.createElement('img');
     const version=id==='robot-kit-box'?'?v=ee0230e2':'';
     img.src='art/redeem/'+id+'.png'+version;
     img.alt='';
     parent.append(img)
   }
   if(!selected){
     if(chest&&!count){
       block(panel,'total','ยังไม่มีของในหีบ');
       return
     }
     const grid=block(panel,'levelList rewardGrid','');
     for(const item of rewards){
       const [id,name,price]=item;
       if(chest&&!items[id])continue;
       const tile=button(grid,'',()=>rewardExchange(chest,item));
       picture(tile,id);
       block(tile,'',name);
       const value=block(tile,'rewardGold','');
       if(!chest)value.innerHTML=CurrencyIcons.coinIconSvg();
       value.append(chest?items[id]+' ชิ้น':price.toLocaleString('en-US'))
     }
     return
   }
   const [id,name,price]=selected;
   const available=items[id]||0;
   const limit=chest?available:Math.floor(gold/price);
   const detail=block(panel,'total rewardDetail','');
   picture(detail,id);
   block(detail,'',name);
   block(detail,'',chest?'ในหีบ '+available+' ชิ้น':price+' ทอง / ชิ้น');
   let qty=1;
   const row=block(detail,'rewardQty','');
   const minus=ShopUI.stepButton('minus','ลดจำนวน',()=>update(qty-1));
   const plus=ShopUI.stepButton('plus','เพิ่มจำนวน',()=>update(qty+1));
   const amount=document.createElement('output');
   row.append(minus,amount,plus);
   const summary=block(detail,'','');
   summary.setAttribute('aria-live','polite');
   const confirm=button(panel,'',()=>{
     if(qty<1||qty>limit)return;
     const next={...wallet,gold:chest?gold:gold-price*qty,items:{...items,[id]:available+(chest?-qty:qty)}};
     try{
       if(localStorage.getItem(rewardKey)!==previous){
         rewardExchange(chest,null,'ยอดเปลี่ยนแล้ว กรุณาเลือกใหม่');
         return
       }
       localStorage.setItem(rewardKey,JSON.stringify(next))
     }catch{
       status.textContent='บันทึกไม่ได้ ยังไม่ได้เปลี่ยนยอด';
       return
     }
     rewardExchange(chest,null,(chest?'รับแล้ว · ':'เพิ่มเข้าหีบแล้ว · ')+name+' × '+qty)
   });
   function update(n){
     qty=Math.max(1,Math.min(limit,n));
     amount.value=qty+' ชิ้น';
     minus.disabled=qty<=1;
     plus.disabled=qty>=limit;
     confirm.disabled=qty>limit;
     confirm.textContent=chest?'ได้รับรางวัลแล้ว '+qty+' ชิ้น':'ยืนยันแลก '+qty+' ชิ้น';
     const cost=price*qty;
     summary.textContent=chest?'จะเหลือในหีบ '+(available-qty)+' ชิ้น':
       cost>gold?'ขาดอีก '+(cost-gold)+' ทอง':'ใช้ '+cost+' ทอง · เหลือ '+(gold-cost)+' ทอง'
   }
   update(1)
 }
 function home(){
   clearTimeout(memoryTimer);
   box('Advanced · ทดสอบเกม v'+GAME_VERSION,[]);
   gate.classList.add('book');
   block(gate,'total','โหมดทดสอบแยกจากเซฟเกมหลัก');
   const list=block(gate,'levelList','');
   button(list,'Mini Games',miniGames);
   button(list,'Shops',()=>CurrencyTrading.open(home));
   button(list,'🎁 แลกรางวัล',()=>rewardExchange());
   button(list,'สุ่มคละทุกหมวด · '+size+' ข้อ',()=>gallery(null));
   button(list,'เลือกหมวดโจทย์ · '+size+' ข้อ',categories);
   button(list,'⚙ Settings · ตั้งค่าโจทย์',()=>overview());
   const fps=button(list,'',()=>{FpsMonitor.toggle();refreshFps()});
   function refreshFps(){
     fps.textContent='FPS Monitor · '+(FpsMonitor.enabled?'เปิด':'ปิด');
     fps.setAttribute('aria-pressed',String(FpsMonitor.enabled))
   }
   refreshFps();
   button(list,'ทดสอบเปิดหีบสมบัติ',chestMenu);
   Offline.panel({reloadOnly:true});
   menuBack(close)
 }
 function masterButton(parent,id,status,refresh){
   const b=button(parent,'',()=>{
     const saved=QuestionSettings.toggleMaster(id);
     status.textContent=saved?'':'บันทึกไม่ได้ ใช้ได้เฉพาะหน้านี้';
     sync();
     refresh?.()
   });
   b.classList.add('categoryMaster');
   b.setAttribute('aria-label','เปิดใช้หมวด '+skills[id]);
   function sync(){
     const {master}=QuestionSettings.get(id);
     b.textContent=master?'เปิด':'ปิด';
     b.setAttribute('aria-pressed',String(master));
     b.classList.toggle('inactive',!QuestionSettings.enabled(id))
   }
   sync();
   return sync
 }
 function categories(){
   QuestionSettings.refresh();
   box('เลือกหมวดโจทย์',[]);
   gate.classList.add('book');
   menuBack(home);
   const list=block(gate,'tiles','');
   const status=block(gate,'settingsNotice','');
   const switches=activeSkillIds.map(id=>{
     const tile=block(list,'categoryTile','');
     button(tile,skills[id],()=>gallery(id));
     return masterButton(tile,id,status)
   });
   list.refreshGallery=()=>switches.forEach(sync=>sync())
 }
 function mixPanel(){
   const panel=block(gate,'mixPanel','');
   block(panel,'mixTitle','สัดส่วนระดับโจทย์ตามความยาก');
   const notice=block(panel,'settingsNotice','');
   const sync=['easy','normal','hard'].map((mode,i)=>{
     const label=document.createElement('label');
     panel.append(label);
     const title=mode[0].toUpperCase()+mode.slice(1);
     block(label,'',title);
     const slider=document.createElement('input');
     slider.type='range';slider.min=0;slider.max=100;slider.step=QuestionSettings.mixStep;
     slider.setAttribute('aria-label',title+' ระดับ '+(i+1));
     label.append(slider);
     const out=block(label,'mixValues','');
     function update(){
       const values=QuestionSettings.weights(mode);
       slider.value=values[i];
       slider.setAttribute('aria-valuetext',values[i]+'%');
       out.replaceChildren();
       values.forEach((v,j)=>block(out,i===j?'mixMain':'','ระดับ '+(j+1)+' · '+v+'%'))
     }
     slider.oninput=()=>{
       notice.textContent=QuestionSettings.setMix(mode,slider.valueAsNumber)?'':'บันทึกไม่ได้ ใช้ได้เฉพาะหน้านี้';
       update()
     };
     return update
   });
   return ()=>sync.forEach(update=>update())
 }
 function overview(scroll=0,focus=null){
   QuestionSettings.refresh();
   box('',[]);
   gate.classList.add('testGallery');
   gate.querySelector('p').remove();
   const tools=block(gate,'testTools','');
   menuBack(home,tools);
   block(tools,'testTitle','Settings · '+activeSkillIds.length+' หมวดโจทย์');
   const fishing=block(gate,'mixPanel','');
   block(fishing,'mixTitle','เกมตกปลา · ระยะเวลาระหว่างปลาดึงสายแต่ละครั้ง');
   const intervals=block(fishing,'mixValues','');
   for(const [mode,seconds] of [['Easy',fishTickSecondEasy],['Normal',fishTickSecondNormal],['Hard',fishTickSecondHard]]){
     block(intervals,'',mode+' · '+seconds+' วินาที')
   }
   const syncMix=mixPanel();
   const status=block(tools,'settingsNotice','');
   for(const [label,value] of [['เปิดทั้งหมด',true],['ปิดทั้งหมด',false]]){
     button(tools,label,()=>{
       status.textContent=QuestionSettings.setAllMasters(value)?'':'บันทึกไม่ได้ ใช้ได้เฉพาะหน้านี้';
       populate()
     })
   }
   const table=document.createElement('table');
   table.className='skillSummary';
   table.setAttribute('aria-label','การรองรับและการตั้งค่าโจทย์ในเครื่องนี้');
   gate.append(table);
   const header=table.createTHead().insertRow();
   const columns=['หมวดโจทย์','ย้อนกลับ','ปฏิเสธ','ต่อเนื่อง','ย้อนกลับ','ปฏิเสธ','ระดับ','จัดการ'];
   columns.forEach((title,i)=>{
     const th=document.createElement('th');
     th.scope='col';
     if(i>0&&i<6)block(th,'scopeLabel',i<4?'เกมรองรับ':'เครื่องนี้');
     th.append(title);
     header.append(th)
   });
   const body=table.createTBody();
   function populate(){
     const top=gate.scrollTop;
     syncMix();
     body.replaceChildren();
     QuestionSettings.report().forEach((config,index)=>{
       const id=activeSkillIds[index],row=body.insertRow();
       const name=document.createElement('th');
       name.scope='row';name.textContent=config.category;row.append(name);
       const values=[config.reversibleSupport,config.negationSupport,config.seriesSupport,config.reversible,config.negation];
       values.forEach((value,j)=>{
         const cell=row.insertCell();
         cell.dataset.label=columns[j+1];
         cell.className=value?'on':'off';
         cell.textContent=j<3?(value?'✓':'–'):!values[j-3]?'N/A':value?'เปิด':'ปิด';
         if(j<3)cell.setAttribute('aria-label',value?'รองรับ':'ไม่รองรับ')
       });
       const levels=row.insertCell();
       levels.textContent=config.levels.replaceAll(',',' · ')||'ปิดหมวด';
       const actions=row.insertCell();
       const edit=button(actions,'⚙ แก้ไข',()=>{
         const previous=gate.scrollTop;
         gallery(id,()=>overview(previous,id))
       });
       edit.setAttribute('aria-label','แก้ไข '+config.category);
       masterButton(actions,id,status)
     });
     gate.scrollTop=top
   }
   tools.refreshGallery=populate;
   populate();
   gate.scrollTop=scroll;
   if(focus!==null)body.rows[activeSkillIds.indexOf(focus)].querySelector('button').focus({preventScroll:true})
 }
 function batch(skill){
   const pool=skill===null?QuestionSettings.enabledSkills():[skill].filter(QuestionSettings.enabled);
   if(!pool.length)return [];
   const ids=[];
   while(ids.length<size)ids.push(...shuffle(pool));
   const result=[],seen=new Set();
   while(result.length<size){
     const id=ids[result.length];
     if(skill===Skill.listeningSeries){
       const left=size-result.length;
       const sizes=QuestionConfig.practiceSizes;
       const count=left>sizes.at(-1)?pick(sizes.filter(n=>left-n>=sizes[0])):left;
       result.push(...QuestionEngine.generate({category:id,series:true,count,difficulty:QuestionSettings.randomDifficulty(id)}));
       continue
     }
     let q,key;
     for(let attempt=0;attempt<QuestionConfig.previewAttempts;attempt++){
       q=QuestionEngine.generate({category:id,difficulty:QuestionSettings.randomDifficulty(id)});
       if(!q)return result;
       key=JSON.stringify([q.q,q.story,q.visual,q.memory,q.steps,q.scene,q.child,q.waterLevel&&q.views,q.grid,q.foldSymmetry&&q.views,q.shadow,q.model,q.cells,q.stickers,q.paper,q.a]);
       if(!seen.has(key))break
     }
     seen.add(key);
     result.push(q)
   }
   return result
 }
 function settings(tools,skill,refresh){
   const config=QuestionSettings.get(skill);
   const panel=block(tools,'testSettings','');
   const status=block(panel,'settingsNotice','');
   status.setAttribute('role','status');
   const groups=[];
   const master=block(panel,'settingGroup','');
   block(master,'settingLabel','หมวดโจทย์');
   groups.push(masterButton(master,skill,status,refresh));
   function group(title,values,active,change){
     const row=block(panel,'settingGroup','');
     row.setAttribute('role','group');
     row.setAttribute('aria-label',title);
     block(row,'settingLabel',title);
     for(const [value,label] of values){
       const b=button(row,label,()=>{
         if(active(value)&&typeof value==='boolean')return;
         change(value);
         status.textContent=QuestionSettings.persisted?'':'บันทึกไม่ได้ ใช้ได้เฉพาะหน้านี้';
         groups.forEach(sync=>sync());
         refresh()
       });
       b.dataset.setting=String(value);
       const sync=()=>b.setAttribute('aria-pressed',String(active(value)));
       groups.push(sync);sync()
     }
   }
   group('ระดับ',QuestionDefaults.levels.map(n=>[n,String(n)]),n=>config.levels.includes(n),n=>QuestionSettings.toggle(skill,n));
   if(QuestionSettings.supports(skill,'reversible')){
     group('คำถามย้อนกลับ',[[true,'Enabled'],[false,'Disabled']],v=>config.reversible===v,v=>QuestionSettings.setReverse(skill,v))
   }
   if(QuestionSettings.supports(skill,'negation')){
     group('คำถามปฏิเสธ (Negation)',[[true,'Enabled'],[false,'Disabled']],v=>config.negation===v,v=>QuestionSettings.setNegation(skill,v))
   }
   panel.append(status)
   panel.syncLevels=()=>groups.forEach(sync=>sync())
 }
 if(active)window.addEventListener('question-settings-changed',()=>{
   gate.querySelector('.testTools,.tiles')?.refreshGallery?.()
 })
 function hasAnimatedRevealSkill(skill){
   if(typeof canAnimateReveal!=='function')return false;
   if(typeof WaterLevelQuiz!=='undefined'&&WaterLevelQuiz.categories.includes(skill)){
     return typeof WaterLevelArt!=='undefined'&&typeof WaterLevelArt.canAnimate==='function'
   }
   return (skill===Skill.boxCount&&typeof BoxCountArt!=='undefined'&&typeof BoxCountArt.canAnimate==='function')||
     (skill===Skill.overlay&&typeof OverlayArt!=='undefined'&&typeof OverlayArt.canAnimate==='function')||
     (skill===Skill.paperFold&&typeof FoldArt!=='undefined'&&typeof FoldArt.canAnimate==='function')||
     (skill===Skill.clock&&typeof ClockArt!=='undefined'&&typeof ClockArt.canAnimate==='function')||
     ((skill===Skill.mirror||skill===Skill.water)&&typeof ReflectionArt!=='undefined'&&typeof ReflectionArt.canAnimate==='function')||
     (skill===Skill.foldSymmetry&&typeof FoldSymmetryArt!=='undefined'&&typeof FoldSymmetryArt.canAnimate==='function')||
     (skill===Skill.balance&&typeof BalanceArt!=='undefined'&&typeof BalanceArt.canAnimate==='function')||
     (skill===Skill.analogy&&typeof AnalogyArt!=='undefined'&&typeof AnalogyArt.canAnimate==='function')||
     (skill===Skill.topView&&typeof TopViewArt!=='undefined'&&typeof TopViewArt.canAnimate==='function')||
     (skill===Skill.complexEquivalence&&typeof ComplexEquivalenceArt!=='undefined'&&typeof ComplexEquivalenceArt.canAnimate==='function')||
     (skill===Skill.equivalence&&typeof EquivalenceArt!=='undefined'&&typeof EquivalenceArt.canAnimate==='function')||
     (skill===Skill.shadow&&typeof ShadowArt!=='undefined'&&typeof ShadowArt.canAnimate==='function')||
     (skill===Skill.cube&&typeof CubeArt!=='undefined'&&typeof CubeArt.canAnimate==='function')||
     (skill===Skill.perspective&&typeof PerspectiveArt!=='undefined'&&typeof PerspectiveArt.canAnimate==='function')||
     (skill===Skill.backView&&typeof BackViewArt!=='undefined'&&typeof BackViewArt.canAnimate==='function')||
     ([Skill.pattern,Skill.instruction,Skill.counting,Skill.comparison,Skill.memory].includes(skill)&&typeof VisualRevealArt!=='undefined'&&typeof VisualRevealArt.canAnimate==='function')||
     (skill===Skill.direction&&typeof DirectionArt!=='undefined'&&typeof DirectionArt.canAnimate==='function')
 }
 function drawAnimatedQuestion(skill){
   return QuestionSettings.previewCategory(skill,id=>{
     for(let attempt=0;attempt<QuestionConfig.previewAttempts;attempt++){
       const q=QuestionEngine.generate({category:id,difficulty:QuestionSettings.randomDifficulty(id)});
       if(q&&typeof canAnimateReveal==='function'&&canAnimateReveal(q))return q;
     }
     return null;
   })
 }
 function openAnimatedReveal(q,order,onNext,onBack){
   if(!q||typeof canAnimateReveal!=='function'||!canAnimateReveal(q))return;
   if(order)waterChoiceOrder.set(q,order);
   const text=(hasImageChoices(q)?'คำตอบคือภาพนี้':'คำตอบคือ '+q.a[q.k])+
     '\nเสียหัวใจ 1 ดวง เหลือ 4 ดวง\n'+(q.why||advice[q.skill]||'');
   feedbackCard(text,[['ข้อต่อไป',onNext]],q,false,false,true,{heartLost:true});
   menuBack(onBack);
 }
 function startAnimatedReveal(skill,onBack){
   QuestionSettings.refresh();
   state=fresh();crewInit();
   const q=drawAnimatedQuestion(skill);
   if(!q)return onBack();
   openAnimatedReveal(q,shuffle(q.a),()=>startAnimatedReveal(skill,onBack),onBack);
 }
 function gallery(skill,previous=skill===null?home:categories){
   QuestionSettings.refresh();
   state=fresh();crewInit();
   box('',[]);
   gate.classList.add('lesson','testGallery');
   gate.querySelector('p').remove();
   const tools=block(gate,'testTools','');
   const title=block(tools,'testTitle','');
   const generate=button(tools,'สุ่มใหม่ '+size+' ข้อ',drawBatch);
   const openAnim=skill!==null&&hasAnimatedRevealSkill(skill)
     ?button(tools,'ดู Animation เฉลย',()=>startAnimatedReveal(skill,()=>gallery(skill,previous)))
     :null;
   menuBack(previous,tools);
   if(skill!==null)settings(tools,skill,drawBatch);
   const list=block(gate,'testList','');
   let round=0;
   tools.refreshGallery=drawBatch;
   function drawBatch(){
     hush();
     tools.querySelector('.testSettings')?.syncLevels();
     generate.disabled=skill===null?!QuestionSettings.enabledSkills().length:!QuestionSettings.get(skill).levels.length;
     if(openAnim)openAnim.disabled=generate.disabled;
     list.replaceChildren();
     title.textContent=skill===null?'คละทุกหมวด':skills[skill];
     if(generate.disabled)return;
     const questions=skill===null?batch(null):QuestionSettings.previewCategory(skill,batch);
     title.textContent+=' · ชุดที่ '+(++round);
     questions.forEach((q,i)=>card(list,q,i,()=>gallery(skill,previous)));
     gate.scrollTop=0
   }
   drawBatch()
 }
 function card(list,q,index,onReturn=home){
   const panel=block(list,'testCard','');
   block(panel,'topic',(index+1)+' / '+size+' · '+skills[q.skill]+' · ระดับ '+q.level+((q.reverse||q.fromBack)?' · ย้อนกลับ':''));
   if(q.story)block(panel,'testStory',q.story);
   if(q.memory)quizPicture(panel,q.memory,q.skill,q.referenceIcons);
   const prompt=q.q+(q.exactPicture?' เลือกภาพที่ตรงทุกรายละเอียด':'');
   block(panel,'testPrompt',prompt);
   renderQuestionPicture(panel,q);
   const answers=shuffle(q.a);
   const grid=block(panel,'answers','');
   const choices=answers.map((value,i)=>{
     const b=button(grid,'',()=>reveal(i));
     b.replaceChildren();
     renderChoice(b,q,answers,i);
     return b
   });
   const key=answers.indexOf(q.a[q.k]);
   button(panel,'ฟัง',()=>speakQuestion(q,q.story?q.story+' ... '+prompt:prompt,answers));
   button(panel,'ดูเฉลย',()=>reveal(null));
   if(typeof canAnimateReveal==='function'&&canAnimateReveal(q)){
     button(panel,'ดู Animation เฉลย',()=>{
       openAnimatedReveal(q,answers,()=>startAnimatedReveal(q.skill,onReturn),onReturn)
     });
   }
   const status=block(panel,'testResult','');
   status.setAttribute('aria-live','polite');
   let replay;
   function reveal(i){
     const ok=i!==null&&QuestionEngine.grade(q,answers[i]).ok;
     if(replay){
       replay.remove();
       replay=null;
       choices.forEach((b,j)=>{b.querySelector('.quizGlyph').innerHTML=WaterLevelArt.choice(q,q.a.indexOf(answers[j]))})
     }
     if(i!==null&&!ok&&q.waterLevel&&WaterLevelArt.canAnimate(q)){
       replay=WaterLevelArt.animate(panel,q,answers,grid)
     }
     choices.forEach((b,j)=>{
       b.classList.toggle('testRight',j===key);
       b.classList.toggle('testWrong',j===i&&!ok)
     });
     status.textContent=(i===null?'เฉลย':ok?'ถูกต้อง':'คำตอบที่ถูกคือ')+' ข้อ '+'กขคง'[key]+(q.why?' · '+q.why:'')
   }
 }
 function chestMenu(){
   box('ทดสอบเปิดหีบสมบัติ',[]);
   gate.classList.add('book');
   block(gate,'total','เริ่มหลังชนะผู้เฝ้าเกาะ · ตอบ '+CHEST_SIZE+' ข้อ');
   const list=block(gate,'levelList','');
   for(const [id,level] of Object.entries(levels))button(list,level.name,()=>startChest(id));
   menuBack(home)
 }
 function startChest(id){
   gate.close();
   state=fresh(id);
   state.ready=true;
   state.ashore=state.order[0];
   state.islands[state.ashore].visited=true;
   init();
   chestRun(chestMenu)
 }
 return {active,home,miniGames,open,shortcut,restore,fromBoss,pirateStore}
})();
