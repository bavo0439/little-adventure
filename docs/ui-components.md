# ดัชนี UI ของ Little Adventure

ใช้คู่กับ [กติกา UI ใน AGENTS.md](../AGENTS.md) เลือกเฉพาะแถวที่ตรงกับงาน พาธในตารางเริ่มจาก `outputs/paper-craft/` ให้ตรวจโค้ดล่าสุดก่อนใช้งาน

| งาน | จุดเริ่มต้น | สิ่งที่ควรใช้ซ้ำ |
|---|---|---|
| ตัวนับ FPS | `ui/fps-monitor.js` | เปิดจาก Advanced ด้วย `FpsMonitor.toggle()` หน้าหลักแสดงทับทุกฉาก รวมถึง dialog และ iframe ใหม่อัตโนมัติ หน้า HTML ที่เปิดแยกได้ให้โหลด `ui/config.js` แล้วตามด้วย `ui/fps-monitor.js` เมื่อฝังในเกมจะใช้ตัวนับของหน้าหลักร่วมกัน |
| หน้าโหลดเกมเรือ | `ui/game-loading.css` | วาง `#loading` ก่อน `[data-game-stage]` ใช้ status, progress และปุ่มลองอีกครั้ง ลบหน้าโหลดเมื่อเกมพร้อม ดู `naval/index.html` และ `minigames/merchant-raid.html` |
| โหลดเกมและรอผู้เล่นพร้อม | `ui/game-loading.js`, `ui/game-loading.css` | ดู `minigames/merchant-chase.html` โหลด `ui/config.js` และตัวโหลดก่อนสคริปต์เกมแบบ defer แล้วเรียก `GameLoading.mount(prepare)` ท้ายหน้า ก่อน DOMContentLoaded ใช้โครงหน้าโหลดด้านบน ซ่อนปุ่มลองอีกครั้งจนโหลดผิดพลาดหรือเกินเวลารอ |
| เริ่มเล่นจากฉากจริง | `[data-game-ready]` ภายใน `[data-game-stage]` | ให้ `prepare()` รอทรัพยากรที่จำเป็น วาดฉาก คะแนน เวลา และปุ่มที่ยังไม่รับคำตอบ แล้วคืนฟังก์ชันเริ่มเกม เมื่อครบ 100% ระบบเปิดฉากอัตโนมัติ ใช้ปุ่ม `[data-game-start]` ข้อความ “พร้อมแล้ว” กับ SVG เส้นเรียบง่ายที่สื่อถึงเกมนั้น เช่น เรือกับลูกศรสำหรับไล่จับ เริ่มจับเวลา รับคำตอบ และอ่านโจทย์ในฟังก์ชันเริ่มเกมเท่านั้น ระบบเรียกครั้งเดียวเมื่อกดพร้อม |
| ปุ่มและปุ่มย้อนกลับ | `ui/dialog.js` | `button(parent,label,act,cls)` เรียก `labelAction` ให้แล้ว ใช้ `menuBack(previous,parent)` สำหรับ Back |
| แผงออฟไลน์ | `ui/offline.js`, `ui/offline.css` | หน้าเลือกระดับใช้ `Offline.panel()` ส่วนหน้าแรกของ Advanced ทุกทางเข้าใช้ `Offline.panel({reloadOnly:true})` ทั้งสองแบบเปิด `.offlineDownload` เพื่อยืนยันและดูความคืบหน้า เมื่อมีไฟล์ค้าง เลือก “ลองอีกครั้ง” เพื่อโหลดเฉพาะไฟล์ที่ขาด หรือ “โหลดใหม่ทั้งหมด” เพื่อเริ่มรอบใหม่ เมื่อสำเร็จกดปิดเพื่อเปิดเกมชุดใหม่ |
| ไอคอนบนปุ่ม | `art/buttons.js`, `styles.css` | `labelAction`, `lineIcon` และ `.actionIcon` ตรวจชื่อปุ่มที่มีไอคอนอยู่แล้ว เช่น ฟังอีกครั้ง |
| หน้าต่างและข้อความ | `ui/dialog.js`, `styles.css` | `box` ใช้กับ `#gate` และแทนที่เนื้อหาเดิม ส่วน `block` ใช้เพิ่มข้อความในองค์ประกอบที่ระบุ ตรวจสไตล์ `dialog button` และ `:focus-visible` |
| เฉลยเมื่อตอบถูก | `ui/feedback.js` | `feedbackCard` แสดงปุ่มดูเฉลยข้างปุ่มไปต่อ กดดูเพื่อเปิดภาพเคลื่อนไหว ภาพคำตอบ หรือข้อความตามชนิดโจทย์ โดยไปต่อได้ทันที |
| คำถามแบบรูปและเสียงอ่าน | `ui/quiz-ui.js` | `renderQuestionPicture`, `renderChoice`, `speakQuestion` ใช้ `art/complex-equivalence.js` สำหรับคานสมดุลสองชั้นและภาพตัวเลือกผสม ดู `chestReading` เป็นตัวอย่างปุ่มฟังซ้ำ โดยแยกสถานะการฟังของหีบออกจากหน้าอื่น |
| เฉลยบังคับหลังเสียหัวใจ | `ui/reveal-player.js`, `ui/feedback.js`, `art/water-level.js`, `art/box-count.js`, `art/cube-stacks.js`, `art/overlay.js`, `art/paper-fold.js`, `art/clock.js`, `art/direction.js`, `art/visual-reveal.js`, `art/reflections.js`, `art/fold-symmetry.js`, `art/balance.js`, `art/analogy.js`, `art/top-view.js`, `art/equality-reveal.js` (เฉลยเทียบของทั้งสองหมวด), `art/equivalence.js`, `art/complex-equivalence.js`, `art/shadow.js`, `art/cube.js`, `art/perspective.js`, `art/back-view.js`, `quiz-picture.css` | `RevealPlayer.mount` / `setLock`, `VisualRevealArt`, `CubeStackArt.renderReveal`, `.revealControls`, `.revealReplay`, `.revealSpeed`, `.revealPrevious` / `.revealPause` / `.revealNext` (ไอคอนเส้น `⏮️`/`⏭️` จาก `art/buttons.js` เฉพาะสองปุ่มนี้), `.eqExchangeRing` (วงรีจับคู่ B รอบแต่ละชุดแลกของ `EqualityReveal`), `.vrStage`, `.feedbackAction` (เล่นอัตโนมัติ ล็อกปุ่มไปต่อจนจบรอบแรก สลับ 0.5x/1x และเล่นซ้ำไม่จำกัด — ครบ **26/32 หมวด** Phase 1 + 2A + 2B + 2C) |
| ตัวเลือกที่ตอบผิด | `quiz-picture.css`, `ui/quiz-ui.js`, `ui/shop-ui.js` | ใช้ `disabled` คู่กับ `.missedPicture` สำหรับกากบาทแดงและป้องกันการกดซ้ำ ตรวจขอบเขตตัวเลือก CSS ของ `#gate` และ `dialog.fishShopGate` |
| โจทย์ทิศทางและร้านค้า | `gameplay/shop-engine.js`, `ui/shop-ui.js`, `fish-shop.css` | ดู `ShopUI.openDirectionGate`, `computeRelativeTurn`, `evaluateTrade` และ `buildTradeShop` ก่อนเพิ่มตรรกะหรือหน้าร้าน |
| ตัวละครผู้เล่น | `art/little-hero.js` | `LittleHero.walking`, `armed`, `fallen`, `diving` ใช้ชุดและหมวกจาก `PirateShopEngine.sceneLook()` ส่งไปมินิเกมด้วย `sceneUrl()` |
| ร้านโจรสลัด (กระจกลองชุด หมวก ดาบ รองเท้า) | `art/pirate-mirror.js`, `ui/pirate-shop-ui.js`, `pirate-shop.css` | ใช้ `PirateMirror.svg/update`, `PirateShopUI.openFromMap/open`, ปุ่ม `#pirateShopBtn` ใน `#wallet` และ `ShopUI.openDirectionGate` ร่วมกับร้านอื่น |
| ตัวอักษร ก ข ค ง | `ui/quiz-ui.js`, `styles.css` | โจทย์ทั่วไปและโจทย์เข้าร้านใช้ `renderChoice` และ `.choiceLetter` ร่วมกัน |
| ไอคอนและยอดคลังบนแผนที่ | `index.html`, `ui/hud.js`, `art/gold-coin.js`, `art/prize-compass.js` | ตรวจ `#wallet`, `#fishBadge`, `art/currency-icons.js` สำหรับปลาและขนมปังข้าง `#foodCount` และ `art/broken-cannon.svg` กับ `core/cannon-status.js` สำหรับยอดปืนพัง `#brokenCannonCount` และ `PrizeCompass.badge` หลีกเลี่ยงการสร้าง ID ซ้ำ |
| จุดดำน้ำบนแผนที่ | `navigation/dive-spot.js`, `index.html`, `styles.css` | เมื่อเรือเข้าใกล้ กด `#sailToDive` ข้างคันเบ็ด, `#diveBubbles` หรือ `#diveBtn` เพื่อดำน้ำ ปุ่มข้างคันเบ็ดปิดใช้เมื่ออยู่ไกล ใช้ขนาดปุ่มลอยร่วมกับ `#merchantRaidBtn` |
| คลังสมบัติดำน้ำ | `minigames/treasure-dive/inventory.js`, `inventory.css` | ปุ่มหีบข้างแถบหัวใจบนแผนที่และท้ายหน้าดำน้ำ ใช้ DiveInventory แสดงสมบัติที่นำกลับเรือแล้ว |
| แอนิเมชัน | `animation.css`, `animation.js` หรือ CSS ของหน้าต้นแบบ | ค้นชื่อคลาสหรือ `@keyframes` ของเอฟเฟกต์เดิม ตรวจการหยุดเมื่อปิดหน้าและเปิดซ้ำ |

## วิธีเทียบหน้าตา

ตัวอย่างปุ่มฟังซ้ำในร้านค้า ให้เทียบกับปุ่มในคำถามเปิดหีบ ตรวจทั้ง SVG และสไตล์ที่เบราว์เซอร์ใช้จริง เพราะกฎที่ขึ้นต้นด้วย `#gate` อาจไม่ครอบคลุมหน้าต่างอื่น หากต้องใช้รูปแบบเดียวกันให้ใช้คลาสร่วมที่จำกัดขอบเขตกับปุ่มที่เกี่ยวข้อง แล้วทดสอบทั้งหน้าต้นแบบและหน้าใหม่
