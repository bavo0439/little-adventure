// Unit order: large, intermediate, small. Store only JSON data in a chest.
const EquivalenceEngine=(()=>{
 const types=['weight','volume','trade','money','area','packing','time']
 const titles=['น้ำหนักเท่ากัน','ปริมาตรเมื่อเต็มเท่ากัน','แลกของตามภาพ','มูลค่าเท่ากัน','พื้นที่เท่ากัน','บรรจุได้พอดี','ใช้เวลาเท่ากัน']
 const sets={
   weight:[['gift','กล่องของขวัญ','กล่อง'],['ball','ลูกบอล','ลูก'],['block','บล็อกไม้','ก้อน']],
   volume:[['jug','เหยือก','ใบ'],['bottle','ขวด','ใบ'],['glass','แก้ว','ใบ']],
   trade:[['🍎','แอปเปิล','ผล'],['🍊','ส้ม','ผล'],['🍓','สตรอว์เบอร์รี','ผล'],['🍌','กล้วย','ผล'],['🍇','องุ่น','พวง']],
   money:[['gold','เหรียญทอง','เหรียญ'],['silver','เหรียญเงิน','เหรียญ'],['copper','เหรียญทองแดง','เหรียญ']],
   area:[['tile','แผ่นใหญ่','แผ่น'],['square','แผ่นสี่เหลี่ยมเล็ก','แผ่น'],['triangle','แผ่นสามเหลี่ยม','แผ่น']],
   packing:[['crate','ลัง','ลัง'],['box','กล่อง','กล่อง'],['ball','ลูกบอล','ลูก']],
   time:[['song','ร้องเพลง','เพลง'],['drum','ตีกลอง','ครั้ง'],['bell','สั่นกระดิ่ง','ครั้ง']]
 }
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'เทียบสิ่งของ',[],{equivalence:true,level})
 }
 function draw(base,game){
   if(!game.equivalenceDeck?.length)game.equivalenceDeck=shuffle(types.slice())
   const type=game.equivalenceDeck.pop()
   const units=(type==='trade'||type==='weight'?shuffle(sets[type].slice()):sets[type]).slice(0,3)
   const [large,medium,small]=units
   const direct=base.level===1
   const first=pick([2,3]),second=type==='area'||first===3?2:pick([2,3])
   const settings=QuestionSettings.get(base.skill)
   const reverse=settings.reversible&&pick([true,false])
   const negation=settings.negation&&pick([true,false])
   const count=reverse?pick(direct?[2,3]:negation?[2]:[1,2]):direct?pick([1,2]):1
   const delta=base.level===3?pick([-1,1]):0
   const total=count*first+delta,converted=direct?total:total*second
   const answer=reverse?count:converted
   const [,,unit]=direct?medium:small
   const target=(direct?medium:small)[1]
   const amount=(v,n)=>v[0]==='song'?'ร้องเพลง '+n+' เพลง':v[1]+' '+n+' '+v[2]
   const start=amount(large,count)
   const change=delta?(delta>0?' รวมกับ ':' หักออกเท่ากับ ')+amount(medium,1):''
   let q
   switch(type){
     case 'weight':q=delta<0?start+' หนักกว่า'+amount(medium,1)+' เท่ากับน้ำหนักของ'+target+'กี่'+unit:start+change+' หนักเท่ากับ'+target+'กี่'+unit;break
     case 'trade':q='นำ'+start+'ไปแลก'+medium[1]+(delta>0?' จากนั้นได้'+medium[1]+'เพิ่ม 1 '+medium[2]:delta<0?' จากนั้นให้เพื่อนไป 1 '+medium[2]:'')+(direct?' ได้ทั้งหมดกี่'+unit:' แล้วแลกที่มีอยู่เป็น'+target+'ได้กี่'+unit);break
     case 'money':q=delta<0?'แลกเหรียญทอง 1 เหรียญเป็นเหรียญเงิน แล้วใช้ไป 1 เหรียญเงิน ที่เหลือแลกเป็นเหรียญทองแดงได้กี่เหรียญ':start+change+' มีค่าเท่ากับ'+target+'กี่เหรียญ';break
     case 'packing':q='มีของเต็ม'+start+(delta>0?' แล้วเพิ่มอีก 1 กล่อง':delta<0?' แล้วหยิบออก 1 กล่อง':'')+' มี'+target+'ทั้งหมดกี่'+unit;break
     case 'area':q=delta<0?'ใช้แผ่นสี่เหลี่ยมเล็กปูไปแล้ว 1 แผ่น ต้องใช้แผ่นสามเหลี่ยมอีกกี่แผ่นจึงจะเต็มแผ่นใหญ่ 1 แผ่น':'ใช้'+target+'กี่แผ่นจึงจะปูเต็ม'+start+change+'พอดี';break
     case 'time':q=start+(delta>0?' แล้วตีกลองอีก 1 ครั้ง':delta<0?' ถ้าลดเวลาลงเท่ากับการตีกลอง 1 ครั้ง':'')+' ใช้เวลาเท่ากับ'+target+'กี่ครั้ง';break
     case 'volume':q='มีน้ำเต็มเหยือก '+count+' ใบ'+(delta>0?' รวมกับน้ำอีก 1 ขวด':delta<0?' เทออกไป 1 ขวด':'')+' เทใส่'+target+'ได้เต็มกี่ใบ'
   }
   const end=amount(direct?medium:small,converted)
   const goal=reverse?end:start+change
   const source=reverse?large:direct?medium:small
   const action=reverse&&delta?(delta>0?' แล้วเพิ่มอีก ':' แล้วหักออก ')+amount(medium,1):''
   const measure={weight:'น้ำหนัก',volume:'ปริมาตรน้ำ',trade:'มูลค่าแลกเปลี่ยน',money:'มูลค่า',area:'พื้นที่',packing:'ความจุ',time:'เวลา'}[type]
   const sourceName=source[1]
   const reverseDeltaCopy=(reverse&&delta)?{
     packing:{goal:'ต้องการบรรจุ'+goal,add:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2],sub:'โดยหยิบ'+amount(medium,1)+'ออกจาก'+sourceName+'ที่มี',whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่หยิบออกจาก'+sourceName+' เป็น ',verb:'ต้องใช้'},
     weight:{goal:'ต้องการน้ำหนักเท่ากับ'+goal,add:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2],sub:'ถ้าหักน้ำหนัก'+amount(medium,1)+'ออกจาก'+sourceName+'ที่มี',whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่หักออกจาก'+sourceName+' เป็น ',verb:'ต้องใช้'},
     volume:{goal:'ต้องการน้ำเท่ากับ'+goal,add:'ถ้ามีน้ำอยู่แล้ว 1 '+medium[1],sub:'โดยเทน้ำออกจาก'+sourceName+'ที่มีไป 1 '+medium[1],whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่เทออกจาก'+sourceName+' เป็น ',verb:'ต้องใช้น้ำเต็ม'},
     trade:{goal:'ต้องการแลกให้ได้'+goal,add:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2],sub:'ถ้าให้เพื่อน'+medium[1]+'ไป 1 '+medium[2]+' หลังแลกจาก'+sourceName+'ที่มี',whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่ให้เพื่อนไป เป็น ',verb:'ต้องใช้'},
     money:{goal:'ต้องการมูลค่าเท่ากับ'+goal,add:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2],sub:'ถ้าใช้'+amount(medium,1)+'จาก'+sourceName+'ที่มี',whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่ใช้ไป เป็น ',verb:'ต้องใช้'},
     area:{goal:'ต้องการพื้นที่เท่ากับ'+goal,add:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2],sub:'โดยกัน'+amount(medium,1)+'ออกจาก'+sourceName+'ที่มี',whyAdd:'ถ้ามี'+medium[1]+'อยู่แล้ว 1 '+medium[2]+' เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่กันออก เป็น ',verb:'ต้องใช้'},
     time:{goal:'ต้องการเวลาเท่ากับ'+goal,add:'ถ้าตีกลองไว้แล้ว 1 ครั้ง',sub:'ถ้าลดเวลาลงเท่ากับการตีกลอง 1 ครั้ง',whyAdd:'ถ้าตีกลองไว้แล้ว 1 ครั้ง เหลือต้องใช้ ',whySub:'รวมกับ'+amount(medium,1)+'ที่ลดลง เป็น ',verb:'ต้อง'}
   }[type]:null
   if(reverseDeltaCopy){
     const askPart=type==='time'
       ?(negation?'ร้องเพลงจำนวนในข้อใดยังไม่พอ':reverseDeltaCopy.verb+'ร้องเพลง'+(delta>0?'เพิ่มอีก':'')+'กี่เพลงจึงจะพอดี')
       :(negation?'จำนวน'+sourceName+'ในข้อใดยังไม่พอ':reverseDeltaCopy.verb+sourceName+(delta>0?'เพิ่มอีก':'')+'กี่'+source[2]+'จึงจะพอดี')
     q=reverseDeltaCopy.goal+' '+(delta>0?reverseDeltaCopy.add:reverseDeltaCopy.sub)+' '+askPart
   }else if(reverse||negation){
     const ask=negation?'จำนวน'+sourceName+'ในข้อใด':sourceName+'กี่'+source[2]
     q='ถ้าต้องการ'+measure+'เท่ากับ'+goal+' '+ask+action+(negation?' ยังไม่พอ':' จึงจะพอดี')
   }
   const choices=negation?shuffle([answer-1,answer,answer+1,answer+2]):MathEngine.choices(answer,{min:1,max:15,radius:3})
   const a=choices.map(String)
   let why=start+' เท่ากับ '+amount(medium,count*first)+change+
     (delta?' จะได้เท่ากับ '+amount(medium,total):'')+
     (direct?'':' จึงเท่ากับ '+end)+(negation?' ดังนั้น '+amount(source,answer-1)+' จึงไม่พอ':'')
   if(reverseDeltaCopy){
     const needText=type==='time'?' จึงต้องร้องเพลง '+count+' เพลง':' จึงต้องใช้'+sourceName+' '+count+' '+source[2]
     why=reverseDeltaCopy.goal+' เท่ากับ '+amount(medium,total)+' '+(delta>0?reverseDeltaCopy.whyAdd:reverseDeltaCopy.whySub)+
       amount(medium,count*first)+needText+(negation?' ดังนั้น '+amount(source,answer-1)+' จึงไม่พอ':'')
   }
   return {...base,q,type,title:titles[types.indexOf(type)],icons:units.map(v=>v[0]),first,second,count,delta,reverse,negation,a,k:choices.indexOf(negation?answer-1:answer),why}
 }
 function valid(q){
   const result=(q.count*q.first+q.delta)*(q.level===1?1:q.second)
   const needed=q.reverse?q.count:result
   return types.includes(q.type)&&q.icons?.length===3&&Number.isInteger(result)&&result>0&&
     q.a.every((v,i)=>(q.negation?Number(v)<needed:Number(v)===needed)===(i===q.k))
 }
 const unitByIcon=new Map(Object.values(sets).flat().map(([id,,u])=>[id,u]))
 const unit=id=>unitByIcon.get(id)||'ชิ้น'
 return {register,draw,valid,unit}
})()
