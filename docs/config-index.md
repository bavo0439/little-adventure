# ดัชนี Config ของ Little Adventure

พาธอ้างอิงจาก [outputs/paper-craft/](../outputs/paper-craft/) เริ่มที่แถวของระบบที่จะปรับ ค้นชื่อค่าหรือกลุ่มในไฟล์นั้น แล้วเปิดเฉพาะจุดที่นำค่าไปใช้เมื่อจำเป็น

| งาน | ไฟล์ | จุดเริ่มต้น |
|---|---|---|
| รุ่นเกมและจำนวนข้อในหีบ | core/config.js | GAME_VERSION, CHEST_SIZE |
| อัตราใช้อาหารขณะเดินเรือ | core/config.js | TravelFoodConfig.distancePerTick ระยะต่อครั้ง, tenthsPerTick จำนวนหน่วยย่อยของอาหาร (หนึ่งหน่วยย่อยเท่ากับหนึ่งในสิบ) |
| ความยาก จำนวนเกาะ หัวใจ | core/difficulty.js | levels |
| แผนที่ ความเร็วเรือ ตำแหน่งเริ่มต้น เส้นทาง กล้อง | navigation/config.js | W, H, shipSpeedPerSecond, NavigationConfig.start, islands, routes, camera |
| การเปิดหมอก ระยะเก็บถัง จังหวะเดินและระยะขึ้นเรือ | navigation/config.js | NavigationConfig.exploration, movement |
| เรือรบลาดตระเวน ระยะ โอกาสพบ เวลาหาเส้นทางซ้ำและ FPS เรือไกล | navigation/royal-navy-config.js | NavyPatrolConfig |
| สถานะเรือรบ ปืน เวลาโหลดและยิง รางวัล ค่าซ่อม โจทย์ปืน | naval/config.js | ชนิดเรือ, navalCannons, NavalConfig, NavalMathConfig |
| สู้มังกรและโจทย์ร่วมกับเกมตกปลา | battle/config.js | dragonTickSecond, battleThreeNumber, battleMissingAddendChance, DragonConfig |
| คำใบ้ทิศทาง จังหวะพูดและรางวัลเข็มทิศ | gameplay/voyage-config.js | VoyageConfig, firstTryCompasses |
| เวลาเปิดหีบ เหรียญและช่วงสุ่มโบนัสเกาะกะโหลก | gameplay/voyage-config.js | ChestConfig.coinReward, ChestConfig.bonus (small, food, mediumCoin, largeCoin) |
| ตกปลา อุปกรณ์ อัตราเกิด พลัง รางวัลและเวลา | gameplay/fishing-config.js | fishStats, fishingEquipment, FishingConfig.missDamageRatio |
| ตำแหน่งจุดตกปลา ความเร็วปลา ปลากระโดดและฟองคำตอบ | gameplay/fishing-config.js | FishingConfig.spots, swim, jump, quiz |
| ร้านค้าและอัตราแลก | gameplay/shop-config.js | fish_conversion, food_conversion, ShopConfig |
| เรือสินค้า ไล่จับ เวลารอเชื่อมกับแผนที่และแอนิเมชันปล้นเรือ | minigames/merchant-raid/config.js | CHASE, MAP.handshakeMs, PULSE, DEFAULT_CONFIG.animation และ DEFAULT_CONFIG สำหรับกติกา |
| ค่าเริ่มต้น Settings และการรองรับรายหมวด | questions/question-settings.js | QuestionDefaults.mix, mixStep, levels, master, shipped |
| สุ่มโจทย์ เลื่อนระดับ ชุดต่อเนื่องและจำนวนข้อ Advanced | questions/config.js | QuestionConfig.progress, storySizes, practiceSizes, listeningPracticeMin, previewCount, previewAttempts |
| เวลาจำภาพ การเลี่ยงโจทย์ซ้ำ พับกระดาษ ระดับน้ำและค่ารายหมวด | questions/config.js | QuestionConfig.memory, visual, paperFold, waterLevel |
| คณิตศาสตร์และตัวเลือกตัวเลข | questions/math/config.js | MathConfig.levels, expression, choices, quiz, counting, inventoryLimits |
| เสียงอ่าน จังหวะและเวลารอ | audio/config.js | speechPauseMs, SpeechConfig |
| ข้อความ FPS เวลาดาวน์โหลด เวลาโหลดเกม จังหวะร้านค้า ทองเริ่มต้นและรางวัล Advanced | ui/config.js | UiConfig.gameLoadTimeoutMs สำหรับหน้าโหลดเกม, UiConfig.advancedStartingGold สำหรับกระเป๋าใหม่, AdvancedRewards |

## Settings และ Questions

- ค่าเริ่มต้นอยู่ใน question-settings.js ส่วน settings-store.js สร้าง QuestionSettings และอ่านเขียนค่ารายเครื่องด้วยรูปแบบเซฟเดิม ค่าที่บันทึกไว้มีผลก่อนค่าเริ่มต้น
- ชื่อที่ลงท้าย Support ใน shipped ระบุความสามารถของหมวด ส่วน reversible, negation กำหนดค่าเริ่มต้นของสวิตช์ที่รองรับ
- ระดับโจทย์ผูกกับสามระดับในคลังเดิม ชุด practiceSizes ต้องเรียงต่อเนื่องจากน้อยไปมากและสอดคล้องกับจำนวนคำถามที่เรื่องหนึ่งรองรับ ตารางที่เริ่มด้วย 0 ใน foldSymmetry และ shadow ใช้เลขระดับเป็นดัชนีโดยตรง
- เมื่อปรับ paperFold ให้ recentPatterns น้อยกว่าจำนวนคู่รูปทรงกับตำแหน่งที่ใช้สำรอง และ recentImages น้อยกว่า attempts ลบ fallbackAt เพื่อให้เหลือภาพที่ยังไม่ซ้ำ
- หน้า visual-practice.html โหลด questions/config.js และ questions/math/config.js ร่วมกับเกมหลัก หน้า naval/index.html ใช้ naval/config.js และ ui/config.js ร่วมกับแผนที่
- เมื่อเพิ่มไฟล์ ให้ตรวจลำดับ script ก่อนโมดูลที่ใช้งาน รวมถึงตัวโหลดในชุดทดสอบที่เปิดบางไฟล์โดยตรง ระบบออฟไลน์อ่านรายชื่อสคริปต์จาก HTML
