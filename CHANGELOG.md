# บันทึกส่งงาน Little Adventure

เพิ่มท้ายไฟล์ครั้งละหนึ่งบรรทัดหลังแก้ไข ใช้รูปแบบ รุ่น | โมดูล | ผลและไฟล์สำคัญ | ผลทดสอบ | งานค้างหรือผลข้ามโมดูล

- v0.8 | ฐานเดิม 28 หมวด จุดตกปลาและปลากระโดด
- v0.81 | Voyage | คำใบ้ถังและคำถามทิศทาง ลองใหม่และสะสมเข็มทิศ
- v0.81 | Treasure Chest + Audio | ลองตอบภาพซ้ำ เล่นครบห้าข้อเมื่อหัวใจหมด ป้องกันปุ่มค้างเมื่อเสียงขาดตอน | ทดสอบจำลองแล้ว รอตรวจมือถือ
- v0.81 | Game Master | แยกคู่มือและพรอมป์ รวมเอกสารในชุดย้อนรุ่น ยังไม่เผยแพร่
- v0.81 | Game Master | Translated docs/prompts.md into English | Verified 11 prompts and guide paths | Documentation only
- v0.81 | Game Master | รวมไฟล์ชั่วคราวของทุกโมดูลใน temp/ ปรับสคริปต์ build และทดสอบ ล้างโปรไฟล์และผลทดสอบเก่า คง ZIP ส่งมอบใน work/
- v0.81 | Game Master | ลบกฎไฟล์ชั่วคราวที่ซ้ำจากคู่มือและพรอมป์ เก็บกฎไว้ใน AGENTS.md ที่เดียว

- voyage ปรับบทมอนสเตอร์และปริศนาทิศสลับด้านใน voyage-clues.js, clue-flow.js, docs/voyage.md และ tests/voyage-directions.cjs ผ่าน 128 ปริศนา 12 encounters และตรวจเวลาอ่านซ้ำ คงเส้นทางเดิม ไม่แก้โมดูลอื่น

- v0.9 | Game Master | บันทึกรุ่นพร้อมบทพูดและปริศนาล่าสุด ปรับ test-island-flow ให้ตรงกับคำใบ้ถังและทิศทาง ผ่าน node tests/run.cjs
- settings — questions/question-settings.js, ui/advanced.js, ui/advanced.css, docs/settings.md เพิ่ม master รายหมวดในเครื่อง คงระดับเดิมและตัดหมวดที่ปิดออกจากการสุ่ม ผ่าน tests/question-settings.cjs และ tests/advanced-ui.cjs ใน Chrome ครบ 28 หมวด ไม่เปลี่ยนเซฟเกมหลัก
- Advanced/Quiz — ui/quiz-ui.js, quiz-picture.css, ui/advanced.css ขยายภาพโจทย์และตัวเลือกตามหน้าจอ โดยเฉพาะกล่อง จัดภาพแนวกว้างแถวละ 2 ข้อ ผ่าน Advanced 28 หมวดและตรวจแผ่นคลี่ 3 ขนาดใน Chrome ไม่เปลี่ยนการสุ่มหรือเฉลย
- settings — questions/question-settings.js, ui/advanced.js, tests/advanced-ui.cjs, docs/settings.md ให้ทดสอบรายหมวด 10 ข้อตามระดับที่เปิดแม้ master ปิด ไม่กระทบเกมหลักหรือสุ่มคละ ผ่าน node tests/question-settings.cjs และ Advanced UI ใน Chrome 28 หมวด
- questions | questions/generators/paper-fold.js, art/paper-fold.js | สุ่มรอยพับ 2 ชั้นซ้าย/ขวา และ 4 ชั้นครบสี่มุม พร้อมภาพและเฉลยตามทิศ ผ่าน 3,000 โจทย์ทั้งแบบปกติและย้อนกลับ คำตอบถูกข้อเดียว ไม่แก้หมวดอื่น
- mini-games | outputs/paper-craft/core/config.js, docs/mini-games.md | Added fishing parameters and pending rules. Config assertions and node tests/fishing.cjs passed. No gameplay or other module behavior changed.
- mini-games | index.html, main.js, core/config.js, core/save-manager.js, navigation/fishing.js, gameplay/fishing-game.js, art/fishing-scene.js, fishing.css, battle/fire-math.js, docs/mini-games.md, tests/fishing-game.cjs | Fishing with 10 variants, crew rewards, isolated #fishing demo and shared dragon math with unchanged timing. Fishing, browser gameplay, math-engine and save-manager tests passed.
- mini-games | art/fishing-scene.js, gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs | Reused map ship and dragon captain with rod. Fish turn and dive down-right on attacks, line tracks mouth. Fishing and browser tests passed. Map and dragon behavior unchanged.

- Game Master | ส่งลิงก์ทดสอบในเครื่องหลังแก้เกม ใช้ work/local-game.cjs และเผยแพร่เฉพาะเมื่อสั่งโดยตรง
- Game Master | บันทึกคำสั่ง dev deploy สำหรับ URL ใหม่บน DropHTML และ prod deploy สำหรับไซต์ Netlify ที่กำหนด เผยแพร่เฉพาะเมื่อสั่งโดยตรง
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Small fish at 30% of previous width, 1/2/3/4 sizing, down-right facing and idle swimming. Fishing, browser and motion checks passed. No other modules changed.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs | Slower escape with a brief reel-back and faster tail beats. Browser gameplay and motion tests passed. No other modules changed.
- mini-games | fishing.css, gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Halved recoil, stronger tail kicks, face boat during reel-in and turn away at rest. Browser gameplay and motion tests passed. Other modules unchanged.
- mini-games | docs/mini-games.md | บันทึกสถานะ Fishing ลิงก์เดโมในเครื่องและผลทดสอบล่าสุดสำหรับทำงานต่อ ไม่เปลี่ยนโค้ดเกมหรือโมดูลอื่น
- mini-games | core/config.js, gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Fishing gear, new movement formulas, fish stats and large/whale sizes. Fishing, motion, equipment and save tests passed. No other gameplay changed.
- mini-games | ui/advanced.js, gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Advanced Fishing and immediate Call Fish with random replacement at capacity. Advanced, fishing game and map fishing tests passed. Main save isolated.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Hooked fish face away continuously, fast tail every 5s and on correct answers only. Motion, gameplay and Advanced tests passed. Damage timing unchanged.
- mini-games | ui/advanced.js, tests/fishing-game.cjs, docs/mini-games.md | Advanced Fishing inherits selected difficulty. Browser checks passed for Easy/Normal/Hard math and attack timing, default entry, isolated save and regular Fishing.
- mini-games / dragon | core/config.js, battle/fire-math.js, gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Shared 25% three-number draw and 5s bonus. Dragon resets per question, fishing extends current tick only. Timing, math, fishing, motion and Advanced all levels passed.
- mini-games | art/fishing-scene.js, gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Vertical catch animation with X eye, full-size submerged tail and delayed result. Browser catch, whale, motion and gameplay passed. Rewards and other modules unchanged.
- mini-games | index.html, ui/hud.js, core/config.js, tests/fishing-game.cjs, docs/mini-games.md | Blue fish badge in map wallet, catch rewards HP/10. Fishing, whale and wallet browser tests passed. Existing balances unchanged.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs | Reused map fish badge for Fishing score and catch reward. Browser test passed. No other modules changed.
- mini-games | sound-art.js, sound-effects.js, gameplay/fishing-game.js, battle/fire-fight.js, ui/quiz-ui.js, tests/fishing-game.cjs, tests/chest-ui.cjs | Fish pull and lift sounds, correct chime, shared buzzer for fishing, boss and chest. Chrome fishing, bossSound and chest tests passed.
- mini-games | gameplay/fishing-game.js, art/fishing-scene.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Continuous swim and tail motion, squint and bubbles, long kelp. Gameplay, timing, motion, catch, whale and Advanced passed. No other modules changed.
- mini-games | gameplay/fishing-game.js, sound-effects.js, sound-art.js, tests/fishing-game.cjs | Removed tick audio synthesis and obsolete combined preview. Fishing sound sequence and timing passed. Other effects unchanged.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs | Hooked fish pivot at the mouth with variable tail beats and stronger resistance on reel-in. Motion, gameplay and whale checks passed. Other modules unchanged.
- mini-games | art/fishing-scene.js, gameplay/fishing-game.js, tests/fishing-game.cjs | Correct answers animate captain lean, wrist and rod with line anchored to moving tip. Motion, catch and gameplay passed. Dragon artwork unchanged.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Overhead backswing and matched fish displacement with return to net position. Landscape/portrait motion, catch, whale and gameplay tests passed. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | 0.8s hold with squint, rapid tail and bubbles then independent swim-back. Motion both orientations, fishing, catch and whale passed. No other modules changed.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Double visual pull capped at boat. Motion, catch and whale passed. No damage or other module changes.
- mini-games | art/fishing-scene.js | Single squint eye on correct answers. Motion and catch passed. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs | Play victory music at fishing reward and stop on exit. Browser test passed for win and escape. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Catch dialog shows matching fish, reward and blue badge. Reward and gameplay checks passed. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Thai narrator for entry, arrival and results. Empty timeout exits after speech. Mock speech checks, Advanced, motion and reward passed. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Added comma after เย้ in win dialog and narration. Fishing browser test passed. Other modules unchanged.
- audio | outputs/paper-craft/audio/speech.js, docs/audio.md | ทุกโมดูลใช้เวลาหยุดกลาง จุลภาค 500 ms ช่องว่างคู่ 300 ms | ผ่าน tests/chest-speech.cjs และทดสอบเวลาจำลองรวมถึงยกเลิกกลางช่วงหยุด
- audio | outputs/paper-craft/audio/speech.js, docs/audio.md | TTS ทุกโมดูลหยุดช่องว่างคู่ 400 ms เดี่ยว 300 ms จุลภาคคงเดิม | ผ่าน tests/chest-speech.cjs และทดสอบเวลาจำลอง speak กับ speakLines
- mini-games | core/config.js, gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | 60s fishing deadline from fish selection. Timeout, gameplay and bonus timing passed. Speech mock updated to capture whole lines. Other modules unchanged.
- mini-games | art/fishing-scene.js, fishing.css, gameplay/fishing-game.js, sound-art.js, sound-effects.js, audio/speech.js, tests/fishing-game.cjs, docs/mini-games.md | Entry, cast, splash, circling and excited Thai bite cue. Browser gameplay, Advanced, motion, timeout, timing, whale and cancellation passed. Speech style opt-in only.
- mini-games | art/fishing-scene.js, gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | B float, short leader, 3s tight orbit and half-hook at mouth. Fishing, Advanced, motion, deadline and whale checks passed. No other modules changed.
- mini-games | gameplay/fishing-game.js | Hook behind fish, line anchored to hook eye and rod tip. Fight preview and motion tests passed. Other modules unchanged.
- mini-games | art/fishing-scene.js, gameplay/fishing-game.js, fishing.css | Hook tip curls in front of the lip while shank remains behind fish. Fight preview and motion passed. Other modules unchanged.
- mini-games | gameplay/fishing-game.js, tests/fishing-game.cjs, docs/mini-games.md | Hold bite 1s independent of narration, start 60s limit on fight entry. Deadline, gameplay and Advanced passed. Other modules unchanged.
- mini-games / dragon | core/config.js, battle/fire-math.js, battle/fire-fight.js, art/fireballs.js, gameplay/fishing-{game,quiz}.js, index.html, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Shared missing-number equations, Fishing clouds, colliding bubbles and hidden 15s cycle. Math, timing, bubbles, motion, deadline, gameplay, Advanced and bossSound passed.
- mini-games | core/config.js, gameplay/fishing-game.js, gameplay/fishing-quiz.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Single fading equation cloud, 90s red-to-green remaining-time bar. Deadline, gameplay, clouds, bubbles, timing and motion passed. Dragon unchanged.
- mini-games | gameplay/fishing-game.js, fishing.css, tests/fishing-game.cjs, docs/mini-games.md | Thicker energy bar, arm badge and one female narrator warning at 20%. Deadline and cloud checks passed. Other modules unchanged.
- mini-games | fishing.css | Doubled energy icon and added scalloped cartoon equation cloud with blue shading. Portrait and landscape cloud checks passed. Other modules unchanged.
- art / mini-games | docs/art.md | บันทึกงานภาพ Fishing ทั้งฉาก ปลา 10 แบบ ไอคอน อุปกรณ์ แอนิเมชัน และวิธีตรวจภาพ ตรวจลิงก์และคู่สีเทียบโค้ดแล้ว ไม่มีการแก้เกมหรือโมดูลอื่น
- art | outputs/paper-craft/animation.css ปรับเรือ pirate-map ลอยและเอียงเหลื่อมจังหวะ ตรวจภาพ SVG ขนาดมือถือและจอใหญ่ใน Edge ผ่าน เริ่มแล่นยังใช้รอบเดิม 3.8 วินาที ไม่แก้ระบบเดินเรือ
- art | outputs/paper-craft/animation.css ปรับคลื่นใต้เรือและฟองท้ายเรือ pirate-map ตามรอบลอย 3.8 วินาที ตรวจ SVG ใน Edge ขนาดมือถือและจอใหญ่ 4 จังหวะ จอดและแล่นสองทิศผ่าน ไม่แก้ระบบเดินเรือ
- art | outputs/paper-craft/art/ship.js และ animation.css ปรับใบเรือ 5 ผืนและธงตามรอบลอย เพิ่มคลื่นหัวเรือขณะแล่น ตรวจ node --check และ SVG 6 จังหวะใน Edge ขนาดมือถือและจอใหญ่ผ่าน ไม่แก้ระบบเดินเรือ

- v0.91 | Game Master | บันทึกเกมล่าสุด ปรับ work/test-fire.cjs ให้โหลด config และตรวจช่องว่างกับเสียงตามระบบมังกร ผ่าน node tests/run.cjs
- Game Master | Prepared local Git repository and ignore rules for game source, assets, tests and tooling. No upload.
- Game Master | Configured GitHub SSH origin and prepared local SSH setup helper. No push.
- Game Master | Verified GitHub SSH repository access and prepared initial local Git snapshot.

- Game Master | Renamed project root to little-adventure and updated onboarding paths and local helpers.

- voyage ปรับ voyage-clues.js ให้สุ่มถามทิศหรือด้านแบบสั้นหลังเกาะแรก อัปเดต docs/voyage.md และ tests/voyage-directions.cjs ผ่าน 32 ปริศนาและ 12 กรณีการตอบ คงถัง เกาะแรก และเกาะใหญ่เดิม
- เพิ่มโมดูล CurrencyTrading และ Food พร้อมไอคอนขนมปัง SVG ในกระเป๋า เปิด Advanced > Fish Market > Shops ได้ 3 ร้านเต็มจอพร้อม Back ยังไม่แลกจริง ทดสอบ Chrome ผ่านทั้ง 3 ร้านและตรวจเซฟจำลองแล้ว

- Advanced / CurrencyTrading | outputs/paper-craft/ui/advanced.js, outputs/paper-craft/gameplay/currency-trading.js | เปลี่ยนชื่อปุ่ม Fish Market เป็น Shops และปรับชื่อปุ่มร้าน 3 ร้านเป็น Fish Shop, Food Shop, Compass Shop แบบไม่มีคำอธิบายแลกเปลี่ยนและลูกศร คงการนำทาง ปุ่ม Back และสถานะเกมเดิม | ผ่าน node --check และทดสอบ Chrome ครบทั้ง 3 ร้าน ปุ่ม Back และแยกเซฟ
- Advanced / Fish Shop | outputs/paper-craft/art/fish-shop.png, outputs/paper-craft/fish-shop.css, outputs/paper-craft/gameplay/currency-trading.js, outputs/paper-craft/index.html | เพิ่มหน้าจอเต็มจอ Fish Shop พร้อมภาพแผงขายปลาจาก Gemini ตราชั่งสองถาด (เหรียญทองวางแบนซ้าย ปลาตา X นอนขวา) ตัวเลข dummy ปลา/เหรียญเริ่มที่ 0 และปุ่มควบคุม +/- แยก 4 ชุด (ปลา 1, 2, 3 ตัว และเหรียญ 1) คง Back ร้านอื่น ตำแหน่งเรือ และเซฟเดิม | ผ่าน node --check และทดสอบ Chrome ทั้ง desktop 1280x720 และ portrait 500x892 พร้อมตรวจภาพหน้าจอแล้ว
- Advanced / Fish Shop | outputs/paper-craft/gameplay/currency-trading.js, outputs/paper-craft/fish-shop.css | เปลี่ยนปุ่มปลาเป็น 2 ชุด (ปลา 1 และ 5 ตัวแบบนอนตา X) เรียงแถวเดียวซ้ายไปขวา เหรียญ 1 + ช่องว่างชัด + ปลา 1 และ 5 ตัวขนาดเท่ากัน จัดยอดรวมปลา/เหรียญกึ่งกลางด้านบนพร้อมขยายไอคอนและตัวเลขยอดรวมเป็น 2.5 เท่า คง Back ร้านอื่น ตำแหน่งเรือ และเซฟเดิม | ผ่าน node --check และทดสอบ Chrome ทั้ง desktop 1280x720 และ portrait 500x892 พร้อมตรวจภาพหน้าจอแล้ว
- Advanced / Fish Shop | outputs/paper-craft/gameplay/currency-trading.js, outputs/paper-craft/fish-shop.css | แยกการอัปเดต DOM ใน sync() เฉพาะสกุลที่เปลี่ยนไม่ให้แตะยอดเหรียญตอนกดปลา และเพิ่มการกัน text selection/tap highlight (-webkit-user-select, selectstart, pointer-events:none, isolation:isolate, ::selection transparent) โดยคง keyboard focus ของปุ่มไว้ | ผ่าน node --check, MutationObserver ยืนยัน 0 DOM mutation บนยอดเหรียญตอนกดปลารัว ๆ และตรวจเบราว์เซอร์จริงทั้ง desktop 1280x720, mobile 412x892/500x892, Tab/Enter/Space และ Back/เซฟแล้ว
