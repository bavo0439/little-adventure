# ขั้นตอนเผยแพร่

ใช้เมื่อผู้ใช้สั่งเผยแพร่โดยตรงในงานปัจจุบันเท่านั้น ห้ามแสดงหรือบันทึกคีย์

## dev deploy / dev-deploy

เมื่อสั่ง `dev deploy`, `dev-deploy` หรือ `Deploy` โดยไม่ระบุโหมด ให้เผยแพร่ผ่าน GitHub Pages ของ [bavo0439/little-adventure](https://github.com/bavo0439/little-adventure) โดยใช้ URL เดิมทุกครั้ง

1. จากรากโปรเจกต์ ตรวจ `git status -sb -uall` และ `git remote get-url origin` ให้แน่ใจว่าอยู่บน `main` และปลายทางเป็น repository ข้างต้น ตรวจไฟล์ใหม่และ diff แล้ว stage ทุกการเปลี่ยนแปลงทั้งโปรเจกต์ รวมไฟล์ใหม่ ไฟล์ที่แก้ไข ย้าย หรือลบ ทุกโมดูลและทุกโฟลเดอร์ รวมถึงนอก `outputs/paper-craft/` ยกเว้นไฟล์ชั่วคราวและคีย์
2. ตรวจรายการที่ stage ไว้ทั้งหมด รวมถึงไฟล์ที่ stage มาก่อน ตรวจว่าไม่มีไฟล์ชั่วคราวหรือคีย์โดยไม่แสดงค่าคีย์ ตรวจ `git diff --cached` และ `git status -sb -uall` ให้ครบก่อน commit พร้อมข้อความสรุปงาน จากนั้นรัน `git push origin main` หาก commit ไว้แล้วและไม่มีการเปลี่ยนแปลงเพิ่มให้ push ได้เลย ห้าม force push
3. รอ [GitHub Actions](https://github.com/bavo0439/little-adventure/actions/workflows/deploy.yaml) ของ commit ที่ push ให้สำเร็จ โดย `.github/workflows/deploy.yaml` เผยแพร่ `outputs/paper-craft/` โดยตรง ไม่ต้อง build หรือสร้าง ZIP ในเครื่อง
4. เปิด [หน้าเกม](https://bavo0439.github.io/little-adventure/) ตรวจว่าหน้าเกมและไฟล์ที่เปลี่ยนตรงกับ commit ที่เผยแพร่ แล้วส่งลิงก์เกมพร้อมรหัส commit และลิงก์ผล Actions หากตรวจไม่ผ่านให้แจ้งขั้นตอนที่ติดขัด

## prod deploy / prod-deploy

เมื่อผู้ใช้สั่ง `prod deploy` หรือ `prod-deploy` หรือระบุให้เผยแพร่ Production ให้ใช้ Netlify เฉพาะไซต์ตาม URL และ API key ที่ผู้ใช้ให้ไว้ ตรวจว่าไซต์ตรงกับ URL ก่อนอัปโหลด หากข้อมูลไม่ครบให้ถามเฉพาะส่วนที่ขาด ห้ามสร้างไซต์ใหม่หรือเปลี่ยนโฮสต์เอง ห้ามแสดงหรือบันทึกคีย์ในโค้ด เอกสาร ล็อก หรือไฟล์ส่งมอบ หลังเผยแพร่ให้ตรวจเวอร์ชันที่ URL ที่กำหนด
