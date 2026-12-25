# Little Adventure — Paper Craft

รุ่นปัจจุบันดู GAME_VERSION ใน outputs/paper-craft/core/config.js เริ่มจาก [ดัชนีระบบกลาง](docs/shared-engines.md) หรือ [ร้านค้า](docs/shops.md) สำหรับงานที่เกี่ยวข้อง ข้อมูลย้อนรุ่นด้านล่างเป็นประวัติ ให้ใช้ AGENTS.md สำหรับข้อกำหนดปัจจุบันและตำแหน่งไฟล์ชั่วคราว

เปิด `outputs/paper-craft/index.html` ได้ด้วย file:// เหมือนเดิม ใช้ classic scripts เรียงตาม dependency ใน index.html เพื่อให้เล่นบนเครื่องโดยไม่ติดตั้งแพ็กเกจหรือเปิดเซิร์ฟเวอร์ ลำดับสำคัญคือโหลดตัวช่วยและคลัง ก่อน Generator และ Registry จากนั้นโหลด UI และ main.js เป็นลำดับสุดท้าย หลีกเลี่ยง async บน script เหล่านี้

## แผนผังการทำงาน

| โฟลเดอร์ใต้ outputs/paper-craft | ขอบเขต |
|---|---|
| core | สถานะรอบเกม ระดับความยาก ค่าคงที่ ตัวสุ่ม และการบันทึก |
| navigation | สร้างตำแหน่งเกาะและถัง ตรวจชายฝั่ง หาเส้นทาง รับคลิกบนแผนที่ กล้องและเข็มทิศ |
| gameplay | ลำดับเกาะ ขึ้นลงเรือ ผู้เฝ้าเกาะ หีบ คำใบ้ รางวัล และโหมดทดลอง |
| questions | กำหนดทักษะ เลือกแม่แบบ สร้างโจทย์และตัวหลอก จัดชุด ตรวจข้อมูลและตรวจคำตอบ |
| ui | เลือกระดับความยาก เมนู Advanced แสดงโจทย์ รับเครื่องหมาย และเฉลย |
| battle | ฉากมังกร คำนวณโจทย์ จับเวลา และต่อสู้ |
| audio | เสียงพูดภาษาไทย |
| art | ภาพและฟังก์ชันวาดภาพ ไฟล์ art.js, animation.js, CSS และเสียงเอฟเฟกต์เดิมยังอยู่ที่ระดับเกม |

## การตั้งค่าโจทย์ใน Advanced

หน้าสุ่มคละและหน้าแยกหมวดสุ่มระดับจากตัวเลือกที่เปิดของหมวดนั้นโดยตรง หีบในเกมและหีบทดสอบใช้ระดับทักษะตามประวัติของรอบนั้นแล้วเลือกระดับที่เปิดใกล้ที่สุด ค่าที่บันทึกในเบราว์เซอร์เดียวกันและเว็บไซต์เดียวกันจะถูกอ่านอีกครั้งก่อนสร้างชุดใหม่ โดยไม่ต้องเริ่มเกมใหม่

การตั้งค่าระดับโจทย์แยกตามหมวดอยู่ใน `questions/question-settings.js` และแสดงใน Advanced เมื่อเลือกหมวดเฉพาะ บันทึกด้วยคีย์ `little-adventure.question-settings.v1` แยกจากเซฟเกม ใช้กับการสุ่มโจทย์ใหม่ รวมถึงโจทย์ต่อเนื่องและหีบ แต่ไม่เปลี่ยนชุดที่บันทึกไว้หรือการต่อสู้มังกร หากระดับที่ต้องการปิดอยู่ ให้เลือกระดับที่เปิดใกล้ที่สุด ถ้าห่างเท่ากันให้สุ่ม

การเปิดคำถามย้อนกลับอนุญาตให้สุ่มทั้งสองทิศทาง มุมมองเด็กและมองวัตถุหลายด้านเปิดโดยปริยาย ส่วนกล่อง พับกระดาษ กระจก และเงาน้ำเริ่มปิด เมื่อเพิ่มหมวดใหม่ให้ตรวจทั้งตัวสร้างโจทย์ ภาพประกอบ การตรวจคำตอบ และ `tests/question-settings.cjs`

## Math Engine ใน questions/math/

- math-engine.js รวม API และค่าความยากของสมการ ตัวเลือกตัวเลขแบบ quiz เป็นข้อความพร้อมดัชนี k ส่วน generate ให้ตัวเลขสำหรับฉากต่อสู้
- math-generator.js สร้างสมการบวกลบ จำนวนในภาพ การเปรียบเทียบ และจำนวนในเหตุการณ์ซื้อของหรือหยิบออก
- การลบสุ่มตัวลบอิสระ เมื่อผลจะติดลบให้สลับตัวเลขในสมการและตรวจผลระหว่างทาง หากสลับแล้วยังผิดขอบเขตให้สุ่มใหม่ ผลลัพธ์ศูนย์ยังเกิดได้เมื่อจำนวนเท่ากัน โจทย์ฟังจะจัดยอดที่มีกับยอดที่ใช้ก่อนสร้างเรื่อง
- math-choices.js สุ่มตัวเลือกตัวเลขไม่ซ้ำและตรวจช่วงที่กำหนด
- ตัวสร้างโจทย์แต่ละหมวดยังรับผิดชอบข้อความ ฉาก และตัวเลือกที่เป็นคำ ส่วน battle/fire-math.js จัดเวลาและการลองตอบ หีบใช้ QuestionEngine.grade และ IslandFlow.submit

```js
MathEngine.generate({operands:3,maxResult:20,choiceCount:4})
MathEngine.generate(MathEngine.levels.normal)
MathEngine.choices(6,{min:0,max:10,count:4})
MathEngine.quiz(6,'story')
```

ทดสอบแยกด้วย `node tests/math-engine.cjs` โดยโหลดเฉพาะ core/random.js และไฟล์ใน questions/math/

## เพิ่มหมวดคำถาม

1. เพิ่มชื่อใน `questions/skills.js` ด้วยหมายเลขใหม่ต่อท้าย และเรียก describeSkill พร้อมชื่อไทยและคำแนะนำ ห้ามใช้เลขเดิมซ้ำหรือเปลี่ยนเลขเดิม เพราะเซฟใช้เลขเหล่านี้
2. เพิ่มชุดข้อมูลใน `questions/bank/` หรือ Generator ใน `questions/generators/` แล้วเพิ่ม script ใน index.html ก่อน question-registry.js หากเพิ่มแบบรูปภาพทั่วไป ดูตัวอย่าง direction.js ที่เรียก VisualQuestions.define ระบบจะลงทะเบียนให้เอง
3. สำหรับ Generator เฉพาะทาง ให้ลงทะเบียนใน `questions/question-registry.js` พร้อมฟังก์ชันสร้างรายข้อ และ series ถ้ารองรับหลายข้อจากฉากเดียวกัน ดูตัวอย่าง perspective และ listeningSeries
4. ผลลัพธ์ต้องเก็บเป็น JSON ได้ ฟิลด์ q คือข้อความ a เป็นข้อความ 4 ตัวที่ไม่ซ้ำ k คือดัชนีคำตอบถูกเริ่มจาก 0 และ why คือคำอธิบาย เก็บข้อมูลฉากพร้อมคำถามเสมอ เพื่อให้โหลดเซฟแล้วได้รูปเดิม
5. ถ้าต้องวาดภาพชนิดใหม่ ให้แยก renderer ใน art และเชื่อมกับ ui/quiz-ui.js และ ui/feedback.js ห้ามสุ่มใหม่ตอนวาดหรือกดฟังซ้ำ
6. เพิ่มกรณีทดสอบและปรับยอดทักษะกับแม่แบบที่คาดหวังใน tests และ work/check-*.cjs ให้ตรงกับคลัง

## ตัวอย่างใช้หลังเริ่มรอบ

```js
QuestionEngine.generate('memory')
QuestionEngine.generate({
  category: 'perspective', difficulty: 'normal', series: true, count: 5
})
QuestionEngine.practiceSeries(Skill.listeningSeries)
```

count เป็นจำนวนสูงสุด บางฉากมีข้อที่แตกต่างกันเพียง 2–3 ข้อ หากไม่มี series จะคืน null เมื่อขอชุด ถ้าไม่ระบุ difficulty ระบบเลือกระดับตามประวัติทักษะของผู้เล่น ระดับทักษะเป็นคนละส่วนกับระดับเกมที่กำหนดหัวใจและเวลาต่อสู้

หีบเรียก QuestionEngine.generateChest(i) ครั้งเดียวแล้วเก็บ questions กับ count ลงเกาะ การเรียกซ้ำจะเปลี่ยนประวัติการสุ่ม ใช้ grade เพื่อตรวจคำตอบและเครื่องหมาย จากนั้น IslandFlow.submit ปรับหัวใจและรางวัล

ตัวเลือกภาพทั่วไปมีภาพถูก ตัวหลอกใกล้เคียง 1 ภาพ และตัวเลือกอื่นอีก 2 ภาพ กฎนี้อยู่ที่ questions/distractor.js ส่วนภาพพับกล่องและมุมมองใช้เรขาคณิตของแต่ละ Generator

## Advanced สำหรับทดสอบด้วยตนเอง

เปิด outputs/paper-craft/advanced.html หรือกด Advanced ในหน้าเลือกระดับหรือปุ่มเฟืองบนแผนที่ ระบบใช้สถานะทดสอบชั่วคราวและปิดการอ่านเขียนเซฟผ่าน SaveManager

เก็บโค้ดสมุดกัปตันไว้ใน backups/captain-book-v0.62.zip แยกการเลือกระดับไว้ใน ui/levels.js และโจทย์จากการแตะสัตว์บนเกาะไว้ใน gameplay/guardian-lesson.js

- Boss Fight Demo เปิดเดโมมังกรเดิม
- คละทุกหมวด สุ่ม 10 หมวดต่างกันต่อชุด ระดับทักษะคละกัน
- เลือกหมวด แสดง 10 ข้อจากหมวดเดียวกัน หน้าตรวจโจทย์แสดงเรื่องเล่าและภาพจำไว้ให้ตรวจได้ตลอด กดคำตอบเพื่อตรวจหรือกดดูเฉลย
- เปิดหีบ เลือกระดับแล้วเรียก chestRun จากสถานะหลังชนะผู้เฝ้าเกาะแรก กดออกจากการทดสอบเพื่อกลับเมนู
- ทดสอบด้วย node tests/advanced-ui.cjs แล้วเปิด work/check-advanced.html?advanced=1 ในเบราว์เซอร์ทดสอบ

## ตรวจสอบและกู้คืน

- ใช้ `node tests/run.cjs` จากโฟลเดอร์โปรเจกต์ รวมชุดทดสอบเดิมใน work ไม่ต้องติดตั้ง npm
- หากต้องการจำลองการสุ่ม ใช้ GameRandom.reset(421) ก่อนสร้าง state ใหม่ แล้วทำขั้นตอนเดิม ใช้ GameRandom.reset() เพื่อกลับสู่การสุ่มปกติ
- ทดสอบการย้ายเซฟด้วยโปรไฟล์เบราว์เซอร์ทดสอบแยกเท่านั้น เรียก `node tests/browser-save.cjs old` และเปิด work/save-resume.html หลังเห็น PASS ให้เรียก `node tests/browser-save.cjs new` แล้วรีโหลด URL เดิมในโปรไฟล์เดียวกัน
- ตรวจสอบสำเนา v0.4 ด้วย `node Restore-v0.4.cjs --check` หากต้องการย้อนรุ่นใช้ `node Restore-v0.4.cjs --restore` ซึ่งสำรองไฟล์ที่จะถูกแทนที่ใต้ backups ก่อนคัดลอกไฟล์ v0.4 กลับ พาธที่เพิ่มใน v0.5 จะยังคงอยู่และ v0.4 จะไม่โหลดไฟล์เหล่านั้น
- สำเนาโค้ดไม่รวมข้อมูลของผู้เล่นใน localStorage ใช้เบราว์เซอร์ โปรไฟล์ และพาธเกมเดิมเพื่อเล่นต่อ ไม่อัปโหลดอัตโนมัติ

## Rollback v0.6

Run `node release.cjs 0.6 --check` to verify the snapshot. Use `node release.cjs 0.6 --restore` only on request. This backs up current game files and restores the pre-Phase 5 build. Browser storage and hosted copies are separate.

## Phase 5 camera and rollback v0.61

The zoomed sea uses navigation/camera.js to translate a padded SVG inside .seaViewport. cam describes the visible world. The SVG viewBox includes extra space. Keep input mapped through getScreenCTM().inverse(). The full map and landing views use the unpadded viewBox. Run `node release.cjs 0.61 --check` to verify, or `node release.cjs 0.61 --restore` to restore on request.

## Phase 7 routing and rollback v0.62

Call SeaRoutes.prepare() immediately after Coast.prepare() in main.js. The grid is rebuilt per voyage and stays out of saves. The path(dest, start) API keeps the exact destination, uses a direct route through clear water, or uses eight-direction A* and removes unnecessary turns. Test with `node tests/sea-routes.cjs`. Verify via `node release.cjs 0.62 --check`. Restore on request via `node release.cjs 0.62 --restore`. The active release tool stays in place so newer snapshots remain accessible after rollback.
