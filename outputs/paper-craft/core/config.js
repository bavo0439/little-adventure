const GAME_VERSION='1.0';
const CHEST_SIZE=5;
const shallowWaterDistance=100; // Map units from each shoreline
const shipSpeedPerSecond=200; // Map units per second
const small_royal_navy=Object.freeze({id:'01',speed:220,hp:100,damage:10});
const medium_royal_navy=Object.freeze({id:'02',speed:190,hp:200,damage:15});
const large_royal_navy=Object.freeze({id:'03',speed:160,hp:400,damage:25});
const fishTickSecondEasy=12,fishTickSecondNormal=8,fishTickSecondHard=7;
const fishFightLimitSeconds=90;
const fishQuestionSeconds=15;
const dragonTickSecondEasy=8,dragonTickSecondNormal=7,dragonTickSecondHard=6;
const battleThreeNumberChance=25;
const battleThreeNumberExtraSeconds=5;
const fishingDemo=typeof location!=='undefined'&&location.hash==='#fishing';
const fishSpawnTickSeconds=5,fishEmptyTimeoutSeconds=15,fishMaxCount=3;
const basic_fishing_rod={type:'fishing_equipment',subtype:'rod',hp:10,dmg:1,name:'คันเบ็ดธรรมดา'};
const basic_fishing_hook={type:'fishing_equipment',subtype:'hook',hp:2,dmg:1,name:'ตะขอธรรมดา'};
const super_fishing_rod={type:'fishing_equipment',subtype:'rod',hp:15,dmg:1,name:'สุดยอดคันเบ็ด',price:20};
const super_fishing_hook={type:'fishing_equipment',subtype:'hook',hp:5,dmg:2,name:'สุดยอดตะขอ',price:20};
const fishingEquipment={basic_fishing_rod,basic_fishing_hook,super_fishing_rod,super_fishing_hook};
const defaultFishingEquipment={rod:'basic_fishing_rod',hook:'basic_fishing_hook'};
// Percentages per spawn roll. The no-fish weight also sets the flee chance.
const fishStats={
 none:{chance:25},
 small:{chance:40,hp:10,dmg:2},
 medium:{chance:20,hp:20,dmg:4},
 large:{chance:10,hp:50,dmg:10},
 extraLarge:{chance:5,hp:100,dmg:20}
};
const fishFleeChance=fishStats.none.chance;
// One reward fish per ten points of the catch's original HP.
const fishRewardPerHP=1/10;
const fish_conversion_min=2,fish_conversion_max=4;
const food_conversion_min=3,food_conversion_max=5;
// Skull Island is always last. Use the saved map size for existing voyages.
function skullIndex(s){return s.islands.length-1}
const places=['ถ้ำ','ภูเขากะโหลก','น้ำตก'],W=2450,H=1470;

const navalCannons = [
  {level:'easy', hp:100, damage:10},
  {level:'normal', hp:100, damage:15},
  {level:'hard', hp:100, damage:20}
]
const navalShotSeconds=7 // 0 disables Royal Navy fire
