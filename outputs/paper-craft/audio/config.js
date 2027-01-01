// speechPauseMs เวลาพักเสียง (มิลลิวินาที) แยกตามจุลภาค ช่องว่างสองตัว และช่องว่างหนึ่งตัวตามลำดับ เพิ่มค่าใดจะหยุดนานขึ้นเมื่อเจอตัวคั่นนั้น
const speechPauseMs=Object.freeze({',':500,'  ':400,' ':300})
// SpeechConfig คุมเสียงอ่าน ความเร็วและความสูงเสียงเป็นอัตราส่วน โดย 1 คือค่าปกติของระบบ
const SpeechConfig=Object.freeze({
 // firstPauseMs เว้นหลังคำถามก่อนตัวเลือกแรก labelMs เว้นหลังชื่อ ก ข ค ง ก่อนอ่านเนื้อหา (นอก iPad) choiceMs เว้นหลังเนื้อหาตัวเลือกก่อนเริ่มป้ายถัดไป (มิลลิวินาที) เพิ่มแล้วจังหวะนั้นห่างขึ้น
 // choicePauseMinMs ระยะเว้นขั้นต่ำหลังคำถามและระหว่างแต่ละตัวเลือกทุกอุปกรณ์รวม iPad (มิลลิวินาที) เพิ่มแล้วบังคับช่วงพักหลังจบเสียงให้นานขึ้น ลดแล้วอนุญาตให้เว้นสั้นลง
 firstPauseMs:2000,labelMs:250,choiceMs:550,choicePauseMinMs:500,
 // choiceLabels คำอ่านตัวเลือก ก ข ค ง ตามลำดับ (ไม่มีหน่วย) ใช้ 'งองู' ติดกันเพื่อให้ระบบเสียงไทยอ่านชัดและไม่แยกเสียง เปลี่ยนแล้วทุกโจทย์ที่ใช้ speak() จะอ่านตาม
 choiceLabels:Object.freeze(['กอ','ขอ','คอ','งองู']),
 // language รหัสภาษาที่ส่งให้ระบบอ่าน การค้นหาเสียงในเกมยังเลือกเสียงไทย rate เพิ่มแล้วอ่านเร็วขึ้น
 // fairyPitch เพิ่มแล้วเสียงนางฟ้าสูงขึ้น ส่วน excitedPitch และ excitedRate ใช้แทนความสูงและความเร็วปกติในโหมดตื่นเต้น
 language:'th-TH',rate:.88,fairyPitch:1.12,excitedPitch:1.22,excitedRate:1.04,
 // checkMs ช่วงตรวจสถานะเสียง (มิลลิวินาทีต่อรอบ) เพิ่มแล้วตรวจห่างขึ้นและเวลารอจริงนานขึ้น
 // startTicks จำนวนรอบที่รอให้เริ่มพูด minTicks จำนวนรอบขั้นต่ำของเพดานเวลาพูด เพิ่มแล้วรอนานขึ้นก่อนยกเลิกเสียงค้าง
 // ticksPerCharacter จำนวนรอบที่เผื่อต่ออักขระ เพิ่มแล้วข้อความยาวได้เวลาพูดมากขึ้นก่อนระบบหยุดรอ
 checkMs:500,startTicks:12,minTicks:18,ticksPerCharacter:.6,
 // ipadNarrationTicksPerCharacter จำนวนรอบตรวจต่ออักขระที่เหลือเมื่อ iPad ไม่แจ้งจบเสียงและมีขั้นตอนรออยู่หรืออ่านตัวเลือก (หีบ ทิศทางไล่เรือ กลับจากตกปลา โจทย์มีตัวเลือก) เพิ่มแล้วรอนานขึ้น ลดแล้วไปต่อเร็วขึ้น ขั้นต่ำ startTicks รอบสำหรับข้อความหลัก
 // ipadChoiceMinTicks จำนวนรอบตรวจขั้นต่ำต่อหนึ่งตัวเลือกบน iPad เมื่อไม่แจ้งจบเสียง (รอบ, รอบละ checkMs มิลลิวินาที) เพิ่มแล้วรอแต่ละตัวเลือกนานขึ้น ลดแล้วไปตัวเลือกถัดไปเร็วขึ้น
 ipadNarrationTicksPerCharacter:.3,ipadChoiceMinTicks:6
});
// ตัวคูณเสียงชนวนทั้งไฟล์จริงและเสียงสำรอง (ไม่มีหน่วย) 1 คือระดับเดิม ลดแล้วเบาลง เพิ่มแล้วดังขึ้น
const navalFuseGain=0.5;
// SoundMixConfig คุมสมดุลความดังรายเสียง (หน่วย dB), master limiter และ ducking ระหว่างเสียงอ่าน TTS
const SoundMixConfig=Object.freeze({
 navalFuseGain,
 // trimDb ค่าปรับความดังรายเสียงใน SoundArt.render (เดซิเบล dB) ค่าบวกทำให้ดังขึ้น ค่าลบทำให้เบาลง เสียงที่ไม่อยู่ในตารางใช้ 0 dB
 trimDb:Object.freeze({
  // navalFuse เสียงชนวนสำรอง ใช้ฐาน -4.5 dB บวกตัวคูณที่แปลงเป็น dB เพิ่มแล้วดังขึ้น ลดแล้วเบาลง
  navalFuse:-4.5+20*Math.log10(navalFuseGain),
  hookSplash:-4,diveBoard:-3.5,buzzer:-2,
  fishEntry:4,shipBell:3.5,shopPenalty:3.5,
  cannonRepair:3,navyHorn:3,correct:3,
  mazeBump:2.5,mazeDeadEnd:2.5,castWhistle:2.5,fishEscape:2.5,defeat:2.5,
  spyglassFind:2,timerTick:2,mazeReset:1.5
 }),
 // limiter คุม WaveShaperNode แบบโปร่งใสท้ายระบบ (ไม่มีการเร่งเสียงอัตโนมัติ)
 // knee ระดับสัญญาณที่ยังผ่านตรง 1:1 (สัดส่วน 0–1 ไม่มีหน่วย, 0.85 ≈ -1.4 dBFS) ลดแล้วเริ่มบีบยอดเร็วขึ้น
 // ceiling เพดานยอดสูงสุดที่อนุญาต (สัดส่วน 0–1 ไม่มีหน่วย, 0.98 ≈ -0.18 dBFS) กันยอดรวมทะลุ 0 dBFS เมื่อหลายเสียงซ้อน
 limiter:Object.freeze({knee:.85,ceiling:.98}),
 // ducking คุมการลดเสียง SFX ชั่วคราวเมื่อมีเสียงพูด TTS
 // gain อัตราคูณความดังขณะพูด TTS ทั่วไป (สัดส่วน 0–1 ไม่มีหน่วย, 0.316 ≈ -10 dB) ลดแล้ว SFX เบาลงขณะพูดมากขึ้น
 // questionGain อัตราคูณความดังขณะอ่านโจทย์จริง (สัดส่วน 0–1 ไม่มีหน่วย, 0.0001 ≈ เงียบสนิท) เพื่อไม่ให้เสียงเดิมทับต้นโจทย์
 // attackSec / questionAttackSec / releaseSec ค่าคงที่เวลา (วินาที) สำหรับลด เฟดเงียบโจทย์ และคืนความดัง เพิ่มแล้วเปลี่ยนช้าลง
 ducking:Object.freeze({gain:.316,questionGain:.0001,attackSec:.03,questionAttackSec:.025,releaseSec:.12}),
 // queue คุมระยะเว้นจัดคิวเสียงไม่ให้ซ้อนกัน (มิลลิวินาที) เพิ่มแล้วเว้นช่วงห่างขึ้น ตั้งเป็นศูนย์จะเล่นทันที
 queue:Object.freeze({
  afterWrongMs:850,
  afterCorrectMs:1150,
  afterChestAnswerMs:1150,
  afterCoinMs:750,
  afterMazeChestMs:500,
  afterImpactMs:650
 }),
 // navySinking คุมโครงสร้างเวลาและพารามิเตอร์เสียงเรือราชนาวีจม (10 วินาทีตาม NavalConfig.sinkingMs)
 // blastEndSec จุดสิ้นสุดหางระเบิดทุ้มก้อง (วินาที, 4.2s ให้หางลูกท้ายจางนุ่มเข้าช่วงไม้แตก)
 // fireStartSec จุดเริ่มไม้แตกเปรี๊ยะและสะเก็ดไฟ (วินาที, 3.0s) waterStartSec จุดเริ่มน้ำทะลักกลั้วกลุก (วินาที, 5.0s)
 // bubbleStartSec จุดเริ่มกลุ่มฟองอากาศใต้น้ำ (วินาที, 7.0s) endFadeSec จุดเงียบสนิทก่อนจบเพื่อไม่ทับ victory (วินาที)
 // boomPlan คุมการสุ่มระเบิดหนัก 4–5 ลูกด้วย RNG แยกจากกติกาเกม ไม่ถี่เป็นชุดและไม่ห่างเท่ากัน
 //   minCount / maxCount จำนวนลูกระเบิด (ลูก) minGapSec / maxGapSec ระยะห่างระหว่างลูก (วินาที)
 //   lastMaxSec เวลามากสุดของลูกสุดท้าย (วินาที) minSpreadSec ผลต่างขั้นต่ำระหว่างช่วงห่างสั้นสุดกับยาวสุด (วินาที)
 //   ampMin / ampMax ช่วงความแรง (ไม่มีหน่วย 0–1) echoMinSec / echoMaxSec ช่วงดีเลย์เสียงก้อง (วินาที)
 // timberSnaps ตารางไม้แห้งแตกเสี้ยนหลายเสี้ยวและไม้ลั่นสั้นไม่เป็นโน้ต
 //   [เวลาเริ่ม(วินาที), ช่วงแตกเสี้ยน(มิลลิวินาที 20–100), จำนวนเสี้ยน(ไม่มีหน่วย), ความแรง(ไม่มีหน่วย 0–1)]
 // emberPops ตารางสะเก็ดไฟเปรี๊ยะสั้น [เวลาเริ่ม(วินาที), ความแรง(ไม่มีหน่วย 0–1)]
 // waterMass ความแรงกระแสน้ำมวลหนักไหลต่อเนื่องช่วง 5–7.6s (ไม่มีหน่วย 0–1)
 // waterGlugs ตารางเสียงน้ำกลั้วกลุกและฟองใหญ่แทรกตั้งแต่น้ำเริ่ม [เวลาเริ่ม(วินาที), ความถี่ตั้งต้น(เฮิรตซ์), ความยาว(วินาที), ความแรง(ไม่มีหน่วย 0–1)]
 // waterDrops ตารางหยดน้ำและน้ำกระเซ็นไม่สม่ำเสมอช่วงน้ำทะลัก [เวลาเริ่ม(วินาที), ความถี่หยด(เฮิรตซ์), ความแรง(ไม่มีหน่วย 0–1)]
 // bubbles ตารางฟองอากาศเป็นกลุ่มหลายขนาด [เวลาเริ่ม(วินาที), ความถี่ตั้งต้น(เฮิรตซ์), ความยาว(วินาที), ความแรง(ไม่มีหน่วย 0–1)]
 navySinking:Object.freeze({
  blastEndSec:4.2,
  fireStartSec:3.0,
  fireEndSec:5.3,
  waterStartSec:5.0,
  waterEndSec:7.6,
  bubbleStartSec:7.0,
  endFadeSec:9.85,
  waterMass:.86,
  boomPlan:Object.freeze({
   minCount:4,maxCount:5,
   minGapSec:.48,maxGapSec:1.25,
   lastMaxSec:3.35,minSpreadSec:.22,
   ampMin:.78,ampMax:1.0,
   echoMinSec:.20,echoMaxSec:.36
  }),
  // ไฟโหมแต่ละระลอก [เวลาเริ่มจากเรือเริ่มจม (วินาที) เพิ่มแล้วมาช้า,
  // เวลาถึงจุดดังสุด (วินาที) เพิ่มแล้วโหมช้าลง, ระยะรวม (วินาที) เพิ่มแล้วหางยาว,
  // ความแรง (ไม่มีหน่วย) เพิ่มแล้วดังขึ้น] ลดค่าให้ผลตรงข้าม
  flareUps:Object.freeze([
   Object.freeze([3.03,.115,.81,.92]),
   Object.freeze([3.58,.075,.48,.58]),
   Object.freeze([3.89,.16,.89,1]),
   Object.freeze([4.54,.092,.46,.71])
  ]),
  // ตัวคูณเสียงเสี้ยนไม้และสะเก็ดไฟ (ไม่มีหน่วย) ลดให้เสียงคลิกเบาลง เพิ่มให้แตกเปรี๊ยะเด่นขึ้น
  crackGain:.37,
  timberSnaps:Object.freeze([
   Object.freeze([3.06,68,5,.92]),
   Object.freeze([3.46,38,3,.68]),
   Object.freeze([3.84,88,6,.96]),
   Object.freeze([4.31,52,4,.84]),
   Object.freeze([4.76,76,5,.78])
  ]),
  emberPops:Object.freeze([
   Object.freeze([3.22,.44]),Object.freeze([3.31,.30]),Object.freeze([3.66,.38]),
   Object.freeze([4.08,.48]),Object.freeze([4.17,.34]),Object.freeze([4.56,.42]),
   Object.freeze([4.64,.30]),Object.freeze([4.98,.34]),Object.freeze([5.09,.28])
  ]),
  waterGlugs:Object.freeze([
   Object.freeze([5.08,125,.095,.62]),Object.freeze([5.20,148,.075,.48]),
   Object.freeze([5.48,108,.135,.72]),Object.freeze([5.79,136,.088,.56]),
   Object.freeze([5.91,116,.115,.66]),Object.freeze([6.22,102,.150,.74]),
   Object.freeze([6.51,142,.082,.54]),Object.freeze([6.66,118,.125,.64]),
   Object.freeze([6.94,106,.145,.58]),Object.freeze([7.24,132,.110,.44])
  ]),
  waterDrops:Object.freeze([
   Object.freeze([5.13,440,.46]),Object.freeze([5.36,680,.36]),Object.freeze([5.61,390,.52]),
   Object.freeze([5.73,790,.30]),Object.freeze([6.04,510,.48]),Object.freeze([6.16,640,.34]),
   Object.freeze([6.39,360,.50]),Object.freeze([6.58,740,.32]),Object.freeze([6.81,470,.44]),
   Object.freeze([7.08,590,.34]),Object.freeze([7.31,420,.28])
  ]),
  bubbles:Object.freeze([
   // กลุ่ม 1 (7.05–7.45s) ฟองใหญ่-กลาง-เล็ก
   Object.freeze([7.06,112,.21,.46]),Object.freeze([7.18,195,.13,.36]),Object.freeze([7.27,295,.08,.28]),Object.freeze([7.39,142,.17,.40]),
   // กลุ่ม 2 (7.78–8.12s)
   Object.freeze([7.78,104,.22,.44]),Object.freeze([7.89,230,.12,.34]),Object.freeze([7.98,158,.16,.36]),Object.freeze([8.09,320,.075,.24]),
   // กลุ่ม 3 (8.52–8.86s)
   Object.freeze([8.52,126,.19,.34]),Object.freeze([8.64,210,.12,.28]),Object.freeze([8.76,340,.07,.20]),
   // กลุ่ม 4 (9.18–9.52s จางหาย)
   Object.freeze([9.18,98,.20,.24]),Object.freeze([9.33,178,.13,.18]),Object.freeze([9.46,265,.08,.12])
  ])
 })
});
