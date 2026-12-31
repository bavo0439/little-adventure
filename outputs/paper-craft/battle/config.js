// dragonTickSecondEasy, dragonTickSecondNormal, dragonTickSecondHard คือเวลาพื้นฐานต่อข้อในระดับง่าย ปกติ ยาก (วินาที) เพิ่มแล้วลูกไฟมาถึงช้าลง
const dragonTickSecondEasy=8,dragonTickSecondNormal=7,dragonTickSecondHard=6;
// โอกาสจากโจทย์ทั้งหมด (%) ของมังกรและตกปลา แยกตามระดับ ซ่อน A หรือ B เท่า ๆ กันในแต่ละกลุ่ม
// missingPlus หาตัวบวก, missingMinus หาตัวตั้งหรือตัวลบ, sum หาผลบวก, three โจทย์สามจำนวน
// เพิ่มค่าใดจะพบกลุ่มนั้นบ่อยขึ้นและหาผลลบน้อยลง ลดแล้วมีผลตรงข้าม
// ส่วนที่เหลือหลังหักทั้งสี่กลุ่มคือหาผลลบ รวมกันต้องไม่เกิน 100%
const battleQuestionChance=Object.freeze({
 easy:Object.freeze({missingPlus:15,missingMinus:15,sum:35,three:0}),    // ง่าย (%) ใช้สองจำนวนเท่านั้น
 normal:Object.freeze({missingPlus:15,missingMinus:15,sum:30,three:10}), // ปานกลาง (%)
 hard:Object.freeze({missingPlus:15,missingMinus:15,sum:27.5,three:15})  // ยาก (%)
});
// battleThreeNumberExtraSeconds เวลาโบนัสต่อโจทย์สามจำนวน (วินาที) เพิ่มแล้วมีเวลาคิดมากขึ้น ใช้ร่วมกับโจทย์ตอนตกปลา
const battleThreeNumberExtraSeconds=5;

// DragonConfig คุมพลังมังกรและจังหวะฉากต่อสู้ ค่าเวลาต่อไปนี้เป็นมิลลิวินาที
const DragonConfig=Object.freeze({
 // hp จำนวนหัวใจเริ่มต้นและค่าสูงสุดของแถบพลัง เพิ่มแล้วต้องตอบถูกมากขึ้น firstShotMs เพิ่มเวลารอก่อนลูกไฟแรก
 // hitMs เพดานเวลาที่ลูกไฟพุ่งเข้าชนหลังพลาดครั้งที่สอง เพิ่มแล้วพุ่งช้าลงได้ไม่เกินเวลาที่เหลือ fallMs เพิ่มเวลารอก่อนมังกรล้ม
 hp:7,firstShotMs:950,hitMs:380,fallMs:450,nextShotMs:1350,
 // nextShotMs เว้นก่อนลูกถัดไป finishMs เว้นก่อนสรุปเมื่อมังกรหมดพลัง closeMs เว้นก่อนปิดหน้าสู้ เพิ่มแล้วแต่ละขั้นเริ่มช้าลง
 // restartMs เพิ่มเวลารอก่อนกลับเมนูเริ่มใหม่ speechPauseMs เพิ่มช่วงเงียบระหว่างคำถามกับสถานะที่อ่านออกเสียง
 // warnSeconds จำนวนวินาทีสุดท้ายต่อโจทย์ที่ส่งเสียงเตือนเบา ๆ (วินาที) เพิ่มแล้วเริ่มเตือนเร็วขึ้น ตั้งเป็นศูนย์จะไม่เตือน
 finishMs:1900,closeMs:2400,restartMs:4200,speechPauseMs:450,warnSeconds:3
});
