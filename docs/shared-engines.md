# ดัชนีระบบกลาง

พาธเริ่มจาก outputs/paper-craft/ ค้นชื่อฟังก์ชันในแถวที่ตรงกับงานก่อนเพิ่มโค้ด สำหรับปุ่มและภาพดู [ดัชนี UI](ui-components.md) สำหรับคำสั่งตรวจดู [การทดสอบ](testing.md)

| งาน | ไฟล์ | จุดเรียกใช้ |
|---|---|---|
| สุ่ม | core/random.js | GameRandom.integer(n) คืน 0 ถึง n−1, pick, shuffle คืนสำเนา ใช้ reset(seed) ในการทดสอบ |
| ยอดคลัง | core/currency-manager.js | CurrencyManager.get, add สำหรับรางวัลที่ผู้เรียกบันทึกเอง ส่วน spend และ trade บันทึกก่อนเปลี่ยนยอดและ refreshHUD ใช้ชื่อ coin, compass, fish, food |
| เซฟ | core/save-manager.js | SaveManager.load, save() คืนผลการเขียน ห้ามเขียนทับเซฟหลักจากโหมดทดสอบทั่วไป |
| [ร้านค้า](shops.md) | gameplay/shop-engine.js และ ui/shop-ui.js | ShopEngine.evaluateTrade, ShopUI.openDirectionGate, ShopUI.buildTradeShop |
| [ร้านชุดโจรสลัด](pirate-shop.md) | gameplay/pirate-shop-engine.js | PirateShopEngine.getWardrobe, purchaseItem, equipItem, removeHat, createPreview, setPreviewItem, previewSummary, refreshHero, sceneLook, sceneUrl |
| ทิศทาง | gameplay/direction-engine.js | DirectionEngine.relative และ rotate ใช้ร่วมใน VoyageClues.directionPuzzle และ ShopEngine.createDirectionQuestion |
| คณิตศาสตร์ | questions/math/math-engine.js | MathEngine.groups, sizes |
| ตั้งค่าโจทย์ | questions/question-settings.js, questions/settings-store.js | QuestionDefaults และ QuestionSettings รายเครื่อง ดู [ดัชนี Config](config-index.md) |
| Dialog | ui/dialog.js | box, button, menuBack |
| เสียง | audio/speech.js | speak, hush |
| เดินเรือ | navigation/navigation.js | PirateNavigation.generate รับ random จากผู้เรียก |
