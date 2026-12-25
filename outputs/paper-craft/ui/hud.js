function hint(t){
 clearTimeout(notice);
 $('compassCount').textContent=state.compasses??0;
 $('fishCount').textContent=state.crew?.fish??0;
 $('foodCount').textContent=state.crew?.food??0;
 $('coinCount').textContent=state.coins;cards.hidden=false;labelAction(cards,'🎒 '+state.n+'/'+state.order.length);
 $('heldSword').hidden=!hasDragonSword(state)&&!(FreeSail.active&&land?.i===skullIndex(state));
 $('lives').ariaLabel='หัวใจ '+state.life+' ดวง';
 if(land?.i===skullIndex(state)&&BossScene.waiting&&!t){if(FreeSail.active)FreeSail.hintText();$('message').textContent='แตะพื้นเกาะเพื่อเผชิญหน้ามังกรสามหัว';return}
 if(FreeSail.active){const message=FreeSail.hintText();$('message').textContent=t||message;if(t)notice=setTimeout(()=>hint(),3000);return}
 const searching=!state.ready&&!state.n;
 barrel.classList.toggle('found',searching&&state.barrelRevealed);
 updateScope();
 const searchHint=state.barrelRevealed?'พบถังแล้ว! แตะถังเพื่อเก็บคำใบ้':
   scopeStatus==='ready'?'ใกล้แล้ว! กดส่องกล้องเลย':
   'สำรวจหาเกาะ'+islandNames[state.navigation.reference]+' • 🎒 ฟังซ้ำ';
 const finalHint=land?.i===skullIndex(state)?'สำรวจเกาะกะโหลก':IslandFlow.finalMessage;
 const onIsland=land&&state.islands[land.i].open?'ไปที่ท่าเรือเพื่อรับคำใบ้':'แตะหีบเพื่อทำภารกิจ • แตะสัตว์เพื่อฝึกเพิ่ม';
 $('message').textContent=t||(land?(land.i===skullIndex(state)?finalHint:onIsland):state.ready?(state.n===state.order.length?finalHint:state.routes[state.n].text):state.n?'กลับไปฟังผู้เฝ้าท่าเรือเกาะ '+islandNames[state.order[state.n-1]]:searchHint);
 if(t)notice=setTimeout(()=>hint(),3000)
}
