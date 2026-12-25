function objectArt(id){
 const {oval:o,path:p,frame,ink,cream,gold,white,dark}=Illustrations;
 const red='#ff6958',blue='#49b6d5',mint='#72c8a1',wood='#ba7042';
 const box=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const line=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
 const rod=(d,c,w)=>line(d,ink,w+5)+line(d,c,w);
 const wheel=x=>o(x,80,20,20,cream,6);
 const drawings={
 umbrella:()=>rod('M60 13V93Q60 113 43 102L40 96',gold,6)+p('M7 59Q14 16 60 16Q106 16 113 59Q93 48 81 60Q60 48 39 60Q26 48 7 59Z',red)+p('M39 60Q40 26 60 16Q80 26 81 60Q60 48 39 60','#ff9782'),
 bike:()=>wheel(29)+wheel(92)+rod('M29 80L46 51L77 51L58 80H29M58 80L40 39M92 80L73 30H84',red,4)+box(27,34,25,7,3,wood)+o(58,80,7,7,gold),
 clock:()=>o(60,60,50,50,red)+o(60,60,42,42,cream)+line('M60 23V28M60 92V97M23 60H28M92 60H97',ink,4)+line('M60 32V60L80 72',dark,6)+o(60,60,5,5,gold),
 pencil:()=>p('M12 108L20 78L85 13Q92 5 105 18Q115 28 106 34L41 99Z',gold)+p('M12 108L20 78L41 99Z',cream)+p('M12 108L16 94L26 104Z',ink)+p('M76 22L85 13Q92 5 105 18Q115 28 106 34L97 43Z',red)+line('M31 80L75 36',cream,5),
 scissors:()=>p('M36 82L92 10Q100 37 46 87Z','#a2c3cf')+p('M84 82L28 10Q20 37 74 87Z','#dceef4')+o(60,56,6,6,gold)+[34,86].map(x=>o(x,88,19,20,red)+o(x,88,10,11,white)).join(''),
 brush:()=>rod('M20 99L95 32',blue,14)+line('M75 47L93 31',cream,8)+[0,6,12,18,24].map(i=>rod('M'+(64+i)+' '+(53-i)+'l-14 -16',mint,4)).join(''),
 comb:()=>box(9,31,102,23,9,red)+Array.from({length:10},(_,i)=>box(12+i*10,50,6,39,3,gold)).join(''),
 key:()=>p('M54 47L69 61L25 106L10 106V86H21V75H32Z',gold)+o(79,38,28,28,gold)+o(81,36,12,12,cream),
 hat:()=>p('M19 76Q12 18 60 20Q108 18 101 76Z',red)+p('M60 21Q32 36 39 74M60 21Q88 36 81 74')+o(60,20,7,5,gold)+p('M20 74Q57 59 101 74Q87 111 9 90Z',blue),
 boot:()=>p('M33 16H90L88 98H12Q6 66 36 61Z',gold)+box(26,11,70,16,6,red)+box(10,92,80,13,5,red)+p('M63 36Q42 60 63 63Q84 60 63 36',blue),
 spoon:()=>rod('M19 102L72 50','#87c7d9',15)+'<ellipse transform="rotate(42 79 38)" cx="79" cy="38" rx="23" ry="31" fill="#bfe3ed"/>'+line('M67 41Q71 30 82 26',white,5),
 cup:()=>o(88,58,23,24,blue)+o(88,58,13,14,white)+p('M15 32H86L82 89Q55 109 20 89Z',blue)+o(50,32,36,10,cream)+o(50,68,11,11,gold),
 ball:()=>o(60,60,49,49,gold)+p('M36 18Q86 34 81 104Q68 110 55 109Q60 54 19 32Z',red)+p('M68 12Q97 22 101 85Q115 54 100 34Q89 17 68 12Z',blue)+o(33,47,7,10,cream,0),
 book:()=>p('M60 34Q34 16 8 25V93Q34 85 60 103Q86 85 112 93V25Q86 16 60 34Z',red)+p('M60 27Q36 11 14 17V83Q37 79 60 95Q83 79 106 83V17Q84 11 60 27Z',cream)+p('M60 27V95M24 34L49 40M24 49L49 55M24 64L49 70M71 40L96 34M71 55L96 49M71 70L96 64'),
 bell:()=>o(60,22,12,12,red)+o(60,90,13,13,wood)+p('M15 84Q30 72 30 51C30 9 90 9 90 51Q90 72 105 84Z',gold)+box(12,81,96,12,6,'#ffdb63')+line('M42 54Q42 37 55 35',cream,5),
 torch:()=>rod('M25 94L70 49',blue,27)+p('M46 43L62 13L107 58L77 75Z',red)+p('M59 15L71 6L115 50L105 61Z',gold)+o(47,72,6,6,red),
 bag:()=>box(41,8,38,33,12,blue)+box(12,54,96,43,12,gold)+box(21,21,78,87,22,red)+box(32,61,56,38,10,blue)+p('M33 74H87M71 75V82')+box(47,35,26,14,4,cream),
 kite:()=>p('M59 78Q102 91 64 100Q54 108 90 112')+p('M60 6L104 36L60 82L16 36Z',red)+p('M60 6V36H16Z',gold)+p('M60 36H104L60 82Z',blue)+p('M74 80L93 94V81L74 94Z',mint),
 drum:()=>p('M13 52V91Q60 117 107 91V52Z',red)+line('M16 59L30 94L44 65L60 97L76 65L90 94L104 59',gold,5)+o(60,52,47,14,cream)+rod('M18 11L52 49',wood,5)+rod('M102 11L68 49',wood,5)+o(52,49,7,7,gold)+o(68,49,7,7,gold),
 camera:()=>box(18,24,21,15,4,red)+box(46,17,38,24,5,dark)+box(7,32,106,66,12,blue)+box(15,41,17,10,3,cream)+o(64,65,28,28,cream)+o(64,65,21,21,dark)+o(57,58,7,7,white,0)
 };
 return '<svg viewBox="0 0 120 120" aria-hidden="true">'+frame(drawings[id]())+'</svg>';
}
