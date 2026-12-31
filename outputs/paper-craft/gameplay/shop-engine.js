const ShopEngine=(()=>{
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
 const computeRelativeTurn=DirectionEngine.relative;
 function createDirectionQuestion(destination,idxX,idxY){
   const x=Number.isInteger(idxX)&&idxX>=0&&idxX<4?idxX:GameRandom.integer(4);
   const y=Number.isInteger(idxY)&&idxY>=0&&idxY<4?idxY:GameRandom.integer(4);
   const dirX=DirectionEngine.cardinal[x];
   const dirY=DirectionEngine.cardinal[y];
   const expectedDelta=computeRelativeTurn(x,y);
   const question=`กัปตันครับ ตอนนี้หัวเรือแล่นไปทางทิศ${dirX} ถ้า${destination}อยู่ทางทิศ${dirY} เราต้องเลี้ยวไปทางไหนครับ`;
   return {idxX:x,idxY:y,dirX,dirY,expectedDelta,question,choices:DIRECTION_CHOICES};
 }
 function evaluateTrade({offered,requested,rate,stock,realMode,inputKey,outputKey}){
   const cOut=toNonNegInt(requested);
   const cIn=toNonNegInt(offered);
   const r=Math.max(1,toNonNegInt(rate));
   // Both boards quote goods per coin. Purchases reverse the inventory flow.
   const buying=inputKey==='coin';
   const required=(buying?cIn:cOut)*r;
   const goods=buying?cOut:cIn;
   const diff=goods-required;
   const adjustedInput=buying?cIn:required;
   const inputHeavy=`${inputKey}-heavy`;
   const outputHeavy=`${outputKey}-heavy`;
   const inputHeavySide=buying?diff<0:diff>0;
   const tiltRole=diff===0?'balanced':inputHeavySide?'input-heavy':'output-heavy';
   const tilt=diff===0?'balanced':inputHeavySide?inputHeavy:outputHeavy;
   const penalty=diff===0?0:inputHeavySide?Math.abs(diff):1;
   const penaltyKey=diff>0?inputKey:outputKey;
   const netReward=buying?Math.min(cOut,required):Math.max(0,cOut-(diff<0?1:0));
   const debited=cIn+(buying&&diff>0?1:0);

   if(realMode){
     const safeStock=toNonNegInt(stock);
     if(cOut<=0||cIn<=0||debited>safeStock){
       const reason=cOut===0&&cIn>0
         ?`rejected-zero-${outputKey}`
         :cIn===0
         ?`rejected-zero-${inputKey}`
         :'rejected-stock';
       const rejRole=cIn>0&&cOut===0?'input-heavy':cOut>0&&cIn===0?'output-heavy':'';
       const rejTilt=rejRole==='input-heavy'?inputHeavy:rejRole==='output-heavy'?outputHeavy:'';
       return {
         ok:false,reason,tilt:rejTilt,tiltRole:rejRole,
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput
       };
     }
     // Prevent free output rewards when offered currency is far below the penalty-adjusted threshold.
     if(!buying&&cIn<(cOut-1)*r){
       return {
         ok:false,reason:'rejected-insufficient',tilt:outputHeavy,tiltRole:'output-heavy',
         offered:cIn,requested:cOut,required,netReward:0,debited:0,adjustedInput
       };
     }
   }

   return {
     ok:true,tilt,tiltRole,offered:cIn,requested:cOut,required,
     netReward,debited,adjustedInput,penalty,penaltyKey
   };
 }
 return {sampleRate,computeRelativeTurn,createDirectionQuestion,evaluateTrade}
})();
