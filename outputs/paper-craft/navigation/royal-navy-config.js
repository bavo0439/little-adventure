// Distances in map units, cumulative spawn probabilities.
// NavyPatrolConfig คุมเรือรบบนแผนที่ ระยะเป็นหน่วยแผนที่ เวลาเป็นมิลลิวินาที โอกาสเป็นสัดส่วน 0–1
const NavyPatrolConfig=Object.freeze({
 // spawnDistance ระยะเกิดขั้นต่ำจากผู้เล่น เพิ่มแล้วเรือรบเกิดไกลขึ้น range ระยะเริ่มไล่ เพิ่มแล้วพบผู้เล่นได้ไกลขึ้น
 // retreatDistance ระยะถอยหลังหนี เพิ่มแล้วแยกกันไกลขึ้น clashDistance ระยะเข้าต่อสู้ เพิ่มแล้วปะทะได้เร็วขึ้น
 // maxFlees จำนวนครั้งที่หนีการปะทะได้ต่อการพบเรือ เพิ่มแล้วมีโอกาสหนีมากขึ้น
 spawnDistance:1000,range:800,retreatDistance:300,clashDistance:75,maxFlees:2,
 // smallThreshold คือโอกาสได้เรือเล็ก mediumThreshold คือโอกาสสะสมของเรือเล็กและกลาง ส่วนที่เหลือเป็นเรือใหญ่
 // เพิ่มเกณฑ์แรกจะย้ายโอกาสจากกลางไปเล็ก เพิ่มเกณฑ์หลังจะย้ายจากใหญ่ไปกลาง ต้องเรียงจากน้อยไปมาก
 smallThreshold:.5,mediumThreshold:.8,
 // minDelayMs เวลารอขั้นต่ำก่อนเรือปรากฏ delaySpreadMs ช่วงสุ่มเวลาบวกเพิ่ม เพิ่มแล้วอาจรอนานขึ้น ช่วงสุดท้ายไม่รอ
 minDelayMs:1000,delaySpreadMs:14000,
 // routeRefreshMs ช่วงก่อนหาเส้นทางใหม่เมื่อหาได้ routeRetryMs เวลาก่อนลองอีกครั้งเมื่อหาไม่พบ ลดแล้วคำนวณถี่ขึ้น
 routeRefreshMs:100,routeRetryMs:500,
 // renderMargin ระยะวาดเผื่อนอกจอ เพิ่มแล้ววาดเรือไกลขอบขึ้น farDistance ระยะเริ่มจำกัดเฟรม เพิ่มแล้วเรืออยู่ในกลุ่มใกล้นานขึ้น
 // farFps เพดานเฟรมต่อวินาทีของเรือไกล เพิ่มแล้วเคลื่อนไหวลื่นขึ้นแต่ใช้ทรัพยากรมากขึ้น
 renderMargin:120,farDistance:450,farFps:30,
 // patrolHeadings จำนวนทิศรอบวงที่ลอง เพิ่มแล้วค้นได้ละเอียดขึ้น patrolStep ระยะต่อก้าว ลดแล้วตรวจถี่ขึ้น
 // patrolRadius ระยะสำรวจสูงสุดต่อทิศ เพิ่มแล้วหาเส้นทางยาวขึ้น minPatrolSpan ระยะทางโล่งที่ยอมรับได้ทันที เพิ่มแล้วลองทิศอื่นมากขึ้น
 patrolHeadings:16,patrolStep:20,patrolRadius:600,minPatrolSpan:300
});
