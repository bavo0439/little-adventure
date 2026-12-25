# การทดสอบเฉพาะงาน

รันจากรากโปรเจกต์ เลือกเฉพาะแถวที่เปลี่ยน เก็บสคริปต์ใช้ซ้ำใน tests/ เก็บเฉพาะผลลัพธ์และโปรไฟล์ทดสอบแยกงานใน temp/ ห้ามใช้โปรไฟล์ผู้เล่น

| งาน | คำสั่ง |
|---|---|
| เซฟ | node tests/save-manager.cjs |
| คำใบ้ทิศทาง | node tests/voyage-directions.cjs |
| คำตอบเดินเรือ | node tests/direction-encounter.cjs |
| ตั้งค่าโจทย์ | node tests/question-settings.cjs |
| คำนวณ | node tests/math-engine.cjs |
| เส้นทาง | node tests/sea-routes.cjs |
| เสียงเปิดหีบ | node tests/chest-speech.cjs |
| ตรวจทั้งระบบเมื่อได้รับคำสั่ง | node tests/run.cjs |
