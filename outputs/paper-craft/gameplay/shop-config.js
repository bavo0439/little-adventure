const ShopConfig=(()=>{
 const {coinIconSvg,fishIconSvg,breadIconSvg}=CurrencyIcons;
 const {fishChalkboardSvg,foodChalkboardSvg,fishBalanceSvg,foodBalanceSvg,lyingFishGroup,coinGroupSvg}=ShopArt;
 return {
   'Fish Shop':{
     id:'fish',
     className:'',
     destination:'ตลาดปลา',
     gateLabel:'คำถามทิศทางตลาดปลา',
     backdrop:'art/fish-shop.png',
     backdropAlt:'Cartoon fish market stall with a merchant and fish lying in rows',
     inventoryAria:'คลังเหรียญทองและปลาปัจจุบัน',
     rateMin:()=>fish_conversion_min,
     rateMax:()=>fish_conversion_max,
     greetingLine:rate=>`จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา ${rate} ตัวแลกได้ 1 เหรียญทอง`,
     datasetKeys:{net:'lastNetCoins',debited:'lastDebitedFish',adjusted:'lastAdjustedFish'},
     output:{
       key:'coin',
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:coinIconSvg
     },
     input:{
       key:'fish',
       totalAria:'Fish total',
       invAria:'ปลาในคลัง',
       icon:fishIconSvg
     },
     controls:[
       {id:'coin-1',slot:'left',currency:'coin',step:1,label:'1 coin',art:coinIconSvg('1 coin')},
       {id:'fish-1',slot:'right-1',currency:'fish',step:1,label:'1 fish',art:lyingFishGroup(1)},
       {id:'fish-5',slot:'right-2',currency:'fish',step:5,label:'5 fish',art:lyingFishGroup(5)}
     ],
     chalkboardSvg:fishChalkboardSvg,
     balanceSvg:fishBalanceSvg
   },
   'Food Shop':{
     id:'food',
     className:'foodShop',
     destination:'ร้านขายขนมปัง',
     gateLabel:'คำถามทิศทางร้านขายขนมปัง',
     backdrop:'art/food-shop.png',
     backdropAlt:'Cartoon bakery stall with a smiling baker and trays of bread',
     inventoryAria:'คลังขนมปังและเหรียญทองปัจจุบัน',
     rateMin:()=>food_conversion_min,
     rateMax:()=>food_conversion_max,
     greetingLine:rate=>`จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ ขนมปัง 1 ชิ้นราคา ${rate} เหรียญทอง`,
     datasetKeys:{net:'lastNetFood',debited:'lastDebitedCoins',adjusted:'lastAdjustedCoins'},
     output:{
       key:'food',
       totalAria:'Bread total',
       invAria:'ขนมปังในคลัง',
       icon:breadIconSvg
     },
     input:{
       key:'coin',
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:coinIconSvg
     },
     controls:[
       {id:'food-1',slot:'left',currency:'food',step:1,label:'1 bread',art:breadIconSvg('1 bread')},
       {id:'coin-1',slot:'right-1',currency:'coin',step:1,label:'1 coin',art:coinGroupSvg(1)},
       {id:'coin-5',slot:'right-2',currency:'coin',step:5,label:'5 coins',art:coinGroupSvg(5)}
     ],
     chalkboardSvg:foodChalkboardSvg,
     balanceSvg:foodBalanceSvg
   }
 };

})();
