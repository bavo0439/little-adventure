// VoyageConfig กำหนดวิธีเลือกคำใบ้ จังหวะอ่านและรางวัลตอบทิศทาง
const VoyageConfig=Object.freeze({
 // directionChance โอกาสเลือกคำใบ้ทิศทางเมื่อใช้ได้ทั้งทิศและกลุ่มสัตว์ (0–1) เพิ่มแล้วพบทิศทางบ่อยขึ้น
 // maxBearingOffset ระยะเบี่ยงเบนสูงสุดจากทิศหลัก หนึ่งหน่วยเท่ากับ 90 องศา เพิ่มแล้วรับเกาะที่เยื้องแนวได้มากขึ้น
 directionChance:.5,maxBearingOffset:.25, // quarter turns
 // phraseMs ช่วงพักระหว่างวลีและคำใบ้ผู้เฝ้าเกาะ clueMs ช่วงพักคำใบ้ทั่วไป (มิลลิวินาที) เพิ่มแล้วเว้นเสียงนานขึ้น
 // firstTryCompasses จำนวนเข็มทิศ (ชิ้น) ที่ได้เมื่อตอบถูกครั้งแรก เพิ่มแล้วรางวัลต่อครั้งมากขึ้น
 phraseMs:600,clueMs:1000,firstTryCompasses:1
});
// ChestConfig ใช้กับหีบเกาะเล็กและโบนัสบนเกาะกะโหลก
const ChestConfig=Object.freeze({
 // speechMs เว้นเสียงอ่านในหีบ giftDelayMs เว้นก่อนเปิดหน้ารางวัล (มิลลิวินาที) เพิ่มแล้วรอนานขึ้น
 // coinReward เหรียญต่อหีบในโหมดแล่นเรืออิสระ เพิ่มแล้วได้รับเหรียญมากขึ้น
 speechMs:600,giftDelayMs:1800,coinReward:1,
 // จำนวนเหรียญตามจำนวนข้อที่ตอบถูก
 coinsByScore:{4:1,5:2},
 // bonus ช่วงรางวัลเกาะกะโหลก สุ่มอาหาร (ชิ้น) และเหรียญทอง (เหรียญ) แยกกัน รวมปลายทั้งสอง
 // min กำหนดรางวัลต่ำสุด max กำหนดรางวัลสูงสุด เพิ่มหรือลดค่าใดจะเลื่อนขอบนั้นตาม
 bonus:Object.freeze({
  // small หีบเล็ก ใช้ช่วงเดียวกันสำหรับอาหารและเหรียญ
  small:Object.freeze({min:3,max:5}),
  // food อาหารของหีบกลางและหีบใหญ่ (ชิ้น)
  food:Object.freeze({min:5,max:10}),
  // mediumCoin เหรียญทองของหีบกลาง (เหรียญ)
  mediumCoin:Object.freeze({min:5,max:8}),
  // largeCoin เหรียญทองของหีบใหญ่ (เหรียญ)
  largeCoin:Object.freeze({min:10,max:15})
 })
});
