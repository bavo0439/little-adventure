const Distractor=(()=>{
 const {arrows,directions,random,glyphs,words}=VisualKit;
 // Only the correct subject gets a close variant. Prefer other subjects
 // already in the prompt, filling any gaps from the same category.
 const families=['🐟🐙🐢🐬🦀🐳🐚🐘🐇🐅🐈🐥','🍎🍌🍇🍓🍊','🌙⭐🌞🌈','🔴🔵🟢🟡','↑→↓←'];
 function detail(key){
   if(key==='🐘')return [pick(['left','right']),'มีงาข้างเดียว'];
   if('🍎🍇🍊'.includes(key))return ['bare','ไม่มีใบ'];
   if('🐬🐳🍌🌙'.includes(key)||('🐢🐟'.includes(key)&&random(2)))return ['flip','กลับซ้ายขวา'];
   const missing={'🐟':'ไม่มีแถบขาว','🐢':'กระดองเรียบ','🐈':'ไม่มีหนวด','🐅':'ขาดลายกลางหน้าผาก','🐇':'มีสีชมพูในหูข้างเดียว','🐚':'มีสองขีด','🍓':'มีสามเมล็ด','🦀':'ขาดขาหนึ่งข้าง','🐙':'มีสามหนวด','🌈':'มีสามแถบ','🌞':'ขาดแสงหนึ่งแฉก'};
   return missing[key]?['plain',missing[key]]:['dot','มีจุดสีขาว']
 }
 function closeChoices(q,referenceIcons={}){
   if(!q.images)return q;
   const {images,labels,k}=q;
   const key=images[k],arrow=arrows.includes(key);
   const family=Array.from(families.find(group=>group.includes(key)));
   const shown=q.visual||q.memory||q.steps.join('');
   const others=shuffle(family.filter(s=>s!==key))
     .sort((a,b)=>Number(shown.includes(b))-Number(shown.includes(a))).slice(0,2);
   function pair(symbol,name){
     const [change,description]=detail(symbol);
     if(!(symbol in referenceIcons)){
       const modified=random(2);
       for(const s of arrow?arrows:[symbol])referenceIcons[s]=modified?s+':'+change:s
     }
     const ref=referenceIcons[symbol];
     const normal=[symbol,name],variant=[symbol+':'+change,name+' '+description];
     return ref===symbol?[normal,variant]:[variant,normal]
   }
   const [answer,near]=pair(key,labels[k]);
   const options=shuffle([near,...others.map(s=>pair(s,arrow?directions[arrows.indexOf(s)]:words[glyphs.indexOf(s)])[0])]);
   options.splice(k,0,answer);
   const a=options.map(v=>v[1]);
   return {...q,a,labels:a,images:options.map(v=>v[0]),exactPicture:true,referenceIcons}
 }
 return {closeChoices}
})();
