function fairyPortrait(){
 const wing=`<g class="fairyWing" stroke="#ac4727">
  <path fill="#f16a39" d="M133 131Q154 93 171 82Q195 65 206 39Q216 68 201 87L215 76Q214 98 193 111L207 108Q192 135 162 135L173 141Q149 149 133 131Z"/>
  <path fill="#ffb331" stroke="#dc5d22" d="M138 131Q160 91 185 81L201 62Q196 86 178 101L201 91Q190 107 172 116L191 114Q169 134 138 131Z"/>
  <path fill="#fff1a0" stroke="none" d="M137 130L174 101L163 116L181 111Q168 126 137 130Z"/>
 </g>`;
 const eye=`<g fill="#462536" stroke="none">
  <ellipse rx="8.7" ry="12"/><path d="M-7-6Q-3-15 13-11Q10-7 6-7Z"/>
  <path fill="#b7663e" d="M-6 4Q0 8 6 4Q2 15-5 8Z"/>
  <circle fill="white" cx="-3" cy="-5" r="3.4"/><circle fill="#fff6ce" cx="4" cy="3" r="1.7"/>
 </g>`;
 return `<svg viewBox="0 0 220 216" role="img" aria-label="นางฟ้าผู้เล่าเรื่อง" stroke="#703839" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <ellipse fill="#b96b33" opacity=".16" stroke="none" cx="110" cy="208" rx="42" ry="4"/>
 ${wing}<g transform="translate(220 0) scale(-1 1)">${wing}</g>
 <path fill="#c5bbd9" d="M59 66Q44 101 58 117Q65 134 48 142Q52 151 64 148Q69 166 108 161Q154 170 160 149Q179 153 178 134Q167 139 166 121L166 74Z"/>
 <g fill="#ffbf44"><path d="M86 164L88 191Q92 209 101 194L109 166Z"/><path d="M113 163L117 195Q124 208 132 194L134 167Z"/></g>
 <path fill="#ae2740" d="M93 110L90 136Q81 152 62 166Q77 194 109 184Q147 196 159 167L130 137L123 110Z"/>
 <path fill="#f34a43" d="M91 136L68 163Q79 179 94 170Q107 185 125 170Q144 179 153 163L128 135Z"/>
 <path fill="#ff8860" stroke="none" d="M98 144L84 163L94 160L99 170L105 144Z"/>
 <path fill="#ffcf52" d="M90 131Q110 137 130 131L131 139Q110 146 89 139Z"/>
 <path fill="#ffdcba" d="M88 117Q75 126 58 118Q48 111 45 120Q41 130 57 131Q75 143 93 132M132 117Q146 134 158 127Q170 125 167 135Q155 151 126 132"/>
 <path fill="#fff7ef" d="M59 97Q37 86 52 55Q54 23 94 20Q113 3 139 23Q175 30 171 66Q192 92 166 112Q174 126 154 128Q158 116 145 110L77 107Q64 110 70 122Q46 119 59 97Z"/>
 <path fill="#ffddb9" d="M62 73Q53 119 106 122Q156 123 156 75L112 42Z"/>
 <path fill="#ddd9ec" d="M65 87Q43 54 87 42L124 33Q164 37 160 94Q138 88 123 59Q99 83 65 87Z"/>
 <path fill="#fffdf6" d="M56 79Q48 49 78 37Q101 17 139 37Q163 47 163 82Q138 72 128 47Q98 77 56 79Z"/>
 <path d="M70 67Q89 67 110 47M144 48Q143 56 155 67" fill="none" stroke="#e3daea" stroke-width="5"/>
 <path fill="#ffd04d" d="M79 22L96 31L108 9L121 31L139 20L132 42Q111 36 85 43Z"/>
 <path fill="#f54446" d="M108 23L116 33L108 42L100 33Z"/>
 <g fill="#ff9788" stroke="none"><ellipse cx="76" cy="101" rx="9" ry="5"/><ellipse cx="138" cy="101" rx="9" ry="5"/></g>
 <g class="fairyEyes"><g transform="translate(85 90) scale(-1 1)">${eye}</g><g transform="translate(129 90)">${eye}</g></g>
 <path class="fairySmile" fill="#fa7775" d="M100 103Q107 106 114 103Q107 117 100 103Z"/>
 <path fill="#ffc843" d="M110 117L114 124L122 125L116 131L117 138L110 135L103 138L104 131L98 125L106 124Z"/>
 <path d="M34 97L56 140" stroke-width="6"/><path d="M34 97L56 140" stroke="#ffca4c" stroke-width="3"/>
 <path fill="#fff080" stroke="#bb631e" d="M34 77L39 90L52 94L39 99L34 112L29 99L16 94L29 90Z"/>
 <circle cx="34" cy="94" r="4" fill="white" stroke="none"/>
 <ellipse cx="49" cy="122" rx="7" ry="8" fill="#ffdfba"/>
 </svg>`
}

function chestFairy(parent,mode='story'){
 const fairy=document.createElement('span');
 fairy.className='chestFairy';
 fairy.innerHTML=fairyPortrait()+'<span aria-hidden="true" class="fairyVoice"><i></i><i></i><i></i><i></i><i></i></span>';
 const row=document.createElement('div');
 row.className='fairyRow fairy-'+mode;
 const companion=mode==='gift'?parent.querySelector('.rewardCoin'):
   mode==='quiz'?parent.querySelector('.topic'):null;
 row.append(fairy);
 if(companion)row.append(companion);
 parent.prepend(row);
 return fairy
}
