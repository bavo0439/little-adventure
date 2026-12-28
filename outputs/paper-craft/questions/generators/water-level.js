const WaterLevelQuiz=(()=>{
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'เปรียบเทียบระดับน้ำในโหล',[],{waterLevel:true,level})
 }
 // Sphere volume / cylindrical cross section. The displayed state is the
 // starting point for the calculation, including when replaying it backwards.
 function result({w,base,r,n},inside){
   return base+(inside?-1:1)*16*n*r**3/(3*w*w)
 }
 function draw(base,game){
   const settings=QuestionSettings.get(base.skill)
   const mode=Number(settings.reversible)+2*Number(settings.negation)
   const decks=game.waterLevelDecks??={}
   if(!decks[mode]?.length)decks[mode]=shuffle([0,1,2,3].filter(n=>(n&mode)===n))
   const flags=decks[mode].pop(),reverse=!!(flags&1),negation=!!(flags&2)
   const remove=pick([true,false]),high=pick([true,false]),inside=remove!==reverse
   const size=base.level===1?false:base.level===2?true:pick([true,false])
   const cfg=QuestionConfig.waterLevel
   const w=pick(cfg.widths),h=pick(cfg.heights),water=h-pick(cfg.headroom),radius=pick(cfg.radii)
   const values=size?(base.level===3?cfg.hardRadii.slice():cfg.mediumRadii.map(pair=>pick(pair))):cfg.counts.slice()
   const views=shuffle(values).map(v=>({w,h,base:water,r:size?v:radius,n:size?1:v}))
   const levels=views.map(v=>result(v,inside))
   const k=levels.indexOf((high?Math.max:Math.min)(...levels))
   const action=remove?'นำลูกแก้วออกทั้งหมด':'ใส่ลูกแก้วลงในโหล'
   const question=reverse?'ภาพนี้เป็นภาพหลัง'+action+' ก่อนทำ': 'เมื่อ'+action+'ตามภาพแล้ว'
   const ask=negation?(high?'โหลใดมีระดับน้ำไม่ต่ำกว่าอีกสามใบ':'โหลใดมีระดับน้ำไม่สูงกว่าอีกสามใบ'):
     'โหลใดมีระดับน้ำ'+(high?'สูงที่สุด':'ต่ำที่สุด')
   const more=high!==inside
   const why=(reverse?'ลองย้อนกลับโดย'+(inside?'นำลูกแก้วออก':'ใส่ลูกแก้วกลับ')+' • ':'')+
     (size?'ลูกแก้วขนาด'+(more?'ใหญ่':'เล็ก'):'ลูกแก้วจำนวน'+(more?'มาก':'น้อย'))+
     'ที่สุด ทำให้น้ำ'+(inside?'ลดลง':'สูงขึ้น')+(more?'มาก':'น้อย')+'ที่สุด'
   const sorted=values.slice().sort((a,b)=>a-b)
   const a=views.map(v=>size?'ลูกแก้วหนึ่งลูก ขนาดที่ '+(sorted.indexOf(v.r)+1)+' เรียงจากเล็กไปใหญ่':'ลูกแก้ว '+v.n+' ลูก')
   return {...base,q:question+' '+ask,remove,reverse,negation,high,size,views,k,a,why}
 }
 function valid(q){
   if(!q.waterLevel||!Array.isArray(q.views)||q.views.length!==4)return false
   const inside=q.remove!==q.reverse,first=q.views[0]
   const levels=q.views.map(v=>result(v,inside))
   const target=(q.high?Math.max:Math.min)(...levels)
   return q.views.every((v,i)=>v.w===first.w&&v.h===first.h&&v.base===first.base&&
     (q.size?v.n===1:v.r===first.r)&&levels[i]>0&&levels[i]<v.h&&
     (inside?v.base:levels[i])>=2*v.r*Math.ceil(v.n/2)&&(levels[i]===target)===(i===q.k))
 }
 return {register,draw,valid,result}
})()
