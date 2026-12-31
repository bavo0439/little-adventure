// ค่าคงที่ของร้านเครื่องแต่งกายโจรสลัด (Pirate Shop)
// แยกไว้ใน gameplay/ ตามกติกาโมดูล เพื่อใช้ร่วมระหว่างระบบซื้อ/เซฟ, UI กระจกลองชุด และชุดทดสอบ
const PirateShopConfig=Object.freeze({
  // ลุคเริ่มต้นสำหรับเกมใหม่และเซฟเก่าที่ยังไม่มีข้อมูล wardrobe (ไม่มีหน่วย)
  // เปลี่ยนค่านี้จะเปลี่ยนของตั้งต้นทุกช่อง (weapon none คือมือเปล่า boots deckhand คือบูตเดิม)เมื่อสร้างหรือกู้สถานะที่ไม่เคยบันทึกชุด
  defaultLook:Object.freeze({outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'}),

  // พิกัดชดเชยด้ามดาบตามชุดในกรอบ 1024×1746 (พิกเซล) คู่ [x,y] เพิ่มไปขวา/ลง ลดไปซ้าย/ขึ้น
  // ปลายแถวขึ้น 1, หัวหน้าขวา 1 ลง 2, กัปตันตรงจุดยึด, ในตำนานลง 1
  gripOffsets:Object.freeze({deckhand:[0,-1],mate:[1,2],captain:[0,0],legend:[0,1]}),

  // ลำดับช่องสวมใส่ที่รองรับในร้านชุดโจรสลัด (ไม่มีหน่วย)
  // ใช้ตรวจสิทธิ์และกรองข้อมูลจากเซฟเพื่อกันคีย์ที่ไม่รู้จัก
  slots:Object.freeze(['outfit','hat','weapon','boots']),

  // รายการสินค้าและราคาทั้งหมดของร้าน (ราคาใช้หน่วยเป็นเหรียญทองจำนวนเต็ม >= 0)
  // starter=true หมายถึงผู้เล่นมีติดตัวตั้งแต่เริ่มเกมฟรี ไม่สามารถซื้อซ้ำได้
  // tier ใช้ระบุลำดับความหรูในร้านและตรวจสอบความสอดคล้องกับภาพต้นแบบ Phase 1 (ไม่มีหน่วย)
  // เมื่อเพิ่ม/ลด price จะเปลี่ยนยอดทองที่ต้องใช้ซื้อชิ้นนั้นทันที
  // slot คือช่องสวม id คือรหัสภาพและเซฟ label คือชื่อแสดงผล (ไม่มีหน่วย) เปลี่ยนรหัสต้องย้ายเซฟด้วย
  // ดาบและบูตเรียงตาม tier จาก 0 ของฟรีถึง 3 สูงสุด (ไม่มีหน่วย) เพิ่ม tier หมายถึงระดับสูงขึ้น ไม่มีผลต่อราคา
  items:Object.freeze({
    outfit:Object.freeze({
      deckhand:Object.freeze({slot:'outfit',id:'deckhand',label:'โจรสลัดปลายแถว',price:0,starter:true,tier:1}),
      mate:Object.freeze({slot:'outfit',id:'mate',label:'หัวหน้าโจรสลัด',price:100,starter:false,tier:2}),
      captain:Object.freeze({slot:'outfit',id:'captain',label:'กัปตันโจรสลัด',price:200,starter:false,tier:3}),
      legend:Object.freeze({slot:'outfit',id:'legend',label:'กัปตันในตำนาน',price:400,starter:false,tier:4})
    }),
    hat:Object.freeze({
      none:Object.freeze({slot:'hat',id:'none',label:'ไม่สวมหมวก',price:0,starter:true,tier:0}),
      mate:Object.freeze({slot:'hat',id:'mate',label:'หมวกหัวหน้า',price:50,starter:false,tier:1}),
      captain:Object.freeze({slot:'hat',id:'captain',label:'หมวกกัปตัน',price:100,starter:false,tier:2}),
      legend:Object.freeze({slot:'hat',id:'legend',label:'หมวกในตำนาน',price:200,starter:false,tier:3})
    }),
    weapon:Object.freeze({
      none:Object.freeze({slot:'weapon',id:'none',label:'มือเปล่า',price:0,starter:true,tier:0}),
      wooden:Object.freeze({slot:'weapon',id:'wooden',label:'ดาบไม้',price:50,starter:false,tier:1}),
      cutlass:Object.freeze({slot:'weapon',id:'cutlass',label:'ดาบโจรสลัด',price:100,starter:false,tier:2}),
      legend:Object.freeze({slot:'weapon',id:'legend',label:'ดาบทองในตำนาน',price:200,starter:false,tier:3})
    }),
    boots:Object.freeze({
      deckhand:Object.freeze({slot:'boots',id:'deckhand',label:'บูตปลายแถว',price:0,starter:true,tier:0}),
      mate:Object.freeze({slot:'boots',id:'mate',label:'บูตหัวหน้า',price:50,starter:false,tier:1}),
      captain:Object.freeze({slot:'boots',id:'captain',label:'บูตกัปตัน',price:100,starter:false,tier:2}),
      legend:Object.freeze({slot:'boots',id:'legend',label:'บูตในตำนาน',price:200,starter:false,tier:3})
    })
  }),

  // ชื่อปลายทางที่ใช้ในโจทย์ทิศทางเข้าร้าน (ไม่มีหน่วย)
  // เปลี่ยนชื่อนี้แล้วคำถามทิศทางและหัวร้านจะแสดงชื่อใหม่ตรงกัน
  gate:Object.freeze({
    destination:'ร้านเครื่องแต่งกายโจรสลัด'
  })
});
