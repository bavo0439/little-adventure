// GAME_VERSION กำหนดหมายเลขรุ่นที่แสดงบนหน้าเกมและในเมนู Advanced (ข้อความ ไม่มีหน่วย) เปลี่ยนเพื่อระบุรุ่นใหม่ ไม่ได้ย้ายข้อมูลเซฟ
const GAME_VERSION='1.24';
// CHEST_SIZE จำนวนข้อเต็มต่อหีบ เพิ่มแล้วต้องตอบมากขึ้นจึงเปิดได้ และต้องถูกครบทุกข้อจึงได้เหรียญ
const CHEST_SIZE=5;
// Food is stored in tenths. Distance is measured in map units.
// TravelFoodConfig คุมอาหารที่ใช้ระหว่างแล่นเรือ ระบบเก็บเศษระยะไว้จนเดินทางครบช่วง
// ระยะต่อช่วง distancePerTick (หน่วยแผนที่) ยิ่งมากยิ่งกินอาหารห่างกัน ต้องมากกว่า 0
// tenthsPerTick คือจำนวนส่วนสิบของอาหารที่หักต่อช่วง เพิ่มทีละ 1 จะใช้อาหารเพิ่ม 0.1 ชิ้นต่อช่วง
const TravelFoodConfig=Object.freeze({distancePerTick:300,tenthsPerTick:1,warnBelow:5});
// Skull Island is always last. Use the saved map size for existing voyages.
// skullIndex คืนลำดับเกาะสุดท้ายในเซฟ (เริ่มนับจาก 0) เพื่อหาเกาะกะโหลกแม้แต่ละระดับมีจำนวนเกาะต่างกัน
function skullIndex(s){return s.islands.length-1}
// fishingDemo เป็นจริงเมื่อ URL ลงท้ายด้วย #fishing ระบบจะเปิดเดโมตกปลาและใช้เซฟเดโมแยกจากเกมหลัก
const fishingDemo=typeof location!=='undefined'&&location.hash==='#fishing';
