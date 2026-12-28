# ขั้นตอนเผยแพร่

ใช้เมื่อผู้ใช้สั่งเผยแพร่โดยตรงในงานปัจจุบันเท่านั้น ห้ามแสดงหรือบันทึกคีย์

## dev deploy / dev-deploy

เมื่อผู้ใช้สั่ง `dev deploy` หรือ `dev-deploy` ให้ใช้ขั้นตอนที่บันทึกด้านล่างโดยไม่ต้องค้นเอกสารซ้ำ เผยแพร่เกมบน DropHTML ด้วย URL ใหม่ทุกครั้ง ห้ามค้นหา เปิด ตรวจสอบ หรือพยายามอัปเดต URL เดิม ไม่ต้องอ่านใบรับการอัปโหลดครั้งก่อน

1. จากรากโปรเจกต์ รัน `node package-game.cjs` เพื่อสร้าง `work/little-adventure-offline.zip` จดโฟลเดอร์ build ที่คำสั่งแสดงไว้สำหรับตรวจไฟล์ สคริปต์รวมไฟล์ทุกโมดูลใน outputs/paper-craft รวมถึง JS ที่โหลดแยก และตรวจพาธใน HTML/CSS กับ ZIP แบบตรงตัวพิมพ์ หาก build ไม่ผ่านให้หยุด ห้ามส่ง ZIP เดิม หากเพิ่มชนิดไฟล์ใหม่ให้ตรวจและเพิ่มในรายการที่อนุญาต ส่วนพาธที่ประกอบตอนรันให้ทดสอบจาก ZIP เพิ่ม
2. ใช้ PowerShell อ่านคีย์จาก `work/drophtml-api-key.dpapi` ด้วย `ConvertTo-SecureString (Get-Content work/drophtml-api-key.dpapi -Raw).Trim()` แล้วใช้ `[Net.NetworkCredential]::new('', $secret).Password` ในหน่วยความจำสำหรับ Authorization แบบ Bearer เท่านั้น ห้ามพิมพ์คีย์หรือใส่ไว้ในไฟล์เกม
3. ส่ง ZIP ตรงด้วย `Invoke-WebRequest -Method Post -Uri https://drophtml.page/deploy -Headers $headers -ContentType application/zip -InFile work/little-adventure-offline.zip -TimeoutSec 100` โดยไม่ระบุชื่อโดเมน slug หรือรหัสผ่าน
4. อ่าน JSON จากผลตอบกลับ ตรวจเฉพาะ URL ใหม่ในฟิลด์ `url` เทียบเวอร์ชันกับ build ครั้งนี้ แล้วแจ้งลิงก์ใหม่และวันหมดอายุจาก `expires_at` ถ้ามี ห้ามแสดงข้อมูลลับจากผลตอบกลับ

## prod deploy / prod-deploy

เมื่อผู้ใช้สั่ง `prod deploy` หรือ `prod-deploy` หรือระบุให้เผยแพร่ Production ให้ใช้ Netlify เฉพาะไซต์ตาม URL และ API key ที่ผู้ใช้ให้ไว้ ตรวจว่าไซต์ตรงกับ URL ก่อนอัปโหลด หากข้อมูลไม่ครบให้ถามเฉพาะส่วนที่ขาด ห้ามสร้างไซต์ใหม่หรือเปลี่ยนโฮสต์เอง ห้ามแสดงหรือบันทึกคีย์ในโค้ด เอกสาร ล็อก หรือไฟล์ส่งมอบ หลังเผยแพร่ให้ตรวจเวอร์ชันที่ URL ที่กำหนด
