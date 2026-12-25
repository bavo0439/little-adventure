const ShopEngine=(()=>{
 const CARDINALS=['เหนือ','ออก','ใต้','ตก'];
 const DIRECTION_CHOICES=[
   ['ตรงไปข้างหน้า',0],
   ['หันเรือไปด้านหลัง',2],
   ['หันเรือไปด้านซ้าย',3],
   ['หันเรือไปด้านขวา',1]
 ];
 const toNonNegInt=CurrencyManager.amount;
 function sampleRate(minVal,maxVal){
   const min=Math.ceil(minVal);
   const max=Math.floor(maxVal);
   return min+GameRandom.integer(max-min+1);
 }
 function computeRelativeTurn(idxX,idxY){
   return (idxY-idxX+4)%4;
 }
 function createDirectionQuestion(destination,idxX,idxY){
   const x=Number.isInteger(idxX)&&idxX>=0&&idxX<4?idxX:GameRandom.integer(4);
   const y=Number.isInteger(idxY)&&idxY>=0&&idxY<4?idxY:GameRandom.integer(4);
   const dirX=CARDINALS[x];
   const dirY=CARDINALS[y];
   const expectedDelta=computeRelativeTurn(x,y);
   const question=`กัปตันครับ ตอนนี้หัวเรือแล่นไปทางทิศ ${dirX} ถ้า${destination}อยู่ทางทิศ ${dirY} เราต้องเลี้ยวไปทางไหนครับ`;
   return {idxX:x,idxY:y,dirX,dirY,expectedDelta,question,choices:DIRECTION_CHOICES};
 }
 function evaluateTrade({offered,requested,rate,stock,realMode,inputKey,outputKey}){
   const cOut=toNonNegInt(requested);
   const cIn=toNonNegInt(offered);
   const r=Math.max(1,toNonNegInt(rate));
   const required=cOut*r;
   const inputHeavy=`${inputKey}-heavy`;
   const outputHeavy=`${outputKey}-heavy`;
   const tiltRole=cIn===required?'balanced':cIn>required?'input-heavy':'output-heavy';
   const tilt=tiltRole==='balanced'?'balanced':tiltRole==='input-heavy'?inputHeavy:outputHeavy;
   const netReward=cIn<required?Math.max(0,cOut-1):cOut;

   if(realMode){
     const safeStock=toNonNegInt(stock);
     if(cOut<=0||cIn<=0||cIn>safeStock){
       const reason=cOut===0&&cIn>0
         ?`rejected-zero-${outputKey}`
         :cIn===0
         ?`rejected-zero-${inputKey}`
         :'rejected-stock';
       const rejRole=cIn>0&&cOut===0?'input-heavy':cOut>0&&cIn===0?'output-heavy':'';
       const rejTilt=rejRole==='input-heavy'?inputHeavy:rejRole==='output-heavy'?outputHeavy:'';
       return {
         ok:false,reason,tilt:rejTilt,tiltRole:rejRole,
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput:required
       };
     }
     // Prevent free output rewards when offered currency is far below the penalty-adjusted threshold.
     if(cIn<(cOut-1)*r){
       return {
         ok:false,reason:'rejected-insufficient',tilt:outputHeavy,tiltRole:'output-heavy',
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput:required
       };
     }
   }

   return {
     ok:true,tilt,tiltRole,offered:cIn,requested:cOut,required,
     netReward,debited:cIn,adjustedInput:required
   };
 }
 return {sampleRate,computeRelativeTurn,createDirectionQuestion,evaluateTrade}
})();
