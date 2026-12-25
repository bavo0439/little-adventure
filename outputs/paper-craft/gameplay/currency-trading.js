const CurrencyTrading=(()=>{
 const shops=[
   ['Fish Shop','Fish','Coin'],
   ['Food Shop','Coin','Food'],
   ['Compass Shop','Compass','Cloth']
 ];
 // Matches #fishBadge geometry and palette, with optional X eye for lying market fish.
 function fishMarkup(xEye=false){
   const eye=xEye
     ?'<path d="M7.2 13.2L10.8 16.8M10.8 13.2L7.2 16.8" fill="none" stroke="#082338" stroke-width="2" stroke-linecap="round"/>'
     :'<circle cx="9" cy="15" r="1.8" fill="#082338" stroke="none"/>';
   return '<g fill="#27baff" stroke="#004572" stroke-width="1.6" stroke-linejoin="round">'
     +'<path d="M11 7Q22 -2 23 4L21 9Z"/>'
     +'<path d="M2 17C6 5 21 1 30 14Q41 3 37 16Q41 29 30 19C22 28 7 26 2 17Z"/>'
     +'<path fill="#fff" stroke="none" d="M4 18Q15 20 29 18Q15 30 4 18"/>'
     +'<path d="M15 20Q17 17 24 24Q26 30 19 27Q15 25 15 20Z"/>'
     +eye+'</g>'
 }
 // Adapted from art/gold-coin.js palette and sheen for upright icon or flat pan coin.
 function coinIconSvg(label='เหรียญทอง'){
   return `<svg viewBox="0 0 180 180" role="img" aria-label="${label}" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="90" cy="96" r="72" fill="#e98210" stroke="#804113" stroke-width="5"/>
    <path d="M48 147v7M62 154v7M76 158v7M90 160v7M104 158v7M118 154v7M132 147v7" stroke="#b35912" stroke-width="4.5"/>
    <circle cx="90" cy="87" r="72" fill="#ffce28" stroke="#8f4815" stroke-width="5"/>
    <circle cx="90" cy="87" r="65" fill="none" stroke="#fff6a0" stroke-width="4"/>
    <circle cx="90" cy="87" r="54" fill="#ffac17" stroke="#dd7610" stroke-width="4"/>
    <path d="M39 112Q90 174 141 112" fill="none" stroke="#ffe671" stroke-width="4"/>
    <path d="M38 97A53 53 0 0 1 95 34L44 113Z M49 121L104 36L116 41L58 130Z" fill="#ffce38"/>
    <path d="M36 60Q46 37 70 30" fill="none" stroke="#fffde0" stroke-width="6"/>
   </svg>`
 }
 function fishIconSvg(label='ปลาสะสม'){
   return `<svg viewBox="0 0 40 30" role="img" aria-label="${label}">${fishMarkup(false)}</svg>`
 }
 function lyingFishGroup(count){
   if(count===1){
     return `<svg viewBox="0 0 84 50" role="img" aria-label="1 fish">
      <ellipse cx="42" cy="40" rx="20" ry="3.5" fill="#7a4c20" opacity=".18"/>
      <g transform="translate(22 10)">${fishMarkup(true)}</g>
     </svg>`
   }
   return `<svg viewBox="0 0 132 62" role="img" aria-label="5 fish">
    <ellipse cx="44" cy="27" rx="16" ry="2.6" fill="#7a4c20" opacity=".14"/>
    <ellipse cx="88" cy="27" rx="16" ry="2.6" fill="#7a4c20" opacity=".14"/>
    <ellipse cx="23" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="66" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="109" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <g transform="translate(25 2) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(69 2) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(4 31) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(47 31) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(90 31) scale(.92)">${fishMarkup(true)}</g>
   </svg>`
 }
 // Minimal cute cartoon two-pan balance viewed at a slight angle:
 // left round dish pan with existing gold coin lying flat, right square tray pan with X-eye fish lying down.
 function balanceSvg(){
   return `<svg viewBox="0 0 380 212" role="img" aria-label="ตราชั่งสองถาด ฝั่งซ้ายเหรียญทอง ฝั่งขวาปลา">
    <ellipse cx="190" cy="197" rx="134" ry="10" fill="#542b0f" opacity=".24"/>
    <g stroke="#364a5b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
     <path d="M98 192L114 146Q118 136 130 136H250Q262 136 266 146L282 192Q284 198 276 198H104Q96 198 98 192Z" fill="#cedbe6"/>
     <path d="M114 146Q118 136 130 136H250Q262 136 266 146L261 153H119Z" fill="#ebf2f8" stroke="none"/>
     <path d="M104 184H276L280 194H100Z" fill="#a8bacb" stroke="none"/>
     <path d="M126 154L117 182" stroke="#ffffff" stroke-width="4.5" opacity=".62"/>
     <ellipse cx="110" cy="143" rx="11" ry="4.5" fill="#4f6578"/>
     <ellipse cx="270" cy="143" rx="11" ry="4.5" fill="#4f6578"/>
     <path d="M137 141V126M243 141V126" stroke="#6d8396" stroke-width="3.2"/>
     <path d="M106 142V114H114V142Z" fill="#aebfcb"/>
     <path d="M266 142V114H274V142Z" fill="#aebfcb"/>
     <path d="M100 107Q146 116 190 113Q234 116 280 107L277 121Q234 127 190 123Q146 127 103 121Z" fill="#dce6ef"/>
     <path d="M180 140L183 56H197L200 140Z" fill="#b7c8d6"/>
     <circle cx="190" cy="118" r="6.5" fill="#eef4fa"/>
     <path d="M174 34Q190 27 206 34L201 58H179Z" fill="#fffdf6"/>
     <path d="M184 44H187M193 44H196" stroke="#8598a8" stroke-width="2"/>
     <path d="M190 54V34" stroke="#1e80c9" stroke-width="3.2"/>
     <rect x="93" y="96" width="24" height="19" rx="5" fill="#b8c9d8"/>
     <rect x="263" y="96" width="24" height="19" rx="5" fill="#b8c9d8"/>
     <path d="M22 86Q28 113 100 113Q172 113 178 86Z" fill="#b7c8d8"/>
     <ellipse cx="100" cy="86" rx="78" ry="22" fill="#edf4fa"/>
     <ellipse cx="100" cy="88" rx="66" ry="15" fill="#d5e2ee" stroke="none"/>
     <path d="M40 84Q66 75 110 76" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/>
     <g aria-label="coin on left pan">
      <ellipse cx="100" cy="92" rx="34" ry="11.5" fill="#5e4012" opacity=".24" stroke="none"/>
      <path d="M68 85V90A32 13.5 0 0 0 132 90V85Z" fill="#e98210" stroke="#804113" stroke-width="2.4"/>
      <path d="M77 95v4M88 97.5v4M100 98.5v4M112 97.5v4M123 95v4" stroke="#b35912" stroke-width="2.2"/>
      <g transform="translate(100 84) scale(1 .42)">
       <circle r="32" fill="#ffce28" stroke="#8f4815" stroke-width="4.2"/>
       <circle r="27.5" fill="none" stroke="#fff6a0" stroke-width="3.2"/>
       <circle r="22" fill="#ffac17" stroke="#dd7610" stroke-width="3"/>
       <path d="M-21 4A22 22 0 0 1 3-22L-18 11Z M-16 14L7-21L13-18L-12 18Z" fill="#ffce38" stroke="none"/>
       <path d="M-22-11Q-17-22-6-25" fill="none" stroke="#fffde0" stroke-width="4.2"/>
      </g>
     </g>
     <path d="M210 95H364V101Q364 105 358 105H216Q210 105 210 101Z" fill="#9fb3c5"/>
     <path d="M223 68Q226 64 232 64H342Q348 64 351 68L365 94Q367 98 361 98H213Q207 98 209 94Z" fill="#eaf2f9"/>
     <path d="M234 69H274L250 94H218Z" fill="#ffffff" opacity=".55" stroke="none"/>
     <g aria-label="fish on right pan">
      <ellipse cx="288" cy="87" rx="43" ry="7.5" fill="#466075" opacity=".24" stroke="none"/>
      <g transform="translate(244 55) scale(2.15 1.38)">${fishMarkup(true)}</g>
     </g>
    </g>
   </svg>`
 }
 function stepButton(kind,label,onClick){
   const b=document.createElement('button');
   b.type='button';
   b.className='shopStepBtn '+kind;
   b.dataset.action=kind;
   b.setAttribute('aria-label',label);
   b.innerHTML=kind==='plus'
     ?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V19M5 12H19"/></svg>'
     :'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19"/></svg>';
   b.onclick=onClick;
   return b
 }
 function buildFishShop(screen){
   screen.classList.add('fishShop');
   screen.addEventListener('selectstart',e=>e.preventDefault());
   const totals={fish:0,coin:0};
   const scene=document.createElement('div');
   scene.className='fishShopScene';
   const backdrop=document.createElement('img');
   backdrop.src='art/fish-shop.png';
   backdrop.alt='Cartoon fish market stall with a merchant and fish lying in rows';
   scene.append(backdrop);

   const topBar=document.createElement('div');
   topBar.className='fishShopTop';
   const totalsBar=document.createElement('div');
   totalsBar.className='fishShopTotals';
   totalsBar.setAttribute('aria-label','Fish and coin totals');
   const fishTotalEl=document.createElement('span');
   fishTotalEl.className='shopTotalValue';
   fishTotalEl.dataset.total='fish';
   fishTotalEl.textContent='0';
   const coinTotalEl=document.createElement('span');
   coinTotalEl.className='shopTotalValue';
   coinTotalEl.dataset.total='coin';
   coinTotalEl.textContent='0';

   const fishWrap=document.createElement('div');
   fishWrap.className='shopTotal';
   fishWrap.dataset.currency='fish';
   fishWrap.innerHTML=fishIconSvg('Fish total');
   fishWrap.append(fishTotalEl);

   const coinWrap=document.createElement('div');
   coinWrap.className='shopTotal';
   coinWrap.dataset.currency='coin';
   coinWrap.innerHTML=coinIconSvg('Coin total');
   coinWrap.append(coinTotalEl);

   totalsBar.append(fishWrap,coinWrap);
   topBar.append(totalsBar);
   menuBack(()=>screen.close(),topBar);

   const stage=document.createElement('div');
   stage.className='fishShopStage';
   const balance=document.createElement('div');
   balance.className='fishShopBalance';
   balance.innerHTML=balanceSvg();
   stage.append(balance);

   const controls=document.createElement('div');
   controls.className='fishShopControls';
   const items=[
     {id:'coin-1',currency:'coin',step:1,label:'1 coin',art:coinIconSvg('1 coin')},
     {id:'fish-1',currency:'fish',step:1,label:'1 fish',art:lyingFishGroup(1)},
     {id:'fish-5',currency:'fish',step:5,label:'5 fish',art:lyingFishGroup(5)}
   ];
   function sync(currency){
     if(!currency||currency==='fish'){
       const next=String(totals.fish);
       if(fishTotalEl.textContent!==next)fishTotalEl.textContent=next;
     }
     if(!currency||currency==='coin'){
       const next=String(totals.coin);
       if(coinTotalEl.textContent!==next)coinTotalEl.textContent=next;
     }
   }
   for(const item of items){
     const card=document.createElement('div');
     card.className='shopControl';
     card.dataset.shopControl=item.id;
     const art=document.createElement('div');
     art.className='shopControlArt';
     art.innerHTML=item.art;
     const btns=document.createElement('div');
     btns.className='shopControlBtns';
     btns.append(
       stepButton('minus','Decrease '+item.label,()=>{
         totals[item.currency]=Math.max(0,totals[item.currency]-item.step);
         sync(item.currency);
       }),
       stepButton('plus','Increase '+item.label,()=>{
         totals[item.currency]+=item.step;
         sync(item.currency);
       })
     );
     card.append(art,btns);
     controls.append(card);
   }
   screen.append(scene,topBar,stage,controls);
 }
 function open(back){
   box('Shops',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   for(const [name] of shops){
     button(list,name,()=>enter(name))
   }
   menuBack(back).focus()
 }
 function enter(name){
   const screen=document.createElement('dialog');
   screen.className='shopScreen';
   screen.setAttribute('aria-label',name);
   document.body.append(screen);
   screen.onclose=()=>screen.remove();
   if(name==='Fish Shop')buildFishShop(screen);
   else menuBack(()=>screen.close(),screen);
   screen.showModal()
 }
 return {open}
})();
