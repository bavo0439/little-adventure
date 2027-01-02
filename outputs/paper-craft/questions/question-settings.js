// Shipped defaults. Each machine applies its own saved preferences over these.
// QuestionDefaults ค่าเริ่มต้นของโจทย์เมื่อยังไม่มีค่าที่บันทึกในเครื่อง ค่าที่ผู้เล่นเลือกไว้แล้วมีผลก่อนค่าตั้งต้น
const QuestionDefaults=Object.freeze({
 // levels รหัสระดับเรียงจากง่ายไปยาก (ไม่มีหน่วย) ใช้สร้างรายการที่เลือกได้และจำกัดการเลื่อนระดับ ต้องตรงกับคลังโจทย์และตารางน้ำหนัก
 levels:Object.freeze([1,2,3]),
 // mix โอกาสสุ่มระดับหลักในแต่ละโหมด (%) เพิ่มแล้วได้ระดับหลักบ่อยขึ้น ก่อนปรับตามระดับที่หมวดนั้นเปิดใช้
 // easy เน้นระดับ 1 ที่เหลือเป็น 2 ส่วน normal เน้น 2 ที่เหลือแบ่งให้ 1 และ 3 เท่ากัน hard เน้น 3 ที่เหลือเป็น 2
 mix:Object.freeze({easy:60,normal:60,hard:60}),
 // mixStep ขนาดก้าวของแถบเลื่อน (จุดเปอร์เซ็นต์) เพิ่มแล้วเลือกได้หยาบขึ้นและค่าที่อ่านมาจะถูกปัดตามขั้น ควรใช้จำนวนบวกที่หาร 100 ลงตัว
 mixStep:10,
 // master สวิตช์เริ่มต้นของแต่ละหมวด true ให้ร่วมสุ่มเมื่อมีระดับเปิดอยู่ false ปิดหมวดจนกว่าจะเปิดเอง
 master:true,
 // Keys ending in Support enable the corresponding switch.
 // shipped จับคู่รหัส Skill กับความสามารถรายหมวด สวิตช์ไม่มีหน่วย true คือเปิด false หรือไม่ระบุคือปิด
 // seriesSupport อนุญาตชุดต่อเนื่อง reversibleSupport อนุญาตถามย้อนกลับ negationSupport อนุญาตคำถามปฏิเสธ ต้องมีตัวสร้างรองรับด้วย
 // reversible และ negation เลือกว่าจะเริ่มเปิดโหมดย้อนกลับและปฏิเสธหรือไม่ มีผลเฉพาะเมื่อเปิดความสามารถนั้น
 shipped:Object.freeze({
   // ฟังเรื่อง เปิดให้ใช้เรื่องเดียวถามหลายข้อต่อเนื่องได้
   [Skill.listeningSeries]:{seriesSupport:true},
   // นับกล่อง รองรับและเปิดถามย้อนกลับ เช่น ให้จำนวนแล้วเลือกภาพ
   [Skill.boxCount]:{reversibleSupport:true,reversible:true},
   // มุมมองด้านหลัง รองรับและเปิดโจทย์ย้อนกลับตั้งแต่เริ่ม
   [Skill.backView]:{reversibleSupport:true,reversible:true},
   // มุมมองหลายด้าน รองรับและเปิดสลับทิศทางคำถาม
   [Skill.perspective]:{reversibleSupport:true,reversible:true},
   // กล่องและด้านที่ถูกต้อง อนุญาตให้เลือกย้อนกลับ แต่เริ่มปิดไว้
   [Skill.cube]:{reversibleSupport:true},
   // พับกระดาษ อนุญาตให้เลือกย้อนกลับ แต่เริ่มปิดไว้
   [Skill.paperFold]:{reversibleSupport:true},
   // ภาพกระจก อนุญาตให้เลือกย้อนกลับ แต่เริ่มปิดไว้
   [Skill.mirror]:{reversibleSupport:true},
   // ภาพสะท้อนน้ำ อนุญาตให้เลือกย้อนกลับ แต่เริ่มปิดไว้
   [Skill.water]:{reversibleSupport:true},
   // เทียบสิ่งของซับซ้อน (ไม่มีหน่วย) reversibleSupport เปิดสวิตช์ถามย้อน reversible เปิดสุ่มทั้งสองทิศตั้งต้น ปิดแล้วถามตรงเท่านั้น
   [Skill.complexEquivalence]:{reversibleSupport:true,reversible:true},
   // เทียบสิ่งของ เลือกได้ทั้งสองแบบ เริ่มเปิดย้อนกลับและปิดคำถามปฏิเสธ
   [Skill.equivalence]:{reversibleSupport:true,negationSupport:true,reversible:true,negation:false},
   // ภาพซ้อน รองรับและเปิดย้อนกลับตั้งแต่เริ่ม
   [Skill.overlay]:{reversibleSupport:true,reversible:true},
   // ระดับน้ำเพิ่ม/ลด ใช้กับลูกแก้ว (ไม่มีหน่วย) reversibleSupport เปิดให้ตั้งค่า reversible เปิดย้อนกลับตั้งต้น ปิดแล้วถามไปข้างหน้าเท่านั้น negationSupport และ negation ปิดการรองรับและการสุ่มคำถามปฏิเสธ
   [Skill.waterChange]:{reversibleSupport:true,negationSupport:false,reversible:true,negation:false},
   // เงา รองรับและเริ่มเปิดคำถามปฏิเสธ เช่น ให้เลือกสิ่งที่ไม่มีในภาพ
   [Skill.shadow]:{negationSupport:true,negation:true}
 })
});
