const VisualKit=(()=>{
 const glyphs=Array.from('🐟🐙🐢🐬🦀🐳🐚🍎🍌🍇🍓🍊🌙⭐🌞🌈🔴🔵🟢🟡🐘🐇🐅🐈🐥');
 const words='ปลา หมึก เต่า โลมา ปู วาฬ หอย แอปเปิล กล้วย องุ่น สตรอว์เบอร์รี ส้ม พระจันทร์ ดาว พระอาทิตย์ รุ้ง วงกลมสีแดง วงกลมสีน้ำเงิน วงกลมสีเขียว วงกลมสีเหลือง ช้าง กระต่าย เสือ แมว ลูกไก่'.split(' ');
 const pool=glyphs.map((icon,i)=>({icon,name:words[i]}));
 const arrows=['↑','→','↓','←'],directions=['บน','ขวา','ล่าง','ซ้าย'];
 const rowNames=['แถวหนึ่ง','แถวสอง','แถวสาม','แถวสี่'];
 const numbered=lines=>lines.map((line,i)=>(i+1)+'   '+line).join('\n');
 const range=n=>Array.from({length:n},(_,i)=>i);
 const random=GameRandom.integer;
 function pictures(items,k){
   const labels=items.map(x=>x.name);
   return {labels,images:items.map(x=>x.icon),a:labels,k}
 }
 return {pool,arrows,directions,rowNames,numbered,range,random,pictures,glyphs,words}
})();
