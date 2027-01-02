// Decorative icons stay separate from spoken Thai text and answer values.
const actionIcons = {
  'เปิดหีบ':'🔑', 'ออกเรือ':'⛵', 'กลับเรือ':'⛵', 'ฟัง':'🔊', 'ฟังซ้ำ':'🔊', 'ฟังอีกครั้ง':'🔊', 'ฟังเฉลย':'🔊',
  'เริ่มเกมใหม่':'🔄', 'เริ่มใหม่':'🔄', 'เล่นอีกครั้ง':'🔄', 'เล่นต่อ':'▶️', 'กลับ':'⬅️', 'Back':'⬅️',
  'กลับไปผจญภัย':'🧭', 'ออกผจญภัย':'🧭', 'กลับเกาะ':'🏝️', 'เกมอื่น':'🎮',
  'จำได้แล้ว':'🧠', 'เก็บไว้':'🎒', 'รับคำใบ้':'🎒', 'คำใบ้ (Hint)':'💡', 'ช่วยหน่อย':'🦜',
  'ตกลง':'👍', 'ยัง':'❌', 'มีแล้ว':'✅', 'ข้าม':'⏭️', 'ข้อต่อไป':'➡️',
  'ตรวจคำตอบ':'🔎', 'จบการฝึก':'🏁',
  'เทียบสิ่งของ':'📦', 'คานน้ำหนัก':'📦', 'ภาพซ้อน':'📦', 'ระดับน้ำ':'💧', 'ความสัมพันธ์ของภาพ':'🧩', 'นาฬิกา':'🕒', 'พับกระดาษสมมาตร':'◩', 'เงาดำ':'🐾', 'นับกล่อง':'📦', 'Top View':'👀', 'จัดกลุ่ม':'🗂️', 'จับคู่สัมพันธ์':'🧩', 'ต่อแบบรูป':'🔷',
  'ทิศทาง':'🧭', 'นับจำนวน':'🔢', 'เปรียบเทียบ':'⚖️', 'เรียงลำดับ':'📶',
  'เหตุและผล':'💡', 'ฟังเรื่อง':'🎧', 'ฟังเรื่องต่อเนื่อง':'🎧', 'ฟังเรื่องซ้ำ':'🎧', 'ฟังคำถาม':'🔊', 'จำภาพ':'🖼️', 'ทำตามคำสั่ง':'📋'
};
// 24-unit line drawings. The keys also identify existing menu and reward art.
const strokes = {
 '💧':'M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2ZM9 15Q9 18 12 18',
 '🕒':'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 6V12L16 14',
 '⚙':'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12Z',
 '⛵':'M12 2V16H3L12 2ZM15 6L21 16H15ZM2 19L5 22H19L22 19Z',
 '🔊':'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 '🔄':'M4 10A9 9 0 1 1 5 18M4 4V10H10',
 '▶️':'M6 3L21 12L6 21Z','⬅️':'M21 12H3L11 4M3 12L11 20',
 '🧭':'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM17 7L14 14L7 17L10 10Z',
 '🏝️':'M2 20Q12 14 22 20M12 17L10 7M3 10Q9 2 17 9M5 4Q10 1 11 7Q14 1 20 5',
 '🎮':'M7 6H17Q20 6 21 12L22 18Q21 22 16 16H8Q3 22 2 18L3 12Q4 6 7 6ZM6 11H10M8 9V13M15 12H15.1M18 10H18.1',
 '🧠':'M12 5C11 1 5 2 5 7Q0 9 4 14C1 20 9 23 12 19C15 23 23 20 20 14Q24 9 19 7C19 2 13 1 12 5V19M5 7L8 9M19 7L16 9M4 14L8 13M20 14L16 13',
 '🎒':'M4 20V10Q4 5 10 5H14Q20 5 20 10V20Q20 22 18 22H6Q4 22 4 20ZM9 5Q12 -1 15 5M8 17V13H16V17M10 9H14',
 '🦜':'M8 21V10A6 6 0 0 1 20 10H15Q15 17 8 19M13 7H13.1M8 12L3 18H8',
 '✅':'M3 12L9 18L21 5','❌':'M5 5L19 19M19 5L5 19',
 '⏭️':'M4 5L15 12L4 19ZM19 5V19','⏮️':'M20 5L9 12L20 19ZM5 5V19','➡️':'M3 12H21L13 4M21 12L13 20',
 '🔎':'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10ZM15 15L22 22M7 10L9 12L13 8',
 '🏁':'M5 22V3H20L16 8L20 13H5',
 '🗂️':'M2 6H10L12 9H22V20H2ZM5 3H12L14 5H20',
 '🧩':'M3 3H10C7 11 17 11 14 3H21V10C13 7 13 17 21 14V21H3Z',
 '🔷':'M2 12L7 6L12 12L7 18ZM12 12L17 6L22 12L17 18Z',
 '👀':'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
 '🔢':'M3 8L6 5V19M11 9C11 2 21 4 19 10L11 19H21',
 '⚖️':'M12 3V21M7 21H17M4 6H20M5 6L1 15Q5 19 9 15ZM19 6L15 15Q19 19 23 15Z',
 '📶':'M4 19V15M9 19V12M14 19V8M19 19V4',
 '💡':'M9 17C9 13 5 14 5 9A7 7 0 1 1 19 9C19 14 15 13 15 17ZM10 21H14',
 '🎧':'M3 15V11A9 9 0 0 1 21 11V15M3 13H8V21H5Q3 21 3 19ZM21 13H16V21H19Q21 21 21 19Z',
 '🖼️':'M3 4H21V20H3ZM3 17L9 11L14 16L17 13L21 17M15 8H16',
 '📋':'M8 5H4V22H20V5H16M8 3H16V7H8ZM8 14L11 17L16 11',
 '🗺️':'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
 '⭐':'M12 2L15 9L23 10L17 15L19 22L12 18L5 22L7 15L1 10L9 9Z',
 '🔭':'M12 9V22M5 22L12 12L19 22M9 12H15',
 '🎁':'M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8C-1 7 8 -4 12 8C16 -4 25 7 12 8',
 '📖':'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 '🐚':'M8 20L2 10Q12 -5 22 10L16 20ZM7 6L10 16M17 6L14 16',
 '🎣':'M3 22L16 3L20 4V15C20 22 13 22 13 16L16 17',
 '🦀':'M5 14Q12 5 19 14Q12 24 5 14ZM6 13L2 8L3 4M2 8L6 6M18 13L22 8L21 4M22 8L18 6M6 16L2 19M18 16L22 19',
 '🌉':'M2 15H22M5 20V4M19 20V4M5 6Q12 18 19 6',
 '🔑':'M14 12A6 6 0 1 0 12 10L2 20V22H7V19H10Z',
 '🎩':'M2 18Q12 22 22 18M6 19L4 5Q12 2 20 5L18 19M6 14H18',
 '🌅':'M2 16H22M5 20H19M6 16A6 6 0 0 1 18 16M12 3V6M3 7L5 9M21 7L19 9',
 '👑':'M5 17L2 6L8 11L12 3L16 11L22 6L19 17ZM6 21H18',
 '🔒':'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17'
};
strokes['🚩']=strokes['🏁'];
strokes['👍']=strokes['✅'];
function lineIcon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','actionIcon');
 path.setAttribute('d',strokes[key]);
 svg.append(path);
 if(key==='🔭'){
   svg.style.strokeWidth='1.45';
   path.setAttribute('stroke-width','2.1');
   svg.insertAdjacentHTML('beforeend','<g transform="translate(4 5) rotate(26)"><path fill="#e59845" d="M10 -1.7H19V1.7H10Z"/><rect width="13" height="6" y="-3" rx="1.5" fill="#ffce59"/><ellipse rx="2.1" ry="3.8" fill="#59c7da"/><path d="M19 -2.4V2.4"/></g>');
 }
 return svg;
}
function labelAction(element,label){
 const prefix=label.split(' ')[0];
 const key=actionIcons[label] || (strokes[prefix] && prefix);
 element.textContent=key===prefix?label.slice(prefix.length).trimStart():label;
 if(key)element.prepend(lineIcon(key));
}
for(const id of ['repeatCourse','setSail','again','hurt']){
 const el=document.getElementById(id);
 labelAction(el,el.textContent);
}
document.getElementById('advancedMenu').append(lineIcon('⚙'));
document.getElementById('reset').append(lineIcon('🔄'));
document.getElementById('spyglass').prepend(lineIcon('🔭'));
document.getElementById('fishingRod').innerHTML=`
<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <path d="M5 4V34q0 5 5 1M5 4Q8 12 15 8Q14 16 22 16Q21 23 29 24" stroke-width="1.9"/>
 <circle cx="5" cy="29" r="2.3" fill="#ff8555"/>
 <path d="M3 2C16 0 28 14 38 34Q39 38 34 38C25 20 15 5 3 5Q1 4 3 2Z" fill="#ed982c"/>
 <path d="M24 24L32 19L34 23L26 28Z" fill="#ffcf54"/>
 <circle cx="24" cy="27" r="4.2" fill="#ffb13c"/>
 <path d="M24 27L21 33L23 37"/>
</svg>`;
