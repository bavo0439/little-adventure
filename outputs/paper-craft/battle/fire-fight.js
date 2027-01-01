// Display updates use the same monotonic clock as answer validation.
const FireFight=(()=>{
 let frame,timer,current,question,view,hero,dragon,fire,choices,notice,active=false,victorySpoken=false,lastWarnSecond=null;
 function updateHP(){
  $('captainHP').textContent=state.life+' / '+levels[state.difficulty].max;
  $('dragonHP').textContent=state.dragonHP+' / '+DragonConfig.hp;
  $('captainMeter').style.width=100*state.life/levels[state.difficulty].max+'%';
  $('dragonMeter').style.width=100*state.dragonHP/DragonConfig.hp+'%';
  $('lives').ariaLabel='หัวใจ '+state.life+' ดวง'
 }
 function paint(ratio){
  const radius=fire.firstElementChild.offsetWidth/2;
  const start=dragon.offsetLeft-fire.offsetWidth;
  const end=hero.offsetLeft+hero.offsetWidth*.42-radius;
  const y0=dragon.offsetTop+dragon.offsetHeight*.61;
  const y1=hero.offsetTop+hero.offsetHeight*.53;
  const x=start+(end-start)*ratio;
  const y=y0+(y1-y0)*ratio-fire.offsetHeight/2;
  fire.style.transform='translate('+x+'px,'+y+'px)';
  $('timeFill').style.transform='scaleX('+(1-ratio)+')';
  $('shotTime').textContent=Math.ceil((1-ratio)*question.ms/1000)
 }
 function tick(){
  if(!current)return;
  const now=performance.now();
  paint(Math.min(1,1-(current.end-now)/question.ms));
  if(now>=current.end)return answer(null,now);
  const left=Math.ceil((current.end-now)/1000);
  const warn=DragonConfig.warnSeconds??0;
  if(left>0&&left<=warn&&left!==lastWarnSecond){
   lastWarnSecond=left;
   if(typeof GameSound!=='undefined')GameSound.timerTick?.()
  }
  frame=requestAnimationFrame(tick)
 }
 function launch(next){
  if(!active)return;
  lastWarnSecond=null;
  view.classList.remove('bossHurt','kidHurt','throwing','dragonDown');
  hero.classList.remove('swing');
  question=next??FireMath.question(state.difficulty);
  notice.textContent='เลือกคำตอบให้ทันลูกไฟ';
  fire.innerHTML=FireArt.row(question);
  fire.setAttribute('aria-label',question.tokens.join(' '));
  choices.replaceChildren();
  for(const value of question.choices){
   const choice=document.createElement('button');
   choice.textContent=value;
   choice.onclick=()=>answer(value,performance.now(),choice);
   choices.append(choice)
  }
  current=FireMath.round(question,performance.now());
  tick();
  view.classList.add('throwing');GameSound.flame()
 }
 function answer(value,now,button){
  const result=current?.resolve(value,now);
  if(!result)return;
  if(button){
   BattleEffects.swing(hero)
   if(result==='hit')GameSound.slash()
   else if(result==='retry'||result==='miss')GameSound.answer(false)
  }
  if(result==='retry'){
   button.disabled=true;button.classList.add('wrong');
   notice.textContent='ลองอีกครั้ง ยังมีเวลา!';
   return
  }
  cancelAnimationFrame(frame);
  const remaining=Math.max(0,current.end-now);
  current=null;lastWarnSecond=null;
  for(const b of choices.children){
   b.disabled=true;
   if(Number(b.textContent)===question.answer)b.classList.add('right')
  }
  if(result==='miss'){
   // Fast-forward the remaining flight after the second mistake.
   const duration=Math.min(DragonConfig.hitMs,remaining),from=1-remaining/question.ms;
   function rush(){
    const t=Math.min(1,(performance.now()-now)/duration);
    paint(from+(1-from)*t*t);
    if(t<1)frame=requestAnimationFrame(rush);else impact(result)
   }
   frame=requestAnimationFrame(rush);
   return
  }
  if(result==='timeout')paint(1);
  impact(result)
 }
 function impact(result){
  const hit=result==='hit';
  if(hit)state.dragonHP--;
  else {
   GameSound.explosion();
   $('lives').children[--state.life].classList.add('lost')
  }
  view.classList.remove('throwing');
  view.classList.add(hit?'bossHurt':'kidHurt');
  if(state.dragonHP===0){
   view.classList.add('dragonDown');
   GameSound.result('victory');
   BigIsland.showDefeat(nodes.at(-1))
  }
  notice.textContent=hit?'ถูกต้อง! มังกรเสีย 1 หัวใจ':(result==='timeout'?'หมดเวลา':'พลาดสองครั้ง')+' • คำตอบคือ '+question.answer;
  if(!state.life)state.ashore=null;
  updateHP();save();
  if(!state.life){
   timer=setTimeout(fall,DragonConfig.fallMs);
   return
  }
  timer=setTimeout(state.dragonHP?launch:finish,state.dragonHP?DragonConfig.nextShotMs:DragonConfig.finishMs)
 }
 function fall(){
  fire.replaceChildren();choices.replaceChildren();
  view.classList.add('captainDown');
  GameSound.result('defeat');
  notice.textContent='หัวใจหมดแล้ว';
  timer=setTimeout(()=>view.close(),DragonConfig.closeMs)
 }
 function finish(){
  active=false;
  fire.replaceChildren();choices.replaceChildren();
  notice.textContent='เย้ ชนะแล้ว! กัปตันน้อยปราบมังกรได้แล้ว';
  if(!victorySpoken){
   victorySpoken=true;
   if(typeof speak==='function')speak(notice.textContent,[],null,null,'excited')
  }
  const back=$('battleBack');
  back.hidden=false;
  labelAction(back,'กลับเกาะ');
  back.onclick=()=>view.close()
 }
 function stop(){
  cancelAnimationFrame(frame);clearTimeout(timer);
  current=null;active=false;lastWarnSecond=null
 }
 function start(){
  stop();active=true;victorySpoken=false;
  $('battle').classList.remove('captainDown');
  view=$('battle');hero=view.querySelector('.battleHero');dragon=view.querySelector('.battleBeast');
  fire=$('fireRow');choices=$('fireChoices');notice=$('battleNote');
  BattleEffects.attach(hero);
  state.dragonHP??=DragonConfig.hp;
  view.classList.remove('bossHurt','kidHurt','throwing','dragonDown');
  hero.classList.remove('swing');
  view.oncancel=e=>{if(active)e.preventDefault()};
  view.onclose=()=>{
   stop();
   if(typeof hush==='function')hush();
   if(!state.life){
    $('end').showModal()
   }else hint('แตะหีบ 1 ใบเพื่อเลือกรางวัล แล้วผ่านเขาวงกตเพื่อรับสมบัติ')
  };
  $('battleBack').hidden=true;
  for(const icon of view.querySelectorAll('.hpIcon'))icon.innerHTML=FireArt.heart;
  updateHP();
  $('timeFill').style.transform='scaleX(1)';
  const first=FireMath.question(state.difficulty);
  $('shotTime').textContent=first.ms/1000;
  notice.textContent='เตรียมรับลูกไฟ!';
  timer=setTimeout(()=>launch(first),DragonConfig.firstShotMs)
 }
 return {start}
})();
