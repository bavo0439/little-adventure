const ClockQuiz=(()=>{
 const kinds=[['read'],['late','depart','arrive','duration','dinner','flagBefore','flagAfter','closing'],['early','before','durationOffset','leaveBeforeClose']]
 const flagHours={เช้า:8,เย็น:18}
 const time=h=>h===12?'เที่ยงตรง':h+' นาฬิกา'
 const face=h=>h%12||12
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'นาฬิกาเรือนใดแสดงเวลาที่ถูกต้อง',[],{clock:true,level})
 }
 function deadline(text,start,hourChanges,label){
   if(pick([true,false])){
     return {q:text+' ถ้าจะไปถึงก่อน'+label+' ต้องออกจากบ้านก่อนเวลาใด',start,hourChanges,deadline:true}
   }
   const journey=-hourChanges.reduce((sum,n)=>sum+n,0)
   const limit=start-journey
   // Keep all four departures in one unambiguous part of the day.
   const range=limit<14?[8,17]:[12,22]
   const period=limit<14?'ช่วงเช้าถึงบ่าย':'ช่วงเที่ยงถึงค่ำ'
   return {q:text+' ไปถึงตรง'+label+' หรือก่อนหน้านั้นก็ได้ ในตัวเลือก'+period+' ออกจากบ้านเวลาใดจึงจะไปทัน',
     start,journey,range,rule:'by'}
 }
 function problem(kind){
   const name=pick(['ต้น','แก้ว','ฟ้า','พลอย','มะลิ','นนท์'])
   const place=pick(['สวนสัตว์','ทะเล','บ้านคุณยาย','พิพิธภัณฑ์','สวนสนุก'])
   const travel=pick([1,2,3]),offset=pick([1,2])
   const adult=pick(['พ่อ','แม่'])
   const period=pick(['เช้า','เย็น'])
   const flag=flagHours[period],event='เคารพธงชาติตอน'+period
   const shop=pick(['ร้านหนังสือ','ร้านขนม','ห้องสมุด'])
   switch(kind){
     case 'read':{
       const h=pick([6,7,8,9,10,11,12,13,14,15,16,17,18,19,20])
       return {q:name+' อ่านหนังสือเวลา '+time(h)+' นาฬิกาเรือนใดแสดงเวลานี้',start:h,hourChanges:[]}
     }
     case 'late':{
       const bell=pick([8,9])
       return {q:'โรงเรียนเริ่มเรียนเวลา '+time(bell)+' เช้าวันนี้'+name+' มาถึงหลังเริ่มเรียน นาฬิกาเรือนใดอาจเป็นเวลาที่มาถึง',start:bell,rule:'after',range:[6,11]}
     }
     case 'flagBefore':
     case 'flagAfter':{
       const before=kind==='flagBefore'
       return {q:name+' มาถึงสนาม'+(before?'ก่อน':'หลัง')+event+' นาฬิกาเรือนใดอาจเป็นเวลาที่มาถึงในช่วง'+(flag===8?'เช้า':'บ่ายถึงค่ำ'),
         start:flag,rule:before?'before':'after',range:flag===8?[6,11]:[14,21]}
     }
     case 'closing':
     case 'leaveBeforeClose':{
       const start=pick([15,16,17,18])
       const extra=kind==='leaveBeforeClose'?offset:0
       const stop=extra?' และแวะซื้อของอีก '+extra+' ชั่วโมง':''
       return deadline(shop+'ปิดเวลา '+time(start)+' '+name+' ใช้เวลาเดินทาง '+travel+' ชั่วโมง'+stop,
         start,extra?[-travel,-extra]:[-travel],'เวลาปิด')
     }
     case 'depart':{
       const h=pick([16,17,18,19,20])
       return {q:adult+'ถึงบ้านเวลา '+time(h)+' ใช้เวลาเดินทาง '+travel+' ชั่วโมง '+adult+'ออกจากที่ทำงานกี่โมง',start:h,hourChanges:[-travel]}
     }
     case 'dinner':{
       const h=pick([17,18,19])
       return deadline(name+' นัดกินข้าวเย็นเวลา '+time(h)+' ใช้เวลาเดินทาง '+travel+' ชั่วโมง',h,[-travel],'เวลานัด')
     }
     case 'arrive':{
       const h=pick([7,8,9,10,11,12,13,14])
       return {q:name+' ออกจากบ้านเวลา '+time(h)+' ใช้เวลาเดินทาง '+travel+' ชั่วโมง จะถึง'+place+'กี่โมง',start:h,hourChanges:[travel]}
     }
     case 'early':return {q:name+' ออกจากบ้านก่อน'+event+' '+offset+' ชั่วโมง แล้วเดินทางอีก '+travel+' ชั่วโมง จะถึง'+place+'กี่โมง',start:flag,hourChanges:[-offset,travel]}
     case 'before':{
       const h=pick([11,12,13,14,15])
       const site=pick(['สวนสัตว์','พิพิธภัณฑ์','สวนสนุก'])
       return {q:name+' ต้องไปถึง'+site+'ก่อนเวลาเปิดพอดี '+offset+' ชั่วโมง ถ้าเปิดเวลา '+time(h)+' และเดินทาง '+travel+' ชั่วโมง ต้องออกจากบ้านกี่โมง',start:h,hourChanges:[-offset,-travel]}
     }
     case 'duration':
     case 'durationOffset':{
       const early=kind==='durationOffset'?offset:0
       const end=flag+pick([2,3,4])
       const when=early?'ก่อน'+event+' '+early+' ชั่วโมง':'เวลา'+event
       return {q:name+' ออกจากบ้าน'+when+' ถึง'+place+'เวลา '+time(end)+' ใช้เวลากี่ชั่วโมง',start:flag,hourChanges:early?[-early]:[],end}
     }
   }
 }
 function fits(data,h){
   const arrival=h+(data.journey||0)
   if(data.rule==='by')return arrival<=data.start
   return data.rule==='before'?arrival<data.start:arrival>data.start
 }
 function comparison(base,data,kind){
   const [min,max]=data.range
   const pool=Array.from({length:max-min+1},(_,i)=>min+i)
   const eligible=pool.filter(v=>fits(data,v))
   const h=data.rule==='by'&&pick([true,false])?data.start-data.journey:
     pick(data.rule==='by'?eligible.slice(-3,-1):eligible)
   const wrong=pool.filter(v=>!fits(data,v)).sort((a,b)=>Math.abs(a-h)-Math.abs(b-h))
   const hours=shuffle([h,wrong[0],...shuffle(wrong.slice(1)).slice(0,2)])
   const arrival=h+(data.journey||0)
   const why=(data.journey?'ออกเวลา '+time(h)+' เดินทาง '+data.journey+' ชั่วโมง ':'')+
     'ถึงเวลา '+time(arrival)+(arrival===data.start?' พอดี':(arrival<data.start?' ก่อน':' หลัง')+time(data.start))
   return {...base,...data,kind,hours,views:hours.map(face),a:hours.map(time),k:hours.indexOf(h),why}
 }
 function answer({start,hourChanges,end}){
   const hour=hourChanges.reduce((h,n)=>h+n,start)
   return end===undefined?hour:end-hour
 }
 function draw(base,game){
   const decks=game.clockDecks??={}
   if(!decks[base.level]?.length)decks[base.level]=shuffle(kinds[base.level-1])
   const kind=decks[base.level].pop(),data=problem(kind)
   if(data.rule)return comparison(base,data,kind)
   const h=answer(data),target=face(h),duration=data.end!==undefined
   const alternatives=shuffle([-1,1,-2,2,-3,3].map(d=>h+d).filter(v=>duration?v>0&&v<12:v>=6&&v<=23)).slice(0,3)
   const hours=shuffle([h,...alternatives])
   const why=data.deadline?'ต้องออกก่อน '+time(h)+' เพราะถ้าออกเวลา '+time(h)+' จะถึงเวลา '+time(data.start)+' พอดี':
     duration?'ออกเวลา '+time(data.end-h)+' ถึงเวลา '+time(data.end)+' รวม '+h+' ชั่วโมง':
     (data.hourChanges.length?data.start+data.hourChanges.map(d=>d>0?' + '+d:' − '+(-d)).join('')+' = '+h+' นาฬิกา • ':'')+
     'เข็มสั้นชี้เลข '+target+' และเข็มยาวชี้เลข 12'
   return {...base,...data,kind,hours,...(duration?{numericHours:true,a:hours.map(String)}:{views:hours.map(face),a:hours.map(time)}),k:hours.indexOf(h),why}
 }
 function valid(q){
   if(!q.clock||!kinds[q.level-1]?.includes(q.kind)||q.hours?.length!==4)return false
   if(q.end!==undefined)return q.numericHours===true&&q.hours.every((h,i)=>Number.isInteger(h)&&h>0&&q.a[i]===String(h))&&q.hours[q.k]===answer(q)
   if(!Array.isArray(q.views)||q.numericHours)return false
   if(!q.hours.every((h,i)=>Number.isInteger(h)&&face(h)===q.views[i]&&
     h>=6&&h<=23))return false
   if(q.rule)return q.hours.every((h,i)=>h>=q.range[0]&&h<=q.range[1]&&fits(q,h)===(i===q.k))
   return Array.isArray(q.hourChanges)&&q.hours[q.k]===answer(q)
 }
 return {register,draw,valid}
})()
