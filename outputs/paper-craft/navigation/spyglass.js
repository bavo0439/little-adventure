let scopeStatus;
function updateScope(){
 Fishing.update();
 if(FreeSail.active)return;
 const next=PirateNavigation.scopeRange(state,clearLine);
 if(scopeStatus===next)return;
 scopeStatus=next;
 $('spyglass').hidden=next==='hidden';
 $('spyglass').classList.toggle('inRange',next==='ready');
 $('scopeLabel').textContent=next==='ready'?'ส่องเลย!':'ส่องกล้อง'
}
$('spyglass').onclick=()=>{
 updateScope();
 if(scopeStatus==='hidden')return;
 if(scopeStatus==='collected'){
   zoom=true;camera();hint();return
 }
 if(scopeStatus==='found'){
   zoom=true;camera(state.bx,state.by);hint();return
 }
 if(scopeStatus!=='ready'){
   const msg='ยังไม่เห็นถัง ลองแล่นเรือเข้าไปใกล้อีกนิด';
   hint(msg);speak(msg);return
 }
 pausePlay();
 state.barrelRevealed=true;
 if(typeof GameSound!=='undefined')GameSound.spyglassFind();
 state.seen.push([state.bx,state.by]);
 SeaFog.reveal(state.bx,state.by);
 zoom=true;camera(state.bx,state.by);
 hint();save();speak('เจอถังสมบัติแล้ว แตะถังเพื่อเก็บคำใบ้')
};
