// SVG parts in a shared 120 x 120 coordinate system.
const Illustrations = (() => {
 const ink='#492916',cream='#fff1d3',pink='#ff9b88',gold='#ffb638',white='#fffaf0',dark='#384051';
 const oval=(x,y,r,h,color,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+color+'" stroke-width="'+w+'"/>';
 const path=(d,c='none',w=3)=>'<path d="'+d+'" fill="'+c+'" stroke-width="'+w+'"/>';
 const pair=s=>s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>';
 const group=(cls,s)=>'<g class="'+cls+'">'+s+'</g>';
 const frame=s=>'<g stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>';
 const palette={elephant:'#9bb8ca',turtle:'#afd875',lion:'#ffbf54',panda:white,koala:'#a5aebe',cat:'#faca80',dog:'#d89047',pig:'#ffaeb2',cow:white,fox:'#ff9038',frog:'#9ddc64',duck:white,penguin:dark};
 // Shared parts for the non-mammalian silhouettes and flying/swimming animals.
 function special(id){
  const o=oval,p=path,b=pair,sky='#80cde8',mint='#77cc93',red='#f66248',lilac='#af91dc',sea='#4885bc',ice='#baf2ee';
  const wig=s=>group('petEars',s);
  const dot=(x,y,r,c=white)=>o(x,y,r,r,c,0);
  const eye=(x,y,r=6)=>o(x,y,r,r+1,ink,0)+dot(x+1.6,y-2,r*.39);
  const face=(x,y,d=15,r=6)=>o(x-d-5,y+9,5,3,pink,0)+o(x+d+5,y+9,5,3,pink,0)+
   group('petEyes',eye(x-d,y,r)+eye(x+d,y,r))+p('M'+(x-5)+' '+(y+6)+'q5 7 10 0','none',2.5);
  const feet=b(o(45,102,11,7,gold));
  const feelers=wig(b(p('M53 43Q52 23 39 16')+o(39,16,4,4,gold)));
  const fin=(c)=>group('petTail',p('M84 64Q90 36 116 38Q116 54 105 61Q120 68 114 84Q92 83 84 64Z',c));
  const line=(d,c,w)=>p(d,'none',w+5)+p(d,'none',w).replace('<path ','<path stroke="'+c+'" ');
  switch(id){
   case 'bat':return b(p('M44 62Q28 36 4 48Q18 59 9 81Q24 72 28 94Q36 83 48 99Z','#7761a3')+p('M40 66Q24 59 10 76M40 66Q30 71 28 90','none',2))+
    o(60,82,22,25,dark)+o(60,90,12,13,lilac,0)+wig(b(p('M30 47Q17 -9 52 36Z',dark)+p('M34 38L30 23L45 37Z',pink,0)))+
    o(60,55,36,27,'#9384bc')+b(p('M51 64L54 73L57 65Z',white,1.6))+face(60,53,16)+o(60,58,4,3,ink,0);
   case 'chicken':return feet+p('M79 76C103 34 122 57 103 73Q125 86 85 94Z','#388f85')+
    o(60,80,32,23,white)+b(p('M36 70Q15 72 25 96Q45 95 46 78','#ffcc72'))+
    wig(p('M41 33C24 18 42 8 50 18C50 0 72 2 68 20C89 5 94 32 74 36Z',red))+
    o(60,53,37,28,white)+o(60,73,7,10,red)+face(60,51,17)+p('M49 61Q60 51 71 61L60 70Z',gold);
   case 'owl':return feet+o(60,76,36,30,'#bd7549')+o(60,80,24,23,cream,0)+
    b(p('M32 60Q7 75 26 99Q40 94 40 70Z','#965338')+p('M46 85l4 4 4-4','none',2))+
    p('M20 45L19 14L40 24Q60 17 80 24L101 14L100 45Q111 79 60 80Q9 79 20 45Z','#da9350')+
    b(o(40,50,20,21,cream,1.8))+group('petEyes',b(eye(41,50,10)))+p('M52 61L60 56L68 61L60 71Z',gold);
   case 'whale':return fin(sea)+wig(p('M48 31C43 14 22 23 30 11Q40 3 50 22Q60 0 69 11C78 22 56 15 54 31',sky,0))+
    p('M7 65C7 19 77 11 88 55L98 65C96 109 8 117 7 65Z',sea)+
    p('M10 76Q46 96 94 75C79 104 23 109 10 76',ice,0)+p('M59 81Q82 75 77 97Q61 96 59 81',sky,2)+
    o(31,40,9,4,sky,0)+face(41,63,18);
   case 'dolphin':return fin('#55b2cc')+p('M47 39Q60 13 83 20Q72 29 77 47',sky)+
    p('M19 59C22 21 84 21 99 66Q72 101 28 84L6 79Q-3 66 19 59Z',sky)+
    p('M6 74Q53 81 96 64Q69 99 29 82L7 78Z',white,0)+p('M9 73Q25 78 35 71M58 73Q80 68 74 94Q57 89 58 73',sky,2.4)+
    group('petEyes',eye(36,55,7))+o(44,66,6,3,pink,0);
   case 'shark':return fin('#7598b3')+p('M36 42L68 10Q77 22 74 47','#7598b3')+
    p('M5 65Q31 8 99 62Q78 106 24 87Z','#89abc6')+p('M9 69Q50 52 96 63Q76 103 25 85Z',white,0)+
    p('M21 69Q44 73 62 66Q41 102 21 69Z',ink)+p('M26 71L32 77L36 72L42 78L47 71L51 75L57 69',white,0)+
    p('M68 52l-2 9M74 54l-2 8M65 78L83 93L81 76','#7598b3',2)+group('petEyes',eye(38,52))+o(49,60,5,3,pink,0);
   case 'clownfish':return fin('#ff8534')+p('M34 36Q46 6 79 21L82 48M38 87Q53 110 78 95L80 74','#ff8534')+
    o(50,60,44,33,'#ff8534')+p('M37 29Q46 26 54 28Q39 59 55 92L38 92Q25 62 37 29ZM74 33Q86 40 87 45Q82 60 88 76L76 86Q66 59 74 33Z',white,2.5)+
    p('M53 62Q73 51 67 75Q56 73 53 62',gold,2)+group('petEyes',eye(21,54))+o(25,66,5,3,pink,0)+p('M11 69q5 7 10 0');
   case 'eel':return line('M43 62C-5 109 98 118 103 68','#b29854',20)+
    p('M92 71Q87 55 110 40Q118 70 111 78','#b29854')+o(44,46,34,25,'#cfb671')+p('M66 60Q81 55 79 74Q64 74 66 60',gold,2)+
    face(42,43,14)+dot(43,30,3,cream)+dot(52,32,2,cream);
   case 'butterfly':return wig(b(p('M57 65C13 -9 -19 30 23 68C-3 115 49 119 58 77Z',lilac)+
    p('M45 61Q6 13 16 48Q22 66 45 61',pink,0)+dot(26,48,6)+o(32,83,11,12,gold,2)+dot(32,83,5,'#cf5984')))+
    o(60,79,10,23,gold)+p('M52 82H68M54 91H66','none',2)+feelers+o(60,52,23,21,cream)+face(60,50,10,4.7);
   case 'bee':return wig(b(p('M60 54C-2 66 20 -8 54 33Z',ice)))+p('M57 99L60 112L65 98Z',ink)+
    o(60,76,29,28,gold)+p('M33 79Q60 89 87 79L84 89Q60 97 36 89Z',dark,0)+
    b(p('M35 67Q20 57 14 68M32 78L20 82L18 90M44 90L33 101','none',4))+feelers+o(60,53,32,25,gold)+face(60,51);
   case 'dragonfly':return wig(b(p('M57 54C6 8 -20 56 18 58L57 59C-20 58 0 111 57 67Z',ice)+p('M16 49L50 56M19 78L47 64','none',1.5)))+
    p('M49 57Q60 172 71 57Z','#32b7a4')+p('M53 75H67M55 86H65M56 96H64','none',2)+
    o(60,45,25,21,mint)+b(o(43,37,15,16,ice))+group('petEyes',b(eye(43,37,8)))+p('M54 53q6 8 12 0');
   case 'octopus':return b(['M35 70Q10 92 10 66','M39 73Q23 106 14 89','M45 76Q38 115 26 102','M53 79Q58 118 44 108'].map(d=>line(d,'#f193ae',9)).join(''))+
    o(60,51,42,38,'#f193ae')+dot(37,32,5)+dot(48,25,3)+face(60,53,19)+o(60,66,8,7,'#df6282',2)+dot(60,66,3,ink);
   case 'crab':return b(p('M33 73L11 75L5 82M34 82L16 88L12 96M39 89L26 99V106M48 92L40 107V111','none',4)+
    p('M29 73L18 51','none',7))+wig(b(p('M13 22L21 38L31 27C48 59 9 73 5 46Q2 29 13 22Z',red)+dot(11,41,3)))+
    o(60,73,36,25,red)+b(o(45,49,12,14,white))+group('petEyes',b(eye(45,49)))+b(o(38,70,6,3,cream,0))+p('M53 71q7 10 14 0');
   case 'spider':return b(line('M42 56L23 32L10 47M36 61L14 53L5 71M35 68L14 77L13 92M39 73L27 93L31 105','#9065a5',4))+
    o(60,42,30,29,dark)+b(dot(50,25,5,lilac))+o(60,66,34,28,'#ac91cb')+b(dot(54,49,3,ink))+face(60,63,15,7);
   case 'snail':return o(74,60,36,37,'#e69652')+p('M45 80C113 117 123 21 68 37C33 47 63 95 85 70Q97 48 74 53Q65 57 75 64','none',3)+
    p('M13 59C10 101 30 109 68 105Q116 103 113 90C48 103 57 77 54 58Z','#b7d86b')+
    wig(bothStalks())+o(33,60,26,21,'#b7d86b')+p('M26 60q6 9 13 0')+o(17,61,5,3,pink,0)+o(48,61,5,3,pink,0);
   case 'snake':return o(67,92,46,15,'#509f66')+o(62,82,37,12,mint)+
    line('M39 53Q18 86 49 91H76',mint,17)+o(43,42,35,26,mint)+b(dot(49,29,3,cream))+face(43,40,16)+
    p('M43 51V66l-5 5M43 66l5 5','none',3).replace('<path ','<path stroke="#d32e4f" ');
   case 'crocodile':return p('M46 81L59 57L68 66L78 54L87 68L104 60L102 71L116 68Q106 103 43 99Z','#559b55')+
    o(50,83,27,20,mint)+b(o(39,99,11,7,mint))+o(56,49,32,28,mint)+
    o(38,65,34,16,'#bcdc76')+p('M7 68Q40 75 68 64M18 70l5 9 5-8M44 70l6 9 4-10',white,2)+
    dot(15,61,2,ink)+dot(26,61,2,ink)+group('petEyes',eye(43,40)+eye(68,40))+o(76,53,6,3,pink,0);
   default:throw Error('Missing animal '+id)
  }
  function bothStalks(){
   return p('M23 48L14 27M41 48L50 27','none',5)+o(14,26,10,11,white)+o(50,26,10,11,white)+group('petEyes',eye(14,26,5)+eye(50,26,5))
  }
 }
 function animal(id){
  if(!palette[id])return frame(special(id));
  const c=palette[id],is=(...names)=>names.includes(id);
  let ears=pair(oval(31,33,13,13,c)+oval(31,33,7,7,pink,0)),back='',face='',nose='',tail='';
  const point=pair(path('M23 50L21 14Q21 9 28 13L53 31Z',c)+path('M26 35L26 19L41 32Z',pink,0));
  if(id==='elephant'){
   ears=pair(oval(23,54,20,26,c)+oval(22,54,13,17,cream,0));
   nose=path('M52 61C48 97 87 93 83 70Q77 65 74 71Q70 83 67 61',c)+path('M54 68L60 68M57 74L62 73','none',1.5);
  }
  if(id==='lion')back=path('M20 86Q0 75 13 58Q-1 38 22 32Q24 9 45 17Q59 -2 75 17Q97 9 98 32Q121 38 107 58Q120 75 100 86Q94 107 60 91Q26 107 20 86Z','#c2632d');
  if(id==='panda'){
   ears=pair(oval(30,32,15,15,dark));
   face=pair(oval(42,55,13,14,dark,0));
  }
  if(id==='koala'){
   ears=pair(oval(24,39,20,19,c)+oval(23,39,13,13,cream,0));
   nose=oval(60,59,8,11,dark)+path('M54 72Q60 79 66 72');
  }
  if(is('cat','fox','pig'))ears=point;
  if(id==='cat')face=pair(path('M30 63L10 59M30 68L11 72','none',2));
  if(id==='fox')tail=path('M44 109Q3 116 5 57Q39 63 44 109Z',c)+path('M5 57Q26 60 31 76L20 72L19 83L9 81Z',cream,0);
  if(id==='dog')ears=pair(path('M42 25Q15 15 6 57Q1 82 32 66Z','#8f502c'));
  if(id==='pig')nose=oval(60,66,14,9,'#ff7984')+pair(oval(55,66,2,3,ink,0));
  if(id==='cow'){
   ears=pair(path('M40 36Q15 17 5 32Q14 50 40 36Z',dark)+path('M34 31Q25 26 34 12L45 29Z',cream));
   face=path('M23 47Q30 25 54 26Q64 44 42 58Q25 65 23 47',dark,0);
   nose=oval(60,68,19,10,'#ffbaaa')+pair(oval(54,65,2,2,ink,0))+path('M55 71Q60 76 65 71','none',2);
  }
  if(is('turtle','duck','penguin','frog'))ears='';
  if(id==='frog'){
   ears=pair(oval(39,32,18,18,c));
   face=pair(oval(39,32,16,16,c,0)+oval(39,33,12,12,white,0)+oval(55,54,1.5,2,ink,0));
  }
  if(id==='penguin')face=pair(oval(46,57,21,22,white,0));
  if(is('duck','penguin'))nose=id==='duck'?path('M40 68Q60 51 80 68Q60 86 40 68Z',gold)+path('M44 68H76','none',1.5):path('M50 64L60 60L70 64L60 73Z','#ff9433');
  const paw=is('duck','penguin')?gold:id==='panda'?dark:c;
  let body=oval(60,88,28,25,c)+oval(60,94,17,17,cream,0)+pair(oval(37,104,14,10,paw)+oval(47,92,8,12,paw));
  if(id==='turtle')body=pair(oval(32,104,11,9,c))+path('M17 99Q18 61 60 61Q102 61 103 99Q60 115 17 99Z','#469b78')+path('M38 103L44 83H76L82 103M44 83L30 75M76 83L90 75');
  const eyes=pair(oval(42,54,7,8,ink,0)+oval(44,51,2.8,2.8,'white',0));
  const gaze=id==='frog'?pair(oval(39,33,7,8,ink,0)+oval(41,30,3,3,white,0)):eyes;
  const mouth=path('M53 67Q60 72 67 67Q66 82 57 76Q54 74 53 67',pink,2.3);
  if(!nose)nose=(is('turtle','frog')?'':path('M55 62Q60 59 65 62L60 66Z',ink,1))+mouth;
  const head=oval(60,54,40,29,c)+(is('frog','penguin','cow','pig','elephant','koala','turtle')?'':oval(60,70,24,11,cream,0))+face+
   pair(oval(32,65,6,3.5,pink,0))+group('petEyes',gaze)+nose;
  return frame(group('petTail',tail)+back+body+group('petHead',group('petEars',ears)+head));
 }
 return {animal,oval,path,group,frame,ink,cream,pink,gold,white,dark};
})();

function animalClueArt(id){
 return '<svg role="img" aria-label="สัตว์ประจำเกาะถัดไป" viewBox="0 0 120 120">'+Illustrations.animal(id)+'</svg>'
}
