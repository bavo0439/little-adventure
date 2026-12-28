// fish_conversion_min และ fish_conversion_max คือจำนวนปลาต่ำสุดและสูงสุดที่สุ่มต่อ 1 เหรียญทอง (ตัว รวมปลายทั้งสอง) เพิ่มแล้วผู้เล่นต้องขายปลามากขึ้น
const fish_conversion_min=2,fish_conversion_max=4;
// food_conversion_min และ food_conversion_max คือจำนวนขนมปังต่ำสุดและสูงสุดต่อ 1 เหรียญทอง (ชิ้น รวมปลายทั้งสอง) เพิ่มแล้วซื้ออาหารได้มากขึ้น
const food_conversion_min=3,food_conversion_max=5;
// ShopConfig กำหนดร้านตามชื่อที่ใช้เปิดหน้าร้าน รหัสและข้อความไม่มีหน่วย ทั้งสองร้านใช้โครงสร้างเดียวกัน
const ShopConfig=(()=>{
 // coinIconSvg, fishIconSvg และ breadIconSvg เป็นฟังก์ชันวาดไอคอนเหรียญ ปลาและขนมปัง เปลี่ยนแล้วกระทบภาพปุ่มหรือยอดที่อ้างถึง
 const {coinIconSvg,fishIconSvg,breadIconSvg}=CurrencyIcons;
 // ฟังก์ชันจาก ShopArt เลือกภาพกระดานอัตราแลก ตาชั่งและกลุ่มสินค้า สลับฟังก์ชันแล้วภาพของร้านจะเปลี่ยน
 const {fishChalkboardSvg,foodChalkboardSvg,fishBalanceSvg,foodBalanceSvg,lyingFishGroup,breadGroupSvg}=ShopArt;
 // coinControl ปุ่มเหรียญร่วมของทั้งสองร้าน id ระบุปุ่ม slot ระบุตำแหน่ง currency ระบุยอดที่แก้ เปลี่ยนรหัสต้องให้ตรงกับหน้าร้าน
 // step จำนวนหน่วยที่เพิ่มหรือลดต่อครั้ง (เหรียญ ตัว หรือชิ้น ตาม currency) เพิ่มแล้วปรับยอดครั้งละมากขึ้น
 // label เป็นชื่อที่อ่านให้ผู้ใช้ฟัง art เป็นภาพบนปุ่ม ปรับจำนวนในชื่อและภาพให้ตรงกับ step
 const coinControl={id:'coin-1',slot:'left',currency:'coin',step:1,label:'1 coin',art:coinIconSvg('1 coin')};
 return {
   // Fish Shop ใช้ปลาจากคลังแลกเป็นเหรียญ รหัสร้านต้องตรงกับจุดเปิดร้าน
   'Fish Shop':{
     // id รหัสร้านในข้อมูลหน้าจอ className ชื่อคลาส CSS เพิ่มคลาสเพื่อเปลี่ยนรูปแบบเฉพาะร้าน
     id:'fish',
     className:'',
     // destination ชื่อปลายทางในโจทย์ทิศทาง gateLabel ชื่อหน้าคำถามสำหรับโปรแกรมอ่านหน้าจอ เปลี่ยนแล้วคำบอกจุดหมายเปลี่ยน
     destination:'ตลาดปลา',
     gateLabel:'คำถามทิศทางตลาดปลา',
     // backdrop พาธภาพฉากหลัง backdropAlt ข้อความแทนภาพ inventoryAria คำอธิบายแถบคลัง เปลี่ยนภาพหรือคำบรรยายของร้าน
     backdrop:'art/fish-shop.png',
     backdropAlt:'Cartoon fish market stall with a merchant and fish lying in rows',
     inventoryAria:'คลังเหรียญทองและปลาปัจจุบัน',
     // rateMin และ rateMax อ่านขอบล่างและบนของอัตราปลาต่อเหรียญ ส่วน greetingLine สร้างคำทักทายตามอัตราที่สุ่มได้
     rateMin:()=>fish_conversion_min,
     rateMax:()=>fish_conversion_max,
     greetingLine:rate=>`จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา ${rate} ตัวแลกได้ 1 เหรียญทอง`,
     // datasetKeys กำหนดชื่อช่องข้อมูลผลแลกล่าสุด net ยอดรับสุทธิ debited ยอดหัก adjusted ยอดที่ปรับ เปลี่ยนชื่อแล้วตัวอ่านต้องเปลี่ยนตาม
     datasetKeys:{net:'lastNetCoins',debited:'lastDebitedFish',adjusted:'lastAdjustedFish'},
     // output สิ่งที่ได้รับ (เหรียญ) ส่วน input สิ่งที่จ่าย (ตัวปลา) เปลี่ยน key แล้วเปลี่ยนยอดคลังที่เกี่ยวข้อง
     output:{
       key:'coin',
       // ทั้งสองฝั่งใช้ totalAria บรรยายยอดทำรายการ invAria บรรยายยอดในคลัง และ icon เลือกภาพสกุลนั้น เปลี่ยนแล้วกระทบการแสดงผล
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:coinIconSvg
     },
     // input ฝั่งหักปลาออกจากคลัง ใช้ชื่อหน่วยและไอคอนปลา
     input:{
       key:'fish',
       totalAria:'Fish total',
       invAria:'ปลาในคลัง',
       icon:fishIconSvg
     },
     // controls จัดปุ่มเหรียญทางซ้าย ปุ่มปลาทางขวา ตัวเลขใน lyingFishGroup คือจำนวนปลาที่วาดต่อปุ่ม
     controls:[
       coinControl,
       // ปุ่มปลาทีละตัว เพิ่ม step แล้วปรับจำนวนปลาต่อกดมากขึ้น
       {id:'fish-1',slot:'right-1',currency:'fish',step:1,label:'1 fish',art:lyingFishGroup(1)},
       // ปุ่มปลาหลายตัว ปรับ step เพื่อเปลี่ยนขนาดชุดปลา
       {id:'fish-5',slot:'right-2',currency:'fish',step:5,label:'5 fish',art:lyingFishGroup(5)}
     ],
     // chalkboardSvg วาดกระดานอัตราแลก balanceSvg วาดตาชั่ง สลับภาพให้ตรงกับสินค้าที่ร้านรับและจ่าย
     chalkboardSvg:fishChalkboardSvg,
     balanceSvg:fishBalanceSvg
   },
   // Food Shop ใช้เหรียญซื้อขนมปัง ฟิลด์ชื่อเดียวกับร้านปลาใช้หน้าที่เดียวกัน
   'Food Shop':{
     // id ระบุร้านอาหาร className เลือกสไตล์ร้าน เปลี่ยนแล้วตัวระบุหน้าจอหรือรูปแบบร้านเปลี่ยน
     id:'food',
     className:'foodShop',
     // destination และ gateLabel เปลี่ยนชื่อจุดหมายในโจทย์และคำบรรยายหน้าคำถาม
     destination:'ร้านขายขนมปัง',
     gateLabel:'คำถามทิศทางร้านขายขนมปัง',
     // backdrop, backdropAlt และ inventoryAria เปลี่ยนภาพร้าน คำแทนภาพและคำบรรยายยอดเหรียญกับอาหาร
     backdrop:'art/food-shop.png',
     backdropAlt:'Cartoon bakery stall with a smiling baker and trays of bread',
     inventoryAria:'คลังเหรียญทองและขนมปังปัจจุบัน',
     // rateMin และ rateMax อ่านช่วงขนมปังต่อเหรียญ greetingLine เปลี่ยนข้อความที่อ่านพร้อมอัตราจริง
     rateMin:()=>food_conversion_min,
     rateMax:()=>food_conversion_max,
     greetingLine:rate=>`จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ 1 เหรียญทองแลกขนมปังได้ ${rate} ชิ้น`,
     // ชื่อช่องข้อมูลหลังซื้อ net เก็บขนมปังสุทธิ (ชิ้น) debited และ adjusted เก็บยอดเหรียญที่หักและปรับ
     datasetKeys:{net:'lastNetFood',debited:'lastDebitedCoins',adjusted:'lastAdjustedCoins'},
     // output ระบุยอดขนมปังที่ได้รับ (ชิ้น) เปลี่ยน key เพื่อเลือกยอดคลัง ส่วน totalAria, invAria และ icon เลือกคำบรรยายกับภาพ
     output:{
       key:'food',
       totalAria:'Bread total',
       invAria:'ขนมปังในคลัง',
       icon:breadIconSvg
     },
     // input ระบุยอดเหรียญที่จ่าย ใช้ key ของเหรียญและคำบรรยายพร้อมไอคอนเหรียญ
     input:{
       key:'coin',
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:coinIconSvg
     },
     // controls ใช้ปุ่มเหรียญร่วมกับปุ่มขนมปังสองขนาด เปลี่ยน slot เพื่อย้ายปุ่ม และเปลี่ยน step เพื่อปรับจำนวนชิ้นต่อกด
     controls:[
       coinControl,
       // ปุ่มขนมปังทีละชิ้น label และ art ระบุชื่อและภาพขนมปังเดี่ยว
       {id:'food-1',slot:'right-1',currency:'food',step:1,label:'1 bread',art:breadIconSvg('1 bread')},
       // ปุ่มขนมปังเป็นชุด เพิ่ม step แล้วเลือกได้ครั้งละหลายชิ้นขึ้น ควรเปลี่ยนชื่อและภาพชุดให้ตรงกัน
       {id:'food-5',slot:'right-2',currency:'food',step:5,label:'5 bread',art:breadGroupSvg()}
     ],
     // chalkboardSvg และ balanceSvg เปลี่ยนภาพกระดานและตาชั่งของร้านขนมปัง
     chalkboardSvg:foodChalkboardSvg,
     balanceSvg:foodBalanceSvg
   }
 };

})();
