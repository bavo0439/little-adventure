const QuizIcons=(()=>{
const parts=[
'<path fill="#ff9951" d="M35 51Q70 3 89 50Q70 96 35 51M35 51L9 29Q4 50 9 71Z"/><path d="M53 38Q45 50 53 62" stroke="white" stroke-width="6"/><circle cx="71" cy="46" r="4"/>',
'<path fill="#e99bc0" d="M30 38L16 60H84L70 38"/><path fill="#f59ac0" d="M27 67Q25 33 50 9Q75 33 73 67Z"/><path d="M32 67Q32 82 21 81M44 67L42 87M56 67L58 87M68 67Q68 82 79 81" stroke-width="7"/><circle cx="41" cy="52" r="3"/><circle cx="59" cy="52" r="3"/>',
'<g fill="#92dca6"><ellipse cx="33" cy="50" rx="13" ry="32"/><ellipse cx="61" cy="50" rx="12" ry="31"/><circle cx="79" cy="50" r="14"/></g><ellipse cx="43" cy="50" rx="31" ry="24" fill="#39ae83"/><path d="M31 50L38 39H50L56 50L50 61H38Z" fill="#bce495"/><circle cx="83" cy="47" r="2.5"/>',
'<path fill="#76c9de" d="M13 65Q15 38 44 35L59 20L56 36Q73 41 82 61L94 54L88 68L91 79L77 71Q63 49 50 59L57 74L38 62L11 72Q4 68 13 65Z"/><circle cx="27" cy="51" r="3"/>',
'<g fill="#acc3ec"><circle cx="24" cy="43" r="18"/><circle cx="76" cy="43" r="18"/><path d="M43 66Q20 61 26 36Q29 15 50 15Q71 15 74 36Q80 61 57 66V74Q57 92 36 84L39 74L43 75Z"/></g><circle cx="39" cy="46" r="3"/><circle cx="61" cy="46" r="3"/>',
'<path fill="#ffd24f" d="M14 58Q11 25 43 26L37 14L54 23L65 16L62 28Q90 35 85 62Q82 86 50 86Q18 86 14 58Z"/><circle cx="34" cy="50" r="3"/><circle cx="66" cy="50" r="3"/><path fill="#f79737" d="M41 60L50 55L59 60L50 66Z"/>',
'<path fill="#649deb" d="M10 56Q10 25 41 25Q67 25 71 55Q81 51 78 35L90 43L96 37Q96 81 45 81Q10 81 10 56Z"/><path d="M21 65Q40 73 51 63" stroke="white" stroke-width="6"/><circle cx="28" cy="49" r="4"/>',
'<rect x="10" y="10" width="80" height="80" rx="20" stroke-dasharray="6 8" stroke="#aa772d"/><path d="M38 39C38 21 70 24 62 42Q59 47 50 54V58M50 71V72" stroke-width="8" stroke="#976120"/>']
const shapes=new Map(Array.from('🐟🐙🐢🐬🐘🐥🐳❔').map((key,i)=>[key,parts[i]]));
const face='<circle cx="36" cy="56" r="3"/><circle cx="64" cy="56" r="3"/><path d="M46 65Q50 71 54 65"/>';
const leaf='<path d="M50 30Q49 6 73 10Q70 28 50 25" fill="#78c879"/>';
const cat='<path d="M16 43L17 13L36 28Q50 23 64 28L83 13L84 43C110 102 -10 102 16 43Z"/>';
const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
const add=(key,body)=>shapes.set(key,body);
add('🦀','<path d="M29 56L13 39M71 56L87 39M30 60L10 66M70 60L90 66M32 68L19 83M68 68L81 83" stroke-width="6"/><g fill="#fa7860"><path d="M23 40Q1 47 5 17L16 26L24 13Q41 30 23 40M77 40Q99 47 95 17L84 26L76 13Q59 30 77 40"/><ellipse cx="50" cy="57" rx="31" ry="21"/></g>'+face);
add('🐚','<path fill="#ffc2ae" d="M34 83L9 48Q1 30 21 27Q24 12 39 17Q50 5 61 17Q76 12 79 27Q99 30 91 48L66 83Z"/><path d="M26 36L42 72M50 28V72M74 36L58 72"/>');
add('🍍','<g transform="scale(2)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path fill="#68ab4b" stroke="#376437" d="M20 22Q13 16 10 8L21 13 22 2 28 12 37 5 33 16 42 15 30 25Z"/><rect x="9" y="18" width="32" height="30" rx="14" fill="#ffce44" stroke="#955519"/><path d="M11 29L27 47M16 22L36 43M24 19L40 36M10 36L26 19M15 43L35 22M23 47L39 29" stroke="#c17a19" fill="none"/></g>');
add('🥕','<g transform="scale(2)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path fill="#73be58" stroke="#386c37" d="M29 18Q23 0 32 4L34 11Q44 -3 45 6L39 13Q54 11 45 19L34 23Z"/><path fill="#ff9034" stroke="#ac481e" d="M5 46Q1 43 19 18C29 5 46 23 34 31Q12 47 5 46Z"/><path stroke="#c95a22" d="M18 21L24 26M25 37L21 33M10 34L14 37"/></g>');
add('🍎','<path fill="#fa666b" d="M50 31C-17 7 20 107 50 85C80 107 117 7 50 31Z"/><path d="M31 41L26 49" stroke="white" stroke-width="7"/>'+leaf);
add('🍌','<path fill="#ffdb55" d="M9 69Q65 74 64 22L61 11L71 8L76 21Q96 43 71 72Q39 99 9 76Z"/><path d="M30 77Q67 73 72 41"/>');
add('🍇',[[50,76],[38,55],[62,55],[26,35],[50,35],[74,35]].map(([x,y])=>dot(x,y,13,'#b090e6')).join('')+leaf);
add('🍓','<path fill="#fa6575" d="M50 91Q-20 22 50 22Q120 22 50 91Z"/><path fill="#71c674" d="M20 17L39 19L50 8L61 19L80 17L62 36L50 29L38 36Z"/><path stroke="#fff2b0" stroke-width="6" d="M34 46v2M50 48v2M66 46v2M50 65v2"/>');
add('🍊',dot(50,56,34,'#ffaa38')+leaf+'<path stroke="white" stroke-width="6" d="M29 51Q30 44 37 41"/>');
add('🌙','<path fill="#ffde71" d="M64 10C18 10 48 81 87 57C73 109 1 91 14 40Q23 6 64 10Z"/>');
add('⭐','<path fill="#ffd34c" d="M50 6L64 34L95 39L72 61L78 92L50 77L22 92L28 61L5 39L36 34Z"/>');
add('🌞',dot(50,50,27,'#ffc950')+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 50 50)" stroke-width="7" d="M50 6V14"/>').join(''));
add('🌈',['#eb6659','#f6b52f','#4fb58a','#6387de'].map((c,i)=>'<path stroke="'+c+'" stroke-width="10" d="M'+(8+i*10)+' 70a'+(42-i*10)+' '+(42-i*10)+' 0 0 1 '+(84-i*20)+' 0"/>').join(''));
Array.from('🔴🔵🟢🟡').forEach((k,i)=>add(k,dot(50,50,36,['#ed4347','#2876e3','#33b467','#ffdb36'][i])));
add('🐇','<path fill="white" d="M25 42C2 -8 41 -3 44 37H56C59 -3 98 -8 75 42C121 108 -21 108 25 42Z"/><path stroke="#ffa9b7" stroke-width="6" d="M28 18L33 32M72 18L67 32"/>'+face);
add('🐈','<g fill="#b7bfd8">'+cat+'</g>'+face+'<path d="M9 58L25 62M9 72L25 68M91 58L75 62M91 72L75 68"/>');
add('🐅',dot(23,28,14,'#ffad4a')+dot(77,28,14,'#ffad4a')+dot(50,54,36,'#ffad4a')+'<path stroke-width="7" d="M50 20V36M31 25L36 35M69 25L64 35M16 52L23 55M84 52L77 55"/>'+face);
add('🟫','<rect x="9" y="9" width="82" height="82" rx="14" fill="#c99463"/>');
add('💎','<path fill="#63d5ef" d="M7 38L24 16H76L93 38L50 86Z"/><path d="M7 38H93M50 86L32 38L50 16L68 38L50 86"/>');
Array.from('↑→↓←').forEach((k,i)=>add(k,'<path fill="#38b9ad" transform="rotate('+90*i+' 50 50)" d="M50 6L89 47H64V91H36V47H11Z"/>'));
// Detail variants share the outline of the reference. Saved keys include the edit.
const tusk='<path fill="#fff9da" stroke-width="3" d="M30 57Q32 69 21 78Q41 75 41 60Z"/>';
const tuskR='<g transform="translate(100 0) scale(-1 1)">'+tusk+'</g>';
const elephant=shapes.get('🐘');
add('🐘',elephant+tusk+tuskR);
add('🐘:left',elephant+tusk);
add('🐘:right',elephant+tuskR);
for(const key of Array.from('🐟🐢🐬🐳🍌🌙')){
 add(key+':flip','<g transform="translate(100 0) scale(-1 1)">'+shapes.get(key)+'</g>')
}
for(const key of Array.from('🍎🍇🍊'))add(key+':bare',shapes.get(key).replace(leaf,''));
add('🐟:plain',parts[0].replace(/<path d="M53[^>]+\/>/,''));
add('🐢:plain',parts[2].replace(/<path d="M31[^>]+\/>/,''));
add('🐈:plain',shapes.get('🐈').replace(/<path d="M9 58[^>]+\/>/,''));
add('🐅:plain',shapes.get('🐅').replace('M50 20V36',''));
add('🐇:plain',shapes.get('🐇').replace('M72 18L67 32',''));
add('🐚:plain',shapes.get('🐚').replace('M50 28V72',''));
add('🍓:plain',shapes.get('🍓').replace('M50 65v2',''));
add('🦀:plain',shapes.get('🦀').replace('M68 68L81 83',''));
add('🐙:plain',shapes.get('🐙').replace('M68 67Q68 82 79 81',''));
add('🌈:plain',shapes.get('🌈').replace(/<path [^>]+\/>$/,''));
add('🌞:plain',shapes.get('🌞').replace(/<path [^>]+\/>$/,''));
for(const key of Array.from('⭐🔴🔵🟢🟡🐥↑→↓←')){
 add(key+':dot',shapes.get(key)+dot(50,key==='🐥'?36:50,9,'white'))
}
function icon(key){
 if(!shapes.has(key))return document.createTextNode(key);
 const node=document.createElement('span');
 node.className='quizGlyph';
 node.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" stroke="#203d50" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">'+shapes.get(key)+'</svg>';
 node.setAttribute('role','img');
 node.setAttribute('aria-label',key);
 return node
}
return {icon,shape:key=>shapes.get(key)}
})();
