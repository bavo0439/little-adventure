# ร้านค้า

เลือกแถวที่ตรงกับงาน พาธเริ่มจาก outputs/paper-craft/

| งาน | จุดเริ่มต้น |
|---|---|
| อัตราแลกเปลี่ยน | core/config.js ค้น fish_conversion หรือ food_conversion |
| ตั้งค่ารายร้าน | gameplay/currency-trading.js ค้นชื่อร้าน |
| คำถามเข้าร้าน | gameplay/shop-engine.js ค้น openDirectionGate |
| ตรวจยอดและแสดงผล | gameplay/shop-engine.js ค้น evaluateTrade หรือ buildTradeShop |
| ยอดจริง | core/currency-manager.js ค้น trade หรือ spend และ core/save-manager.js ค้น patchMainBalances สำหรับ God Mode |
| God Mode | gameplay/currency-trading.js ค้น buildGodMode |
| ปุ่มและหน้าตา | fish-shop.css และ [ดัชนี UI](ui-components.md) |

แผนที่ใช้ยอดจริง ร้านปลาใช้ปลาแลกเหรียญ ร้านขนมปังใช้เหรียญแลก Food ตอบผิดครั้งแรกปิดตัวเลือกนั้นและแสดงลูกศร ครั้งที่สองเสีย Food หนึ่งหน่วยโดยไม่ติดลบ
ของเกินถูกหักทั้งหมด ของขาดลดรางวัลหนึ่งหน่วย ถ้าของไม่พอแม้ลดแล้วให้ปฏิเสธ ยอดศูนย์ไม่ทำรายการ เมื่อสำเร็จให้หมุนยอดและกลับแผนที่หลังค้างหนึ่งวินาที
Advanced ใช้ยอดจำลอง ยกเว้นการกด Save ใน God Mode ซึ่งเปลี่ยนเฉพาะยอดสี่ค่าในเซฟหลักล่าสุด ทดสอบด้วยเซฟจำลองเท่านั้น
