// Shared portrait pieces. Coordinates are in a 300 x 300 viewBox.
const GuardianArt=(()=>{
 const ink='#321c35',ivory='#fff7de',gold='#ffbd32',rose='#ff798e';
 const p=(d,c='none',w=3)=>`<path d="${d}" fill="${c}" stroke-width="${w}"/>`;
 const e=(x,y,a,b,c,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke-width="${w}"/>`;
 const g=(s,t='',cls='')=>`<g transform="${t||'translate(0 0)'}" class="${cls}">${s}</g>`;
 const pair=s=>s+g(s,'translate(300 0) scale(-1 1)');
 const tube=(d,c,w)=>p(d,'none',w+5)+stroke(d,c,w);
 const stroke=(d,c,w)=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="${w}"/>`;
 function face(y,space,iris,halt){
  const eye=e(0,halt?4:0,18,halt?17:21,ivory,3)+e(4,2,12,16,iris,2)+e(6,1,8,12,ink)+e(9,-5,4,5,'white')+e(1,8,2,2,'white');
  const brow=p(halt?'M-24-26Q-12-25 19-8Q23-4 14-4Q-14-11-24-26Z':'M-21-21Q-6-41 14-26Q-5-30-21-21Z',ink,2);
  return pair(g(g(eye,'','guardBlink')+brow,'translate('+(150-space)+' '+y+')'))
 }
 function mouth(y,scale,halt){
  const s=halt?p('M-31 9Q0-9 31 9','none',5):p('M-32 0Q0 10 32 0Q0 54-32 0Z','#6c1f39')+p('M-14 17Q0 7 14 17Q0 30-14 17',rose,0)+p('M-24 3L-17 13L-12 5M24 3L17 13L12 5',ivory,1.5);
  return g(s,'translate(150 '+y+') scale('+scale+')')
 }
 function palm(c,pad){
  return g(p('M46 106L33 84L12 60Q4 45 18 48L32 59L22 21Q20 8 32 12L45 45L42 9Q43-3 55 4L60 43L65 14Q70 4 78 14L75 50L83 34Q94 26 96 40L89 81Q86 92 75 101L76 104Z',c,4)+e(61,70,20,17,pad)+p('M40 60Q53 55 61 65M41 95L77 91L82 104L44 110Z',gold,2.5),'translate(4 144)','guardStop')
 }
 function medusa(halt){
  const leaf='#207957',skin='#b3df78',shade='#459955';
  const snake=g(p('M-17 3Q-20-17 2-16Q24-17 24 1Q22 18 3 18Q-14 19-17 3Z',shade)+e(9,7,14,7,'#e2ee81')+e(3,-4,6,8,gold,2)+e(5,-4,3,6,ink)+e(7,-7,2,2,'white')+p('M10 8Q14 12 20 7','none',1.8),'','snakeNod');
  const locks=pair(tube('M106 226C-8 208 136 158 51 115Q7 96 45 74',leaf,32)+tube('M117 215Q42 243 44 177',shade,24)+g(snake,'translate(46 176)')+g(snake,'translate(47 69)'));
  return e(150,144,101,106,'#105047',3)+locks+tube('M144 94Q97 27 160 26',leaf,29)+g(snake,'translate(166 25)')+
   p('M128 186L122 218Q56 216 58 275Q150 303 242 275Q239 224 178 218L171 186',skin)+p('M124 206L153 231L178 219L173 190Z',shade,0)+
   p('M94 283Q127 240 206 224Q236 232 240 274Q175 296 94 283Z',leaf)+p('M121 286L195 232L166 286M204 238L217 276','none',2)+e(202,231,13,13,gold,3)+e(202,230,6,6,'#fff59b')+
   pair(p('M93 145L64 134Q65 161 93 168Z',skin)+e(81,179,10,17,gold,2)+e(81,177,5,11,ink))+
   p('M85 122C88 57 217 56 215 123Q215 185 150 207Q83 184 85 122Z',skin)+
   pair(p('M150 102Q112 60 83 130Q53 115 89 77Q131 50 150 102Z',leaf)+p('M91 96Q115 64 139 91Q117 81 91 96',shade,0)+e(105,163,6,4,shade)+e(96,155,3,3,shade))+
   face(139,31,'#e99816',halt)+p('M146 159L152 162L156 159','none',2)+mouth(171,.74,halt)+(halt?palm(skin,'#82c36e'):'')
 }
 function kraken(halt){
  const violet='#9c4ac4',light='#cf72dc';
  function arm(d,dots,w){
   return tube(d,violet,w)+dots.map(([x,y,r])=>e(x,y,r,r,'#ff99bb',1.7)+e(x,y,r*.54,r*.54,'#cf488b')).join('')
  }
  return pair(g(arm('M118 226C15 258 60 123 33 97C6 65 56 47 56 83',[[39,120,8],[42,146,9],[45,174,8]],29),'','guardCurl'))+
   e(150,215,95,62,'#58268a',3)+p('M86 176C2 53 121 14 150 20C245 14 269 126 214 176Q190 209 150 243Q101 205 86 176Z',violet)+
   pair(e(111,64,12,8,light)+e(92,82,6,5,light)+p('M78 139Q49 144 97 177L118 158Z',light,0))+
   e(141,44,18,10,light)+p('M100 47Q120 23 163 27Q129 29 100 47','#f5b6ed',0)+face(128,39,'#8238c4',halt)+mouth(160,1.22,halt)+
   pair(arm('M105 183C110 266 1 237 30 180Q43 156 60 176',[[36,205,8],[51,222,7],[74,220,6]],31)+
   arm('M132 207C136 270 67 229 62 273',[[77,260,8],[99,246,7],[119,237,6]],34)+p('M149 220Q154 256 125 272','none',4))+
   (halt?g(arm('M65 260Q22 221 40 172Q61 132 42 108',[[37,183,10],[49,160,9],[51,135,7],[45,115,6]],42),'','guardStop'):'')
 }
 function shark(halt){
  const blue='#287ac1',pale='#8fdcff';
  const teeth=Array.from({length:7},(_,i)=>{const x=96+i*18,y=169-1.3*(i-3)**2;return p('M'+(x-9)+' '+y+'l9 17 9-17Z',ivory,1.6)}).join('');
  return p('M105 84Q130 56 110 9Q167 26 186 82Z',blue,4)+p('M122 19Q156 54 159 76L177 76Q161 40 122 19',pale,0)+
   pair(p('M74 169Q12 178 13 263L93 216Z','#17578b'))+e(150,167,119,115,blue,4)+
   p('M55 164Q62 119 111 150Q150 127 189 150Q238 119 245 164Q239 265 150 282Q61 265 55 164Z','#d3edf4')+
   p('M72 162Q160 227 228 162Q217 239 150 261Q83 237 72 162',ivory,0)+
   p('M76 90Q132 35 211 80Q153 55 76 90',pale,0)+e(116,81,10,4,'#c1eeff')+e(135,76,5,3,'#c1eeff')+face(118,47,blue,halt)+
   pair(p('M124 146l5 5','none',4)+p('M43 155l7 19M43 173l8 16','none',2))+
   (halt?p('M80 189Q152 140 220 189Q150 206 80 189Z','#6c2439')+pair(p('M104 178L116 191L128 172Z',ivory,2)):
    p('M78 151Q150 186 222 151Q151 298 78 151Z','#692438')+p('M118 210Q150 188 182 210Q150 233 118 210',rose,0)+teeth)+
   (halt?g(p('M61 249Q5 216 18 110Q80 148 81 221Z',blue,4)+p('M25 131Q44 173 58 229Q22 210 25 131',pale,0),'','guardStop'):'')
 }
 function dragon(halt){
  const orange='#ff8726',red='#dc4333';
  return pair(g(p('M105 243Q91 162 18 155Q42 176 8 232Q53 201 49 261Q70 233 105 259Z',red)+p('M30 167Q47 175 49 249M36 173Q76 191 83 243','none',3),'','guardCurl'))+
   p('M102 155L45 269Q150 302 255 269L198 155Z',orange)+p('M119 178L101 281Q150 292 199 281L181 175Z','#ffcd65')+
   p('M112 222Q150 252 188 222M106 252Q150 278 194 252','none',2)+
   pair(p('M85 148L31 161L43 128L11 112Q50 78 91 101Z','#ffb539')+p('M39 129L78 121M30 114L78 121')+
    p('M91 95Q18 54 96 8Q59 54 118 63Z',gold)+p('M65 28L80 40M61 53L81 55M76 78L91 59','none',2))+
   p('M150 206C104 181 61 173 69 114Q70 43 150 48Q230 43 231 114C240 173 196 181 150 206Z',orange)+
   pair(p('M111 65Q81 73 79 111Q89 80 111 65','#ffcc62',0))+p('M149 79L114 41L142 48L133 15L165 45L181 34L171 66Z',red)+face(111,41,'#dc6524',halt)+
   e(150,161,60,36,'#ffbd51',3)+e(150,143,47,20,orange)+pair(p('M124 140l6 6','none',5)+e(90,145,6,4,'#ef532c'))+mouth(158,1.22,halt)+
   (halt?palm(orange,'#ffd36b'):'')
 }
 return (id,halt=false)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" aria-hidden="true"><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${[medusa,kraken,shark,dragon][id](halt)}</g></svg>`
})();
