// ค่าคงที่ของร้านหมวกและชุดโจรสลัด (Pirate Shop)
// แยกไว้ใน gameplay/ ตามกติกาโมดูล เพื่อใช้ร่วมระหว่างระบบซื้อ/เซฟ, UI กระจกลองชุด และชุดทดสอบ
const PirateShopConfig=Object.freeze({
  // ลุคเริ่มต้นสำหรับเกมใหม่และเซฟเก่าที่ยังไม่มีข้อมูล wardrobe (ไม่มีหน่วย)
  // เปลี่ยนค่านี้จะเปลี่ยนชุดและหมวกตั้งต้นเมื่อสร้างหรือกู้สถานะที่ไม่เคยบันทึกชุด
  defaultLook:Object.freeze({outfit:'deckhand',hat:'none'}),

  // ลำดับช่องสวมใส่ที่รองรับในร้านชุดโจรสลัด (ไม่มีหน่วย)
  // ใช้ตรวจสิทธิ์และกรองข้อมูลจากเซฟเพื่อกันคีย์ที่ไม่รู้จัก
  slots:Object.freeze(['outfit','hat']),

  // รายการสินค้าและราคาทั้งหมดของร้าน (ราคาใช้หน่วยเป็นเหรียญทองจำนวนเต็ม >= 0)
  // starter=true หมายถึงผู้เล่นมีติดตัวตั้งแต่เริ่มเกมฟรี ไม่สามารถซื้อซ้ำได้
  // tier ใช้เรียงลำดับความหรูในร้านและตรวจสอบความสอดคล้องกับภาพต้นแบบ Phase 1 (ไม่มีหน่วย)
  // เมื่อเพิ่ม/ลด price จะเปลี่ยนยอดทองที่ต้องใช้ซื้อชิ้นนั้นทันที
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
    })
  }),

  // ชื่อปลายทางที่ใช้ในโจทย์ทิศทางเข้าร้าน (ไม่มีหน่วย)
  // ใช้ร่วมกับ ShopEngine.createDirectionQuestion เมื่อเปิดร้านในส่วน UI
  gate:Object.freeze({
    destination:'ร้านหมวกและชุดโจรสลัด'
  })
});
