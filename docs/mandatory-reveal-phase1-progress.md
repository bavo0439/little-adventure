# ความคืบหน้า Phase 1 — Mandatory Reveal (เฉลยบังคับแบบแอนิเมชัน)

อัปเดตล่าสุด: 2027-01-02

## สรุปสถานะรวม

**สถานะ Phase 1: เสร็จสมบูรณ์ครบทั้งระบบกลาง, UX/Timing Flow, ปุ่มควบคุม, ทางลัดหน้า Advanced และแอนิเมชันเฉลยครบ 7 หมวด**

---

## 1. ระบบกลางและ Flow การทำงาน

| ส่วนงาน | ไฟล์หลัก | รายละเอียดที่ทำแล้ว | สถานะ |
|---|---|---|---|
| ตัวเล่นเฉลยบังคับกลาง | `outputs/paper-craft/ui/reveal-player.js` | `RevealPlayer.mount`, `setLock`, `isLocked`, รองรับ `startDelayMs`, `onStart`, สลับความเร็ว `0.5x / 1x`, ล็อกปุ่มไปต่อจนจบรอบแรก และเล่นซ้ำไม่จำกัด | เสร็จแล้ว |
| ค่าตั้งเวลาและสปีด | `outputs/paper-craft/ui/config.js`, `docs/config-index.md` | `UiConfig.reveal`: `defaultSpeed: 1`, `slowSpeed: 0.5`, `maxFrameMs: 100`, `startDelayMs: 1000` | เสร็จแล้ว |
| รอเสียงตอบผิดก่อนเข้าหน้าเฉลย | `outputs/paper-craft/ui/quiz-ui.js` | เมื่อตอบผิดในโจทย์ที่มีแอนิเมชัน หลังเล่น `GameSound.answer(false)` ล็อกอินพุตและรอ `GameSound.queueMs('afterWrongMs')` ก่อนเข้าหน้าเฉลย | เสร็จแล้ว |
| จังหวะและเสียงเฉลย | `outputs/paper-craft/ui/feedback.js` | รอ 1 วินาทีก่อนเริ่มแอนิเมชัน -> อ่านเฉลยอัตโนมัติตอนเริ่มเล่น -> ล็อกปุ่ม `ข้อต่อไป` จนครบ 1 รอบ -> ลบปุ่ม `ฟังเฉลย` ใช้ปุ่ม `เล่นอีกครั้ง` แทน | เสร็จแล้ว |
| ข้อความเฉลยข้อรูปภาพทั้งหมด | `outputs/paper-craft/ui/feedback.js`, `outputs/paper-craft/questions/generators/water-level.js` | ตัดบรรทัด `คำตอบคือ ...` และ `เสียหัวใจ 1 ดวง เหลือ ... ดวง` ออกจากเฉลยทุกข้อที่เกี่ยวกับรูป และแก้คำอธิบายภาชนะเอียงเป็น `"แม้ภาชนะจะเอียง ผิวน้ำจะอยู่ในแนวราบเสมอ น้ำอยู่ด้านล่าง อากาศอยู่ด้านบน"` | เสร็จแล้ว |
| ปุ่มและไอคอน | `outputs/paper-craft/art/buttons.js`, `outputs/paper-craft/quiz-picture.css` | เพิ่ม minimal replay icon (`🔄`) ให้ปุ่ม `เล่นอีกครั้ง`, แก้กฎ `.topBoard svg:not(.actionIcon)` ไม่ให้ขยายไอคอน และปรับทั้ง 3 ปุ่ม (`เล่นอีกครั้ง`, `ความเร็ว 1x`, `ข้อต่อไป`) ให้สี ขนาด ฟอนต์ และมุมโค้งเท่ากัน | เสร็จแล้ว |
| ทางลัดเข้าจาก Advanced | `outputs/paper-craft/ui/advanced.js` | เพิ่มปุ่ม `ดู Animation เฉลย` ในหน้าหมวดโจทย์และการ์ดโจทย์ที่มีแอนิเมชัน ใช้ flow เดียวกับเปิดหีบ พร้อมปุ่ม `Back` กลับหน้าเมนูก่อนหน้า | เสร็จแล้ว |
| อัปเดตดัชนีเอกสาร | `docs/ui-components.md`, `docs/shared-engines.md`, `docs/config-index.md`, `CHANGELOG.md` | บันทึกคอมโพเนนต์ ระบบกลาง และค่า config ที่เพิ่ม/แก้ไขครบถ้วน | เสร็จแล้ว |

---

## 2. สถานะแอนิเมชันเฉลย Phase 1 (ครบ 7 หมวด)

| ลำดับ | หมวดโจทย์ | ไฟล์ที่เกี่ยวข้อง | รายละเอียด | สถานะ |
|---|---|---|---|---|
| 1 | ระดับน้ำในภาชนะ / เพิ่ม-ลด / ล้น / ความเข้มข้น | `art/water-level.js`, `questions/generators/water-level.js` | เชื่อม `WaterLevelArt.animate` ผ่าน `RevealPlayer` พร้อมแก้คำอธิบายภาชนะเอียง | เสร็จแล้ว |
| 2 | นับกล่อง (`boxCount`) | `art/box-count.js`, `art/cube-stacks.js` | แอนิเมชันนับกล่องติดและนับกล่องทั้งหมด รองรับทั้งโจทย์ตัวเลขและ reverse | เสร็จแล้ว |
| 3 | ภาพซ้อน (`overlay`) | `art/overlay.js` | แอนิเมชันเฉลยภาพซ้อนผ่าน `RevealPlayer` | เสร็จแล้ว |
| 4 | พับกระดาษเจาะรู (`paperFold`) | `art/paper-fold.js` | แอนิเมชันคลี่กระดาษผ่าน `RevealPlayer` | เสร็จแล้ว |
| 5 | นาฬิกา (`clock`) | `art/clock.js` | แอนิเมชันเฉลยทั้งหน้าปัดและระยะเวลาผ่าน `RevealPlayer` | เสร็จแล้ว |
| 6 | ทิศทาง (`direction`) | `art/direction.js`, `questions/generators/direction.js` | แอนิเมชันทั้งตารางตำแหน่งและหมุนลูกศรผ่าน `RevealPlayer` | เสร็จแล้ว |
| 7 | เชื่อม flow หีบและเครื่องหมายผิด | `gameplay/chest-flow.js`, `ui/feedback.js`, `index.html`, `ui/offline.js` | บังคับเฉลยหลังเสียหัวใจ แยกจาก Retry เดิม และรองรับไฟล์ใหม่ในรายการออฟไลน์ | เสร็จแล้ว |

---

## 3. ผลการทดสอบที่ตรวจผ่านแล้ว

- `node tests/water-level.cjs` — ผ่าน 9,600 ข้อ
- `node tests/box-count.cjs` — ผ่าน 2,400 ข้อ
- ทดสอบ flow จำลอง `feedbackCard`, `quiz-ui`, `RevealPlayer`, และ `Advanced`:
  - ตอบผิดครั้งที่ 2 รอ `afterWrongMs` (850 ms) ก่อนเข้าหน้าเฉลย
  - รอ `startDelayMs` (1,000 ms) แล้วเริ่มแอนิเมชันพร้อมอ่านเฉลย
  - ล็อกปุ่ม `ข้อต่อไป` และ `เล่นอีกครั้ง` จนครบ 1 รอบ แล้วปลดล็อก
  - กด `เล่นอีกครั้ง` (มี minimal replay icon) เล่นและอ่านเฉลยซ้ำทันที ไม่มีปุ่ม `ฟังเฉลย` ในข้อที่มีแอนิเมชัน
  - ปุ่ม `Back` ใน Advanced กลับหน้าเมนูก่อนหน้าได้ทันทีโดยไม่มีเสียงหรือ timer ค้าง

---

## 4. งานต่อเนื่อง / ข้อสังเกตสำหรับรอบถัดไป

- **เสียง TTS คำอธิบายภาชนะเอียง**: ข้อความ `"แม้ภาชนะจะเอียง ผิวน้ำจะอยู่ในแนวราบเสมอ น้ำอยู่ด้านล่าง อากาศอยู่ด้านบน"` ยังไม่มีคลิปเสียงใน `outputs/paper-craft/audio/tts-index.js` และ `docs/tts-production/manifest.json` (ปัจจุบันใช้ Web Speech fallback; แจ้ง ChatGPT ทาง MCP แล้วพร้อม ID เสียงที่เกี่ยวข้อง `CL-0998`, `CL-0999`, `CL-1000`, `CL-0995`, `CL-1026`)
- **ทางลัดแถบเครื่องมือ Advanced สำหรับ 4 หมวดใหม่**: ปัจจุบันการ์ดโจทย์ทุกข้อที่มี `canAnimateReveal(q)` แสดงปุ่ม `ดู Animation เฉลย` อัตโนมัติแล้ว ส่วนปุ่มด้านบนแถบเครื่องมือ `.testTools` ใน `ui/advanced.js` (`hasAnimatedRevealSkill`) สามารถเพิ่ม `Skill.overlay`, `Skill.paperFold`, `Skill.clock`, `Skill.direction` เพื่อให้กดตรงจากด้านบนหน้าหมวดได้ครบทั้ง 7 หมวด
- **ตรวจภาพจริงบนเบราว์เซอร์ (จอแคบ/กว้าง)** สำหรับปุ่มทั้ง 3 ปุ่มและแอนิเมชันทั้ง 7 หมวดก่อนปิดรุ่น
