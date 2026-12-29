// dragonTickSecondEasy, dragonTickSecondNormal, dragonTickSecondHard คือเวลาพื้นฐานต่อข้อในระดับง่าย ปกติ ยาก (วินาที) เพิ่มแล้วลูกไฟมาถึงช้าลง
const dragonTickSecondEasy=8,dragonTickSecondNormal=7,dragonTickSecondHard=6;
// battleThreeNumberChance โอกาสออกโจทย์สามจำนวน (%) ในระดับที่รองรับ เพิ่มแล้วพบโจทย์สองเครื่องหมายบ่อยขึ้น
const battleThreeNumberChance=25;
// โอกาสเจอ A + ? = X จากโจทย์ทั้งหมดของมังกรและตกปลา (%) เพิ่มแล้วเจอบ่อยขึ้น ลดแล้วเจอน้อยลง
// เมื่อรองรับโจทย์สามจำนวน ผลรวมกับ battleThreeNumberChance ต้องไม่เกิน 100%
const battleMissingAddendChance=Object.freeze({
 easy:20,   // ระดับง่าย (%)
 normal:35, // ระดับปานกลาง (%)
 hard:50    // ระดับยาก (%)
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
 finishMs:1900,closeMs:2400,restartMs:4200,speechPauseMs:450
});
