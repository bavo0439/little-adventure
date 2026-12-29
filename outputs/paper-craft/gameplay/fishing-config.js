// fishTickSecondEasy, fishTickSecondNormal, fishTickSecondHard ช่วงเวลาระหว่างปลาดึงสาย (วินาที) สำหรับระดับง่าย ปกติ และยากตามลำดับ เพิ่มแล้วปลาดึงห่างขึ้น ลดแล้วปลาดึงถี่ขึ้น
const fishTickSecondEasy=13,fishTickSecondNormal=12,fishTickSecondHard=11;
// fishFightLimitSeconds เวลารวมของช่วงสู้กับปลา (วินาที) เพิ่มแล้วมีเวลาจับปลาก่อนหมดแรงมากขึ้น
const fishFightLimitSeconds=90;
// fishQuestionSeconds เวลาตอบต่อข้อ (วินาที) เพิ่มแล้วมีเวลาคิดมากขึ้นก่อนเปลี่ยนข้อ ไม่เพิ่มเวลารวมของการต่อสู้
const fishQuestionSeconds=15;
// fishSpawnTickSeconds ช่วงตรวจปลาหนีและสุ่มปลาเข้า (วินาที) ลดแล้วประชากรเปลี่ยนถี่ขึ้น
// fishEmptyTimeoutSeconds เวลาที่ปล่อยให้ไม่มีปลา (วินาที) เพิ่มแล้วรอนานขึ้นก่อนจบเกม
// fishMaxCount เพดานปลาบนจอ (ตัว) เพิ่มแล้วมีเป้าหมายมากขึ้น ปัจจุบันมี 3 ช่องว่ายและเดโมเตรียมไว้ 3 ตัว
const fishSpawnTickSeconds=5,fishEmptyTimeoutSeconds=15,fishMaxCount=3;
// อุปกรณ์ทั้งสี่รายการใช้ type ระบุหมวดและ subtype ระบุช่อง rod หรือ hook ถ้ารหัสไม่ตรงจะไม่นับพลังของชิ้นนั้น
// hp แต้มต้านแรงดึงและ dmg แต้มดึงกลับเมื่อตอบถูก รวมจากคันเบ็ดกับตะขอ เพิ่มแล้วปลาหลุดยากขึ้นหรือจับได้เร็วขึ้น
// name คือชื่ออุปกรณ์ ส่วน price คือราคาที่ระบุไว้ต่อชิ้น (ยังไม่มีการใช้ค่านี้คิดเงินในเกม) เปลี่ยนราคาไม่กระทบแรงดึงและไม่ได้หักเหรียญเมื่อสวม
// basic_fishing_rod คันเบ็ดพื้นฐาน ใช้เมื่อไม่มีคันเบ็ดที่ถูกต้องในเซฟ
const basic_fishing_rod={type:'fishing_equipment',subtype:'rod',hp:10,dmg:1,name:'คันเบ็ดธรรมดา'};
// basic_fishing_hook ตะขอพื้นฐาน เพิ่ม hp เพื่อช่วยต้านปลา หรือเพิ่ม dmg เพื่อช่วยดึงปลาเข้าหาเรือ
const basic_fishing_hook={type:'fishing_equipment',subtype:'hook',hp:2,dmg:1,name:'ตะขอธรรมดา'};
// super_fishing_rod คันเบ็ดขั้นสูง ค่าพลังมีผลเมื่อสวมแทนคันเบ็ดพื้นฐาน
const super_fishing_rod={type:'fishing_equipment',subtype:'rod',hp:15,dmg:1,name:'สุดยอดคันเบ็ด',price:20};
// super_fishing_hook ตะขอขั้นสูง ค่าพลังมีผลเมื่อสวมแทนตะขอพื้นฐาน
const super_fishing_hook={type:'fishing_equipment',subtype:'hook',hp:5,dmg:2,name:'สุดยอดตะขอ',price:20};
// fishingEquipment ตารางค้นอุปกรณ์ด้วยรหัสข้อความ เปลี่ยนชื่อคีย์แล้วรหัสเดิมในเซฟอาจหาอุปกรณ์ไม่พบ
const fishingEquipment={basic_fishing_rod,basic_fishing_hook,super_fishing_rod,super_fishing_hook};
// defaultFishingEquipment รหัสคันเบ็ดเริ่มต้นใน rod และตะขอเริ่มต้นใน hook เปลี่ยนแล้วมีผลกับช่องว่างหรือรหัสผิดประเภท
const defaultFishingEquipment={rod:'basic_fishing_rod',hook:'basic_fishing_hook'};
// Percentages per spawn roll. The no-fish weight also sets the flee chance.
// fishStats สถิติแยกตามขนาดปลา chance คือโอกาสต่อการสุ่ม (%) เพิ่มแล้วพบผลนั้นบ่อยขึ้น ควรให้รวมกันครบ 100
// hp พลังปลา (แต้ม) เพิ่มแล้วต้องดึงมากขึ้นและให้รางวัลมากขึ้น dmg แรงดึงหนี (แต้มต่อรอบ) เพิ่มแล้วผู้เล่นแพ้ง่ายขึ้น
const fishStats={
 // none โอกาสไม่เกิดปลาและโอกาสที่ปลาแต่ละตัวจะหนีในรอบตรวจ เมื่อล่อปลาแบบรับประกันจะข้ามผลนี้
 none:{chance:25},
 // small ปลาตัวเล็ก ปรับโอกาสเกิด พลังและแรงดึงเฉพาะขนาดนี้
 small:{chance:40,hp:10,dmg:2},
 // medium ปลาตัวกลาง ใช้หน่วยและกติกาเดียวกับปลาตัวเล็ก
 medium:{chance:20,hp:20,dmg:4},
 // large ปลาตัวใหญ่ เพิ่ม chance แล้วจะพบปลาขนาดนี้บ่อยขึ้นเมื่อจัดสัดส่วนใหม่
 large:{chance:10,hp:50,dmg:10},
 // extraLarge ปลาตัวใหญ่พิเศษ ปรับ hp หรือ dmg เพื่อเปลี่ยนความยากของขนาดนี้
 extraLarge:{chance:5,hp:100,dmg:20}
};
// fishFleeChance โอกาสหนีต่อปลาหนึ่งตัวต่อรอบ (%) อ่านจาก none.chance ค่ายิ่งสูงยิ่งเหลือปลาน้อย
const fishFleeChance=fishStats.none.chance;
// One reward fish per ten points of the catch's original HP.
// fishRewardPerHP จำนวนปลาเข้าคลังต่อแต้มพลังตั้งต้นของปลาที่จับได้ เพิ่มแล้วรางวัลมากขึ้น ควรให้ผลคูณทุกขนาดเป็นจำนวนเต็ม
const fishRewardPerHP=1/10;

// FishingConfig กำหนดจุดตกปลา การเคลื่อนไหวและจังหวะตอบ ค่าเวลาลงท้าย Ms เป็นมิลลิวินาที
const FishingConfig=Object.freeze({
 // spots ทุกระยะใช้หน่วยแผนที่ การวางจุดยังต้องผ่านการตรวจเส้นทางน้ำ
 spots:Object.freeze({
   // radius ระยะที่กดตกปลาได้ เพิ่มแล้วกดได้ไกลขึ้น one, two, three คือเกณฑ์สะสม 0–1 สำหรับสุ่ม 1, 2, 3 จุด ที่เหลือเป็น 4 จุด
   // เพิ่มเกณฑ์ใดจะย้ายโอกาสจากจำนวนถัดมามาให้จำนวนนั้น ต้องเรียงเกณฑ์จากน้อยไปมาก
   radius:170,one:.15,two:.45,three:.85,
   // separation ระยะขั้นต่ำระหว่างจุด buoyClearance ระยะจากถัง shipClearance ระยะจากเรือ เพิ่มแล้วหาที่วางได้ยากขึ้น
   // gridStep ระยะห่างระหว่างตำแหน่งที่ลองวาง ลดแล้วค้นหาละเอียดขึ้น
   separation:200,gridStep:65,buoyClearance:340,shipClearance:300,
   // marginX เว้นขอบซ้ายขวา marginTop เว้นด้านบน marginBottom เว้นด้านล่าง เพิ่มแล้วจุดตกปลาอยู่ห่างขอบนั้นมากขึ้น
   marginX:190,marginTop:210,marginBottom:120,
   // scanHalfWidth ครึ่งความกว้างแนวตรวจน้ำโล่ง scanAbove และ scanBelow ระยะตรวจเหนือและใต้จุด เพิ่มแล้วต้องมีน้ำโล่งมากขึ้น
   // scanStep ระยะเลื่อนลงทีละแถว ลดแล้วตรวจสิ่งกีดขวางถี่ขึ้น
   scanHalfWidth:130,scanAbove:115,scanBelow:45,scanStep:10
 }),
 // widths ตัวคูณความกว้างเทียบกับปลาฐานของ small, medium, large และ extraLarge เพิ่มแล้วภาพปลาใหญ่ขึ้นและมีผลต่อท่าออกแรง
 widths:Object.freeze({small:1,medium:2,large:4.5,extraLarge:8}),
 // energyWarning สัดส่วนเวลาที่เหลือเมื่อเตือน (0–1) เพิ่มแล้วเตือนเร็วขึ้น missDamageRatio ตัวคูณแรงดึงของปลาเมื่อตอบพลาด เพิ่มแล้วปลาดึงหนีแรงขึ้น
 energyWarning:.2,missDamageRatio:.5,
 // swim ใช้ความเร็วเป็นเปอร์เซ็นต์ความกว้างพื้นที่ว่ายต่อวินาที minSpeed ค่าต่ำสุด speedSpread ช่วงสุ่มบวกเพิ่ม เพิ่มแล้วปลาว่ายเร็วขึ้น
 // leftChance โอกาสเริ่มว่ายไปทางซ้าย (0–1) เพิ่มแล้วเริ่มไปทางซ้ายบ่อยขึ้น
 swim:Object.freeze({minSpeed:3,speedSpread:4,leftChance:.5}),
 // jump คุมปลากระโดดบนแผนที่ minDelayMs เวลารอขั้นต่ำ delaySpreadMs ช่วงสุ่มบวกเพิ่ม เพิ่มแล้วกระโดดห่างขึ้น
 // minSeconds เวลากระโดดฐาน secondsSpread ช่วงสุ่มบวกเพิ่ม (วินาที) เพิ่มแล้วการกระโดดใช้เวลานานขึ้น
 jump:Object.freeze({minDelayMs:450,delaySpreadMs:1500,minSeconds:.95,secondsSpread:.25}),
 // quiz คุมฟองคำตอบ พิกเซลอิงพื้นที่แสดงคำตอบบนหน้าจอ
 quiz:Object.freeze({
   // burstMs เวลาแสดงวงแตก เพิ่มแล้วจางช้าลง maxDiameter เพดานเส้นผ่านศูนย์กลาง (พิกเซล) เพิ่มแล้วฟองโตได้มากขึ้น
   // minSpeed ความเร็วฐานขั้นต่ำ (พิกเซล/วินาที) speedScale ตัวคูณเส้นผ่านศูนย์กลางเพื่อหาความเร็วฐานต่อวินาที เพิ่มแล้วฟองเคลื่อนเร็วขึ้น
   burstMs:320,maxDiameter:128,minSpeed:38,speedScale:.85,
   // horizontalMin ตัวคูณความเร็วแนวนอนขั้นต่ำ horizontalSpread ช่วงตัวคูณสุ่มบวกเพิ่ม verticalScale ตัวคูณความเร็วแนวตั้ง เพิ่มแล้วเคลื่อนตามแกนนั้นเร็วขึ้น
   horizontalMin:.65,horizontalSpread:.55,verticalScale:1.5,
   // collisionPasses รอบแยกฟองที่ชนกันต่อขั้น เพิ่มแล้วลดการซ้อนแต่ใช้เวลาคำนวณมากขึ้น motionDelayMs เพิ่มเวลานิ่งก่อนเคลื่อน
   // simulationHz จำนวนขั้นจำลองต่อวินาที เพิ่มแล้วคำนวณการเคลื่อนที่ละเอียดขึ้น
   collisionPasses:12,motionDelayMs:650,simulationHz:60,
   // riseDelayMs เวลาก่อนฟองแรกปรากฏ riseStaggerMs เว้นระหว่างฟอง เพิ่มแล้วเริ่มช้าลง riseMs เวลาลอยขึ้น เพิ่มแล้วลอยช้าลง
   riseDelayMs:140,riseStaggerMs:40,riseMs:390
 }),
 // castMs เวลาเหวี่ยงเบ็ด liftRiseMs เวลายกปลาขึ้น reelMs เวลาผ่อนแรงดึง squintMs เวลาผ่อนสีหน้า เพิ่มแล้วท่านั้นช้าลง
 // bubbleMs อายุฟองอากาศเมื่อออกแรง เพิ่มแล้วอยู่นานขึ้น bubbleStaggerMs เว้นก่อนปล่อยฟองถัดไป เพิ่มแล้วออกห่างกันขึ้น
 castMs:650,liftRiseMs:900,reelMs:360,squintMs:650,bubbleMs:950,bubbleStaggerMs:110,
 // flightMs เวลาที่เบ็ดลอย circleMs เวลาวนเข้าหาปลา เพิ่มแล้วเบ็ดเคลื่อนช้าลง
 // backswing ระยะเวลาง้างเบ็ด (มิลลิวินาที) releaseDelayMs เวลาค้างหลังง้าง เพิ่มแล้วปล่อยแรงดึงช้าลง
 flightMs:2000,circleMs:3000,backswing:200,releaseDelayMs:800,
 // returnTime เวลาเบ็ดกลับท่าเดิม swimBack เวลาปลาว่ายกลับ (มิลลิวินาที) เพิ่มแล้วกลับช้าลง
 // biteMs เว้นหลังปลากัดก่อนเริ่มสู้ liftMs เวลายกปลาจนแสดงผล fleeMs เวลาปลาหนีออกจากจอ เพิ่มแล้วแต่ละช่วงนานขึ้น
 returnTime:480,swimBack:680,biteMs:1000,liftMs:2200,fleeMs:420
});
