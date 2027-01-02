// Slots are permanent keys in saved log, theme and history. Do not renumber them.
const Skill=Object.freeze({
  classification: 0,
  relationship: 1,
  pattern: 2,
  // Slot 3 retired. Keep subsequent IDs stable for existing saves.
  direction: 4,
  counting: 5,
  comparison: 6,
  sequence: 7,
  causeEffect: 8,
  listening: 9,
  memory: 10,
  instruction: 11,
  paperFold: 12,
  mirror: 13,
  water: 14,
  backView: 15,
  perspective: 16,
  cube: 17,
  listeningSeries: 18,
  topView: 19,
  boxCount: 20,
  shadow: 21,
  foldSymmetry: 22,
  clock: 23,
  analogy: 24,
  waterLevel: 25,
  overlay: 26,
  balance: 27,
  equivalence: 28,
  waterChange: 29,
  waterOverflow: 30,
  concentration: 31,
  complexEquivalence: 32
});
const activeSkillIds=Object.freeze(Object.values(Skill));
const skills=[],advice=[];
function describeSkill(slot,title,hint){
 skills[slot]=title;
 advice[slot]=hint
}
describeSkill(Skill.classification,'จัดกลุ่ม','หาสามอย่างที่เป็นพวกเดียวกันก่อน');
describeSkill(Skill.relationship,'จับคู่สัมพันธ์','ลองนึกว่าสองสิ่งแรกใช้ทำอะไรคู่กัน');
describeSkill(Skill.pattern,'ต่อแบบรูป','มองหาชุดภาพที่ซ้ำกัน แล้วเริ่มนับใหม่');
describeSkill(Skill.direction,'ทิศทาง','ลองใช้นิ้วชี้แล้วหมุนตามคำสั่ง');
describeSkill(Skill.counting,'นับจำนวน','ใช้นิ้วนับทีละชิ้น ชิ้นที่หายไปให้หักออก');
describeSkill(Skill.comparison,'เปรียบเทียบ','ลองเทียบทีละคู่แล้วเก็บตัวที่ตรงคำสั่งไว้');
describeSkill(Skill.sequence,'เรียงลำดับ','ลองเล่าเรื่องตั้งแต่เริ่มจนจบ');
describeSkill(Skill.causeEffect,'เหตุและผล','ลองนึกว่าทำแบบไหนแล้วปัญหาจะหายไป');
describeSkill(Skill.listening,'ฟังเรื่อง','ฟังอีกครั้งแล้วจำว่าใครทำอะไร ที่ไหน');
describeSkill(Skill.memory,'จำภาพ','ลองพูดชื่อภาพเรียงกันเบา ๆ');
describeSkill(Skill.instruction,'ทำตามคำสั่ง','ทำทีละขั้น ใช้นิ้วชี้ตำแหน่งเริ่มต้นไว้');
describeSkill(Skill.paperFold,'พับกระดาษ','เส้นประคือรอยพับ ลองนึกว่าภาพสีส้มสะท้อนข้ามเส้นประทีละด้าน');
describeSkill(Skill.mirror,'ภาพสะท้อนกระจก','ลองสลับซ้ายกับขวา โดยให้ด้านบนอยู่ด้านบนเหมือนเดิม');
describeSkill(Skill.water,'เงาสะท้อนน้ำ','ลองสลับบนกับล่าง โดยให้ด้านซ้ายอยู่ด้านซ้ายเหมือนเดิม');
describeSkill(Skill.backView,'มองจากด้านหลัง','ดูว่ามือที่ยกอยู่ข้างไหน แล้วดูว่าใครบังใคร เมื่อเดินอ้อมไปด้านหลัง ทั้งซ้ายขวาและหน้า หลังจะสลับกัน');
describeSkill(Skill.perspective,'มองวัตถุหลายด้าน','ลองนึกว่ายืนอยู่ตรงด้านที่โจทย์บอก ถ้ามองด้านข้าง ลองดูทีละชั้น ถ้ามองจากด้านบนให้ดูชิ้นบนสุดของแต่ละกอง');
describeSkill(Skill.cube,'กล่องและด้านที่ถูกต้อง','รูปบนสุดกับรูปล่างสุดอยู่ตรงข้ามกัน ส่วนสี่รูปในแถวกลาง รูปที่เว้นกันหนึ่งช่องจะอยู่ตรงข้ามกัน');
describeSkill(Skill.complexEquivalence,'เทียบสิ่งของซับซ้อน','หาของที่อยู่บนทั้งสองคาน แล้วใช้ของชนิดนั้นเทียบน้ำหนักทีละคาน');
describeSkill(Skill.equivalence,'เทียบสิ่งของ','ดูว่าแต่ละชิ้นแทนของอีกชนิดได้กี่ชิ้น แล้วค่อย ๆ เปลี่ยนทีละหน่วย');
describeSkill(Skill.balance,'คานน้ำหนัก','ด้านที่ต่ำกว่าหนักกว่า ลองหาของชิ้นเดียวกันที่อยู่บนคานคนละรูปแล้วเทียบกัน');
describeSkill(Skill.overlay,'ภาพซ้อน','ดูทีละช่อง ถ้าภาพใดมีสีดำ ช่องนั้นจะเป็นสีดำเมื่อซ้อนกัน');
describeSkill(Skill.waterLevel,'ระดับน้ำในภาชนะ','สังเกตรูปทรงภาชนะและแนวผิวน้ำเมื่อน้ำนิ่ง');
describeSkill(Skill.waterChange,'ระดับน้ำเพิ่ม/ลด','ดูว่าน้ำหรือสิ่งของเข้าไปในภาชนะหรือออกจากภาชนะ');
describeSkill(Skill.waterOverflow,'ระดับน้ำล้น','เทียบปริมาณน้ำที่จะเติมกับพื้นที่ว่างของภาชนะ เต็มพอดียังไม่ล้น');
describeSkill(Skill.concentration,'ความเข้มข้นในน้ำ','เทียบจำนวนช้อนต่อปริมาณน้ำที่เท่ากัน');
describeSkill(Skill.analogy,'ความสัมพันธ์ของภาพ','ดูว่าภาพซ้ายบนเปลี่ยนเป็นภาพขวาบนอย่างไร แล้วลองทำแบบเดียวกันกับภาพซ้ายล่าง');
describeSkill(Skill.clock,'นาฬิกา','เข็มยาวชี้เลข 12 คือเวลาเต็มชั่วโมง ใช้เข็มสั้นนับเดินหน้าเมื่อหาเวลาที่ถึง หรือนับถอยหลังเมื่อหาเวลาออกเดินทาง');
describeSkill(Skill.foldSymmetry,'พับกระดาษสมมาตร','ลองพับในใจตามเส้นประ ดูว่าปลายและขอบของลายสีดำจะทับกันพอดีไหม');
describeSkill(Skill.shadow,'เงาดำ','ลองดูขอบหู หาง ปีก หรือขา แล้วฟังให้ดีว่าถามหาตัวที่อยู่หรือไม่อยู่ในภาพ');
describeSkill(Skill.boxCount,'นับกล่อง','นับทีละชั้นรวมกล่องที่ถูกบัง ถ้าถามกล่องที่ติดกับสีดำ ให้นับเฉพาะกล่องที่มีด้านแนบกัน รวมด้านใต้ด้วย');
describeSkill(Skill.topView,'Top View','ลองมองลงมาตรง ๆ ดูเฉพาะด้านบน และให้เส้นสีส้มอยู่ด้านล่าง');
describeSkill(Skill.listeningSeries,'ฟังเรื่องต่อเนื่อง','ลองฟังอีกครั้ง จำจำนวนเริ่มต้น สิ่งที่เปลี่ยน และลำดับของสิ่งของ');
