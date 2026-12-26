# การทดสอบเฉพาะงาน

รันจากรากโปรเจกต์ เลือกเฉพาะแถวที่เปลี่ยน เก็บสคริปต์ใช้ซ้ำใน tests/ เก็บเฉพาะผลลัพธ์และโปรไฟล์ทดสอบแยกงานใน temp/ ห้ามใช้โปรไฟล์ผู้เล่น

| งาน | คำสั่ง |
|---|---|
| คลังและการบันทึกไม่สำเร็จ | node tests/currency-manager.cjs |
| เซฟ | node tests/save-manager.cjs |
| คำใบ้ทิศทาง | node tests/voyage-directions.cjs |
| คำตอบเดินเรือ | node tests/direction-encounter.cjs |
| ตั้งค่าโจทย์ | node tests/question-settings.cjs |
| คำนวณ | node tests/math-engine.cjs |
| เส้นทาง | node tests/sea-routes.cjs |
| เสียงเปิดหีบ | node tests/chest-speech.cjs |
| ตรวจทั้งระบบเมื่อได้รับคำสั่ง | node tests/run.cjs |
| ทิศทางและกฎแลกของสองร้าน | node tests/shop-engine.cjs |
| ตรวจหน้าร้านทั้งหมดใน Chrome | node tests/shop-ui.cjs |
| ตรวจลำดับสคริปต์แบบรวมใน HTML | node tests/shop-ui.cjs --inline |
| วัดเวลาประมวลผลปุ่ม | node tests/shop-ui.cjs performance |
| รางวัลตกปลาใน Chrome | node tests/fishing-game.cjs catch และ node tests/fishing-game.cjs advanced |
| โจทย์เข้าร้านและเปิดหีบ | node tests/shop-ui.cjs direction |
| การซื้อขายและแยกเซฟ | node tests/shop-ui.cjs trading advanced |
| แก้ยอดและโหลด HUD ใหม่ | node tests/shop-ui.cjs god-mode hud-reload |

ชุดร้านค้าในเบราว์เซอร์ต้องมี Chrome หรือ Chromium ระบุพาธผ่าน CHROME_BIN หากค้นหาไม่พบ ตัวรันสร้างหน้าและโปรไฟล์ใน temp/shop-ui-* แยกกันทุกครั้ง ใช้เซฟจำลองและตรวจการเรียกเสียงโดยไม่ตรวจเสียงจากลำโพง ไม่ต้องเปิดไฟล์ใน tests/shops/ เอง
