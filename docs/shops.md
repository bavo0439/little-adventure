# ร้านค้า

งาน `pirate-shop` ดู [ร้านชุดโจรสลัดและภาพต้นแบบ 4 ระดับ](pirate-shop.md) แยกจากระบบแลกเปลี่ยนที่เปิดใช้งานด้านล่าง

เลือกแถวที่ตรงกับงาน พาธเริ่มจาก outputs/paper-craft/

| งาน | จุดเริ่มต้น |
|---|---|
| อัตราแลกเปลี่ยน | core/config.js ค้น fish_conversion หรือ food_conversion |
| เมนูและทางเข้า | gameplay/currency-trading.js ค้น enter |
| ตั้งค่ารายร้าน | gameplay/shop-config.js ค้นชื่อร้าน |
| คำถามเข้าร้าน | ui/shop-ui.js ค้น openDirectionGate |
| ตรวจยอดและแสดงผล | gameplay/shop-engine.js ค้น evaluateTrade และ ui/shop-ui.js ค้น buildTradeShop |
| ยอดจริง | core/currency-manager.js ค้น trade หรือ spend และ core/save-manager.js ค้น patchMainBalances สำหรับ God Mode |
| God Mode | ui/god-mode.js ค้น buildGodMode |
| ไอคอนและภาพ | art/currency-icons.js และ art/shop-art.js |
| ปุ่มและหน้าตา | fish-shop.css และ [ดัชนี UI](ui-components.md) |

แผนที่ใช้ยอดจริง ร้านปลาใช้ปลาแลกเหรียญ ร้านขนมปังใช้เหรียญแลก Food ตอบผิดครั้งแรกปิดตัวเลือกนั้นและแสดงลูกศร ครั้งที่สองเสีย Food หนึ่งหน่วยโดยไม่ติดลบ
ของเกินถูกหักทั้งหมด ของขาดลดรางวัลหนึ่งหน่วย ถ้าของไม่พอแม้ลดแล้วให้ปฏิเสธ ยอดศูนย์ไม่ทำรายการ เมื่อสำเร็จให้หมุนยอดและกลับแผนที่หลังค้างหนึ่งวินาที
Advanced ใช้ยอดจำลอง ยกเว้น God Mode ที่กด Save แล้วแก้เซฟหลักล่าสุดเฉพาะยอดและช่องที่เปลี่ยน ใน Simple Menu เลือกชุด หมวก ดาบ และรองเท้าได้โดยไม่เสียทอง เมื่อบันทึกจะปลดล็อกและสวมชิ้นที่เลือก กดย้อนกลับก่อนบันทึกเพื่อยกเลิก ทดสอบด้วยเซฟจำลองเท่านั้น
