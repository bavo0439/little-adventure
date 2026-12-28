function showClue(n=state.n){
 const {route,lines,key}=VoyageClues.read(state,n);
 const withGuardian=n>0;
 box('',[]);
 gate.replaceChildren();
 if(n<state.order.length){
   const art=block(gate,'clueArt','');
   const item=state.pics[n];
   if(key)art.innerHTML=barrelClueArt(key);
   else if(Array.isArray(item))art.textContent=item[0];
   else art.innerHTML=objectArt(item);
   art.setAttribute('role','img');art.setAttribute('aria-label','รูปคำใบ้');
 }
 if(withGuardian){
   block(gate,'routeText',route.text);
 }else gate.classList.add('clueScreen');
 const narrate=()=>withGuardian?speakLines(lines,VoyageConfig.phraseMs,null,null,lines.length-1,VoyageConfig.phraseMs):speakLines(lines,VoyageConfig.clueMs);
 const controls=block(gate,'','');
 button(controls,'ฟังอีกครั้ง',narrate);
 button(controls,n===state.order.length?'เก็บไว้':'จำได้แล้ว',()=>{hush();gate.close()});
 if(withGuardian){
   guardian(state.teacher[state.order[n-1]]);
   gate.classList.add('departure')
 }
 narrate()
}
