// Measure synchronous button handling, excluding frame rendering and speech.
window.addEventListener('load',()=>{
 const result=document.createElement('div')
 result.id='testResult'
 try{
   const click=label=>[...gate.querySelectorAll('button')].find(b=>b.textContent.trim()===label).click()
   click('Shops')
   click('Fish Shop')
   const screen=document.querySelector('.fishShop[open]')
   const plus=screen.querySelector('[data-shop-control="fish-1"] .plus')
   const minus=screen.querySelector('[data-shop-control="fish-1"] .minus')
   const fish=screen.querySelector('[data-total="fish"]')
   const coin=screen.querySelector('[data-total="coin"]')
   const observer=new MutationObserver(()=>{})
   observer.observe(coin,{childList:true,subtree:true,attributes:true,characterData:true})
   const samples=[]
   for(let round=0;round<12;round++){
     const start=performance.now()
     for(let i=0;i<500;i++){
       plus.click()
       minus.click()
     }
     if(round>=3)samples.push(performance.now()-start)
   }
   plus.click()
   if(fish.textContent!=='1'||coin.textContent!=='0')throw Error('Unexpected totals')
   if(observer.takeRecords().length)throw Error('Unexpected coin update')
   observer.disconnect()
   samples.sort((a,b)=>a-b)
   result.textContent='PASS: 0 coin mutations, median ms/1000 fish clicks = '+samples[4].toFixed(2)
 }catch(e){
   result.textContent='FAIL: '+e.message
 }
 document.body.append(result)
})
