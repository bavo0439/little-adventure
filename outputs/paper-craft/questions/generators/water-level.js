const WaterLevelQuiz=(()=>{
 const bySkill=new Map(Object.entries(QuestionConfig.waterLevel.scenarios).map(([name,kinds])=>[Skill[name],kinds]))
 const categories=[...bySkill.keys()]
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,skills[skill],[],{waterLevel:true,level})
 }
 // Sphere volume / cylindrical cross section. The displayed state is the
 // starting point for the calculation, including when replaying it backwards.
 function result({w,base,r,n},inside){
   return base+(inside?-1:1)*16*n*r**3/(3*w*w)
 }
 function draw(base,game){
   const cfg=QuestionConfig.waterLevel
   const decksBySkill=game.waterScenariosBySkill??={}
   const kinds=bySkill.get(base.skill)
   if(!decksBySkill[base.skill]?.length||decksBySkill[base.skill].some(k=>!kinds.includes(k)))decksBySkill[base.skill]=shuffle(kinds)
   const kind=decksBySkill[base.skill].pop()
   if(kind!=='marble')return experiment(base,kind,cfg,game)
   const settings=QuestionSettings.get(base.skill)
   const mode=Number(settings.reversible)+2*Number(settings.negation)
   const decks=game.waterLevelDecks??={}
   if(!decks[mode]?.length)decks[mode]=shuffle([0,1,2,3].filter(n=>(n&mode)===n))
   const flags=decks[mode].pop(),reverse=!!(flags&1),negation=!!(flags&2)
   const remove=pick([true,false]),high=pick([true,false]),inside=remove!==reverse
   const size=base.level===1?false:base.level===2?true:pick([true,false])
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
 // For a vessel of constant depth, volume per unit depth is the area
 // below the surface. Its width varies linearly from bottom to rim.
 function measure(kind,v){
   switch(kind){
     case 'salt':case 'sugar':case 'sour':return v.spoons/(v.water*(v.width??1))
     case 'mix':return v.left*(v.leftWidth??1)+v.right*(v.rightWidth??1)
     case 'hole':return Math.min(v.hole,v.second?.hole??Infinity,v.form==='tank'?Infinity:v.water)
     case 'shape':{
       const slope=(v.rim-v.bottom)/QuestionConfig.waterLevel.divisions
       return 2*v.area/(v.bottom+Math.sqrt(v.bottom**2+2*slope*v.area))
     }
     case 'tube':return v.tiltSurface?Math.abs(v.angle)||1:v.tallRise||Math.abs(v.offset)
     case 'tubePour':return v.tallRise||Math.abs(v.offset)||Math.abs(v.water-Math.min(v.left,v.right))
     case 'tank':case 'tilt':return Math.abs(v.surface)
     case 'transfer':return Math.abs(v.from*v.water-v.to*v.answer)
   }
 }
 function tubeViews(cfg,game,level,sign){
   if(!game.waterArmPairs?.length)game.waterArmPairs=shuffle([true,false])
   const equal=game.waterArmPairs.pop()
   const inner=pick(cfg.tubeInnerRadii),outer=inner+pick(cfg.tubeWidths)
   const delta=cfg.tubeOffsets[level-1]
   if(!equal){
     if(!game.waterShortPairs?.length)game.waterShortPairs=shuffle([true,false])
     if(game.waterShortPairs.pop()){
       if(!game.waterShortTilts?.length)game.waterShortTilts=shuffle([false,true])
       const tilted=game.waterShortTilts.pop()
       const angles=tilted?shuffle(cfg.tubeAngles.filter(a=>a>0)).map(a=>a*sign):[0]
       for(const short of shuffle(cfg.tubeShortArms)){
         const tall=pick(cfg.tubeArms.filter(h=>h>2*short))
         const left=sign>0?tall:short,right=sign>0?short:tall
         const shortLeft=left<right,xShort=shortLeft?[-outer,-inner]:[inner,outer],xTall=shortLeft?[inner,outer]:[-outer,-inner]
         for(const a of angles){
           const tan=Math.tan(a*Math.PI/180)
           const shortMin=Math.min(...xShort.map(x=>x*tan)),shortMax=Math.max(...xShort.map(x=>x*tan))
           const tallMin=Math.min(...xTall.map(x=>x*tan)),tallMax=Math.max(...xTall.map(x=>x*tan))
           const water=short-cfg.tubeRimGap-shortMax
           const tallMaxH=tall-cfg.tubeClearance-tallMax
           const maxRise=tallMaxH-water
           if(water<cfg.tubeClearance||water>short-cfg.tubeRimGap||water+shortMin<cfg.tubeClearance||water+tallMin<cfg.tubeClearance||maxRise<Math.max(delta,16))continue
           const step=Math.min(delta,(water+shortMin-cfg.tubeClearance)/3,(tallMaxH-water)/3)
           if(step<=0)continue
           const tallRise=Math.round(Math.min(maxRise,Math.max(delta*2.5,maxRise*0.65)))
           const views=[
             {form:'tube',angle:a,inner,outer,left,right,water,offset:0},
             {form:'tube',angle:a,inner,outer,left,right,water,offset:0,tallRise}
           ]
           if(a){
             views.push({form:'tube',angle:a,inner,outer,left,right,water,offset:0,tiltSurface:true})
             views.push({form:'tube',angle:a,inner,outer,left,right,water,offset:sign*2*step})
           }else{
             views.push({form:'tube',angle:0,inner,outer,left,right,water,offset:sign*2*step})
             views.push({form:'tube',angle:0,inner,outer,left,right,water,offset:sign*3*step})
           }
           return views
         }
       }
     }
   }
   const angle=pick(cfg.tubeAngles)*sign
   const offsets=angle?[0,delta,-delta]:[0,delta,-delta,1.5*delta*pick([-1,1])]
   const rise=outer*Math.tan(angle*Math.PI/180)
   const margin=cfg.tubeClearance+Math.max(...offsets.map(Math.abs))
   const water=pick(cfg.tubeLevels.filter(h=>h>=Math.abs(rise)+margin&&
     h+Math.abs(rise)+margin<=Math.max(...cfg.tubeArms)))
   const pairs=cfg.tubeArms.flatMap(left=>cfg.tubeArms
     .filter(right=>(left===right)===equal&&left>=water+margin+Math.max(0,-rise)&&
       right>=water+margin+Math.max(0,rise))
     .map(right=>({left,right})))
   const {left,right}=pick(pairs)
   const views=offsets.map(offset=>({form:'tube',angle,inner,outer,left,right,water,offset}))
   if(angle)views.push({form:'tube',angle,inner,outer,left,right,water,offset:0,tiltSurface:true})
   return views
 }
 function tubePourViews(cfg,game,level,sign){
   if(!game.tubePourModes?.length)game.tubePourModes=shuffle([true,false])
   const atRim=game.tubePourModes.pop()
   const inner=pick(cfg.tubeInnerRadii),outer=inner+pick(cfg.tubeWidths)
   const short=pick(cfg.tubeShortArms),tall=pick(cfg.tubeArms.filter(h=>h>2*short))
   const left=sign>0?tall:short,right=sign>0?short:tall
   const delta=cfg.tubeOffsets[level-1]
   const low=Math.max(cfg.tubeClearance+2,Math.round(short*cfg.tubePourLowRatio))
   const startWater=atRim?short:low
   const maxRise=tall-cfg.tubeClearance-short
   const tallRise=Math.round(Math.min(maxRise,Math.max(delta*2.5,maxRise*0.6)))
   const drop=Math.min(delta,Math.floor((short-cfg.tubeClearance)/2),Math.floor((tall-cfg.tubeClearance-short)/2))
   const views=[
     {form:'tube',angle:0,inner,outer,left,right,water:short,offset:0},
     {form:'tube',angle:0,inner,outer,left,right,water:short,offset:0,tallRise},
     {form:'tube',angle:0,inner,outer,left,right,water:atRim?low:startWater,offset:0},
     {form:'tube',angle:0,inner,outer,left,right,water:short-Math.round(drop*0.5),offset:sign*Math.round(drop*1.5)}
   ]
   return {views,atRim,startWater,short,tall}
 }
 function mixCapacity(v){
   return v.rightWidth?v.rightWidth*v.rightHeight:QuestionConfig.waterLevel.divisions
 }
 function sizedMix(cfg,level,spill,empty){
   const {mixWidths,mixHeights,marks}=cfg
   const fields=['leftWidth','rightHeight','left']
   const varying=shuffle(fields).slice(0,level)
   const fixed=fields.filter(key=>!varying.includes(key))
   // Group by every fixed measurement before selecting the four pictures.
   const groups=new Map()
   for(const rightWidth of mixWidths)for(const right of empty?[0]:marks){
     for(const leftWidth of mixWidths)for(const rightHeight of mixHeights)for(const left of marks){
       if(right>=rightHeight)continue
       const v={leftWidth,rightWidth,rightHeight,left,right,ticks:level!==3}
       const extra=measure('mix',v)-mixCapacity(v)
       if(extra!==0&&Math.abs(extra)<cfg.mixClearance[level-1]*rightWidth)continue
       const key=[rightWidth,right,...fixed.map(k=>v[k])].join()
       if(!groups.has(key))groups.set(key,[[],[]])
       groups.get(key)[Number((extra>0)===spill)].push(v)
     }
   }
   function choose(selected,rest){
     if(selected.length===cfg.counts.length)return selected
     for(let i=0;i<rest.length;i++){
       const v=rest[i]
       if(selected.some(prev=>varying.some(k=>prev[k]===v[k])))continue
       const result=choose([...selected,v],rest.slice(i+1))
       if(result)return result
     }
   }
   for(const [wrong,correct] of shuffle([...groups.values()])){
     if(!correct.length||wrong.length<cfg.counts.length-1)continue
     for(const answer of shuffle(correct)){
       const views=choose([answer],shuffle(wrong))
       if(!views)continue
       const leftHeight=pick(mixHeights.filter(h=>views.every(v=>v.left<h)))
       return views.map(v=>({...v,leftHeight}))
     }
   }
   throw Error('No valid overflow choices')
 }
 function concentrationViews(cfg,level){
   const options={spoons:cfg.counts,water:cfg.marks.slice(1),width:cfg.concentrationWidths}
   const varying=shuffle(Object.keys(options)).slice(0,level)
   const gap=cfg.concentrationGap[level-1]
   for(const key in options)if(!varying.includes(key))options[key]=[pick(options[key])]
   const candidates=options.width.flatMap(width=>options.water.flatMap(water=>
     options.spoons.map(spoons=>({width,water,spoons,ticks:level!==3}))))
   function complete(views){
     if(views.length===cfg.counts.length)return views
     for(const next of shuffle(candidates)){
       const volume=next.width*next.water
       if(views.some(v=>{
         if(varying.some(key=>v[key]===next[key]))return true
         const other=v.width*v.water
         if(level>1&&other===volume)return true
         const a=v.spoons*volume,b=next.spoons*other
         return Math.max(a,b)<gap*Math.min(a,b)
       }))continue
       const result=complete([...views,next])
       if(result)return result
     }
   }
   return complete([])
 }
 // Coordinates relative to the common floor. Rotate both the rim and the
 // point on the wall before comparing heights, including both U openings.
 function drainGeometry({form,width,height,angle,side,position}){
   const r=width/2,h=height,tube=form==='tube',kettle=form==='kettle'
   const foot=form==='cup'?r*.58:kettle?r*.82:r
   const rad=Math.abs(angle)*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
   const turn=(x,y)=>[x*c-y*s,x*s+y*c]
   const top=kettle?r*.68:r,base=tube?-r:0
   const bottom=tube?r*(1-c):foot*s
   const point=(x,y)=>{
     const [u,v]=turn(x,y)
     return [u*Math.sign(angle||1),v-bottom]
   }
   const rim=point(top,-h)
   const x=side*(foot+(top-foot)*position)
   const holePoint=point(x,base-(h+base)*position)
   return {point,foot,top,rim,holePoint,water:-rim[1],hole:-holePoint[1]}
 }
 function holeViews(cfg,level,game){
   const form=pick(cfg.holeForms),gap=cfg.holeGap[level-1]
   if(!game.drainCounts?.length)game.drainCounts=shuffle(cfg.holeCounts)
   const paired=game.drainCounts.pop()===2
   function select(candidates){
     if(!paired)return choose([],shuffle(candidates))
     const pairs=[]
     for(const lower of candidates){
       if(form!=='tank'&&lower.hole>=lower.water)continue
       const higher=candidates.filter(v=>v.side!==lower.side&&v.hole-lower.hole>=cfg.holeSeparation)
       if(!higher.length)continue
       const {side,position,hole,holeX}=pick(higher)
       pairs.push({...lower,second:{side,position,hole,holeX}})
     }
     return choose([],shuffle(pairs))
   }
   function choose(views,remaining){
     if(views.length===cfg.counts.length)return views
     for(let i=0;i<remaining.length;i++){
       const v=remaining[i]
       if(views.some(p=>Math.abs(measure('hole',p)-measure('hole',v))<gap))continue
       const result=choose([...views,v],remaining.slice(i+1))
       if(result)return result
     }
   }
   if(form==='tank'){
     const wall=cfg.tankWall
     const angle=pick(cfg.tankAngles.filter(a=>a>=cfg.drainTiltMin))*pick([-1,1])
     const t=angle*Math.PI/180
     const candidates=[]
     for(const side of [-1,1])for(const position of cfg.holePositions){
       const x=side*wall.x,y=wall.bottom+(wall.top-wall.bottom)*position
       const holeX=x*Math.cos(t)-y*Math.sin(t),hole=y*-Math.cos(t)-x*Math.sin(t)
       candidates.push({form,angle,side,position,holeX,hole,fill:1,surface:0})
     }
     return select(candidates)
   }
   for(const tilt of shuffle(cfg.holeTilts)){
     const angle=tilt*pick([-1,1])
     for(const width of shuffle(cfg.holeWidths))for(const height of shuffle(cfg.holeHeights)){
       const candidates=[]
       for(const side of [-1,1])for(const position of cfg.holePositions){
         const v={form,width,height,angle,side,position}
         const {point,water,hole}=drainGeometry(v)
         if(Math.abs(water-hole)<10)continue
         if(form==='tube'&&Math.min(hole,water)<-point(-width/2,-width/2)[1]+5)continue
         if(form==='kettle'&&side<0&&position<.74)continue
         candidates.push({...v,water,hole})
       }
       const views=select(candidates)
       if(views)return views
     }
   }
   throw Error('No distinct drain heights')
 }
 function experiment(base,kind,cfg,game){
   const {marks,divisions,counts}=cfg,level=base.level
   const sample=xs=>shuffle(xs).slice(0,counts.length)
   let high=pick([true,false]),views,q,why,a,mixMode
   const ask='ใบไหนมีระดับน้ำ'+(high?'สูงที่สุด':'ต่ำที่สุด')
   if(['salt','sugar','sour'].includes(kind)){
     const salt=kind==='salt',ingredient=salt?'เกลือ':kind==='sour'?'ผงมะนาว':'น้ำตาล',taste=salt?'เค็ม':kind==='sour'?'เปรี้ยว':'หวาน'
     views=concentrationViews(cfg,level)
     q='เติม'+ingredient+'ตามภาพ ช้อนละเท่ากัน คนจนละลายหมด แก้วไหน'+taste+(high?'ที่สุด':'น้อยที่สุด')
     why='แก้วลึกเท่ากัน ดูทั้งความกว้างและระดับน้ำ ยิ่งมี'+ingredient+'มากเมื่อเทียบกับปริมาณน้ำ ก็ยิ่ง'+taste
     a=v=>'แก้วกว้าง '+v.width+' หน่วย น้ำสูง '+v.water+' ขีด '+ingredient+' '+v.spoons+' ช้อน'
     if(level===3){
       q='แต่ละช่องจุน้ำเท่ากัน '+q
       why='นับช่องสีฟ้าแล้วเทียบจำนวนช้อนต่อน้ำหนึ่งช่อง ยิ่งมากยิ่ง'+taste
       a=v=>'น้ำ '+v.width+' × '+v.water+' = '+v.width*v.water+' ช่อง '+ingredient+' '+v.spoons+' ช้อน'
     }else if(views.some(v=>v.width!==views[0].width))q='แก้วลึกเท่ากัน '+q
   }else if(kind==='mix'){
     if(base.skill===Skill.waterChange)mixMode='level'
     else{
       if(!game.overflowModes?.length)game.overflowModes=shuffle(cfg.mixModes)
       mixMode=game.overflowModes.pop()
     }
     if(mixMode==='level'){
       const totals=sample(marks.filter(n=>n>level))
       const fixed=pick(marks.filter(n=>n<Math.min(...totals)))
       views=totals.map(total=>{
         const left=level===1?fixed:pick(marks.filter(n=>n<total))
         return {left,right:total-left}
       })
       q='แต่ละภาพมีแก้วขนาดเดียวกันสองใบ เทน้ำจากใบซ้ายลงใบขวาจนหมด ภาพไหนน้ำในใบขวา'+(high?'สูงที่สุด':'ต่ำที่สุด')
       why='แก้วกว้างเท่ากัน จึงบวกจำนวนขีดของน้ำสองใบได้เลย'
     }else{
       const empty=mixMode.endsWith('Empty')
       mixMode=mixMode.replace(/Sized|Empty/,'')
       high=mixMode==='spill'
       views=sizedMix(cfg,level,high,empty)
       const unit=level===3?'แต่ละช่องจุน้ำเท่ากัน':'ขีดบอกความกว้างและความสูง'
       q='แก้วเหลี่ยมทุกใบลึกเท่ากัน '+unit+' เทน้ำจากใบซ้ายลง'+(empty?'แก้วเปล่าด้านขวา':'ใบขวา')+'จนหมด ภาพไหนน้ำ'+(high?'ล้น':'ไม่ล้น')+'แก้วขวา'
     }
     a=v=>v.leftWidth?'ซ้ายกว้าง '+v.leftWidth+' สูง '+v.leftHeight+' น้ำสูง '+v.left+' ช่อง ขวากว้าง '+v.rightWidth+' สูง '+v.rightHeight+' น้ำสูง '+v.right+' ช่อง':
       'ซ้าย '+v.left+' ขีด ขวา '+v.right+' ขีด'
   }else if(kind==='hole'){
     views=holeViews(cfg,level,game)
     q='เติมน้ำถึงขอบปากด้านต่ำของแต่ละใบ แล้วเปิดรูสีแดง เมื่อหยุดไหล '+ask+'จากพื้น'
     why='เทียบรูสีแดงกับขอบปากด้านต่ำ น้ำจะอยู่ที่จุดที่ต่ำกว่า วัดจากพื้นเดียวกัน'
     a=v=>'กว้าง '+v.width+' หน่วย ขอบปากด้านต่ำสูง '+Math.round(v.water)+' หน่วย รูสูง '+Math.round(v.hole)+' หน่วย'
     if(views[0].form==='tank'){
       q='ถังปิดฝามีน้ำเต็ม เอียงค้างไว้ตามภาพ เปิดรูสีแดงให้น้ำไหลออกและอากาศเข้าได้ เมื่อหยุดไหล '+ask
       why='ฝาปิดกั้นน้ำไว้ น้ำจึงไหลออกทางรูสีแดงจนผิวน้ำอยู่ระดับเดียวกับรู'
       a=v=>'รูด้าน'+(v.holeX<0?'ซ้าย':'ขวา')+' สูงจากจุดล่างสุดของภาพ '+Math.round(97+v.hole)+' หน่วย'
     }
     if(views[0].second){
       q=(views[0].form==='tank'?'ถังปิดฝามีน้ำเต็ม เอียงค้างไว้ตามภาพ':'เติมน้ำถึงขอบปากด้านต่ำของแต่ละใบ')+
         ' เปิดรูสีแดงทั้งสองรูพร้อมกัน เมื่อน้ำหยุดไหล '+ask
       why='แม้รูบนจะอยู่เหนือผิวน้ำ น้ำก็ยังไหลออกทางรูล่างจนผิวน้ำอยู่ระดับเดียวกับรูที่ต่ำที่สุด'
       a=v=>'รูสองฝั่งสูงจากฐานภาพ '+[v,v.second].map(p=>Math.round(p.hole+(v.form==='tank'?97:0))).join(' และ ')+' หน่วย'
     }
   }else if(kind==='shape'){
     const area=pick(cfg.areas)
     views=cfg.vessels[level-1].map(([bottom,rim])=>({bottom,rim,area}))
     q='ภาชนะทุกใบลึกจากหน้าไปหลังเท่ากัน เทน้ำปริมาณเท่ากันลงแต่ละใบ '+ask
     why='น้ำเท่ากันกินพื้นที่ในภาพเท่ากัน ลองดูความกว้างตั้งแต่ก้นจนถึงผิวน้ำ ยิ่งแคบ น้ำยิ่งสูง'
     a=v=>'ก้นกว้าง '+v.bottom+' ปากกว้าง '+v.rim
   }else if(kind==='tubePour'){
     high=false
     const sign=pick([-1,1])
     const info=tubePourViews(cfg,game,level,sign)
     views=info.views
     const {atRim,startWater,short}=info
     const qText='ถ้าเอียงกาน้ำเทน้ำลงฝั่งแขนสูงของหลอดรูปตัว U ไปเรื่อย ๆ จนหมดกา เมื่อน้ำนิ่งแล้ว ระดับน้ำจะเป็นอย่างไร'
     const whyText=atRim?
       'น้ำเดิมปริ่มขอบแขนสั้นอยู่แล้ว เมื่อเทน้ำเพิ่ม น้ำส่วนเกินจะล้นออกทางปากแขนสั้นทั้งหมด ผิวน้ำทั้งสองข้างจึงยังคงอยู่ระดับเดียวกับขอบแขนสั้นเท่าเดิม':
       'เมื่อเทน้ำเพิ่ม น้ำจะสูงขึ้นทั้งสองข้างจนถึงขอบปากแขนสั้น จากนั้นน้ำส่วนเกินจะล้นออกทางแขนสั้น ผิวน้ำจึงหยุดอยู่ที่ระดับขอบล่างของตัว U (ปากแขนสั้น) เท่ากันทั้งสองข้าง'
     q=qText;why=whyText
     a=v=>v.tallRise?'แขนยาวมีน้ำสูงเลยขอบแขนสั้น':
       v.offset?'แขนสั้นต่ำกว่าขอบและแขนยาวสูงกว่าขอบ':
       v.water===short?(atRim?'ระดับน้ำเท่าเดิม (ปริ่มขอบแขนสั้น)':'ระดับน้ำสูงขึ้นจนถึงขอบแขนสั้น'):
       (atRim?'ระดับน้ำลดลงต่ำกว่าขอบแขนสั้น':'ระดับน้ำเท่าเดิม (ต่ำกว่าขอบแขนสั้น)')
     views=shuffle(views)
     const values=views.map(v=>measure(kind,v))
     const k=values.indexOf(0)
     return {...base,kind,atRim,startWater,short,q,views,k,a:views.map(a),why,high,reverse:false,negation:false}
   }else if(['tilt','tube','tank'].includes(kind)){
     high=false
     if(!game.waterForms?.length)game.waterForms=shuffle(cfg.tiltForms)
     const form=kind==='tilt'?game.waterForms.pop():kind,sign=pick([-1,1])
     if(form==='tube'){
       views=tubeViews(cfg,game,level,sign)
       const {angle}=views[0]
       q='หลอดรูปตัว U เปิดทั้งสองปลาย'+(angle?' เอียงค้างไว้ทาง'+(angle>0?'ขวา':'ซ้าย'):'')+' เมื่อน้ำนิ่งแล้ว ภาพไหนถูกต้อง'
       why='น้ำไหลถึงกันที่ก้นหลอด อากาศกดทั้งสองข้างเท่ากัน ผิวน้ำจึงอยู่ในแนวราบเดียวกัน แม้หลอดเอียงหรือแขนยาวต่างกัน'
       a=v=>v.tiltSurface?'ผิวน้ำตั้งฉากกับผนังหลอด (เอียงตามหลอด)':v.tallRise?'ผิวน้ำในแขนยาวสูงเลยปากแขนสั้น':v.offset===0?'ผิวน้ำทั้งสองข้างอยู่ในแนวราบเดียวกัน':'ผิวน้ำด้าน'+(v.offset>0?'ซ้าย':'ขวา')+'สูงกว่าอีกข้างประมาณ '+Math.round(2*Math.abs(v.offset)*Math.cos(angle*Math.PI/180))+' หน่วย'
     }else{
       const error=pick(cfg.angles[level-1])*sign
       const angle=form==='glass'?error:pick(form==='tank'?cfg.tankAngles:cfg.sealedAngles)*sign
       const fill=form==='glass' ? .5 : pick(cfg.fillRatios)
       const wallAngle=Math.abs(angle)>90?angle-180*Math.sign(angle):angle
       const others=[error/2,-error/2,error,-error].filter(s=>s!==wallAngle).slice(0,2)
       views=[0,wallAngle,...others].map(surface=>({form,angle,fill,surface}))
       const name=form==='glass'?'แก้ว':form==='tank'?'ถังปิดฝาสนิท':'ขวดปิดฝาสนิท'
       q='จับ'+name+'เอียงค้างไว้ เมื่อน้ำนิ่งแล้ว ภาพไหนถูกต้อง'
       why='แม้ภาชนะจะเอียง ผิวน้ำจะอยู่ในแนวราบเสมอ น้ำอยู่ด้านล่าง อากาศอยู่ด้านบน'
       a=v=>v.surface===0?'ผิวน้ำแนวราบ':v.surface===wallAngle?'ผิวน้ำขนานกับก้นภาชนะและตั้งฉากกับผนัง':'ผิวน้ำเอียงลงทาง'+(v.surface>0?'ขวา':'ซ้าย')+' '+Math.abs(v.surface)+' องศา'
     }
   }else{
     high=false
     const [from,to]=pick(cfg.pourWidths[level-1])
     // ให้มีเพียงคำตอบจริงที่ระดับน้ำเปลี่ยนไปในทิศทางที่ถูกต้อง
     const opposite=start=>marks.filter(n=>to>from?n>start:n<start)
     const water=pick(marks.filter(n=>n*from%to===0&&n*from/to<divisions&&opposite(n).length>=2))
     const correct=water*from/to
     views=[correct,water,...shuffle(opposite(water)).slice(0,2)].map(answer=>({from,to,water,answer}))
     q='เทน้ำจากกล่องบนลงกล่องล่างที่ว่างจนหมด ทั้งคู่ลึกเท่ากันจากหน้าไปหลัง ภาพไหนแสดงระดับน้ำใหม่ได้ถูกต้อง'
     why='ปริมาณน้ำเท่าเดิม กล่องล่าง'+(to>from?'กว้างขึ้น น้ำจึงต่ำลง':'แคบลง น้ำจึงสูงขึ้น')+' จาก '+water+' ขีด เป็น '+correct+' ขีด'
     a=v=>'กล่องบนกว้าง '+from+' น้ำ '+water+' ขีด กล่องล่างกว้าง '+to+' น้ำ '+v.answer+' ขีด'
   }
   views=shuffle(views)
   const values=views.map(v=>measure(kind,v))
   const k=kind==='mix'&&mixMode!=='level'?values.findIndex((n,i)=>(n>mixCapacity(views[i]))===high):
     values.indexOf((high?Math.max:Math.min)(...values)),best=views[k]
   if(kind==='mix'){
     const unit=best.ticks?' หน่วย':best.leftWidth?' ช่อง':' ขีด'
     if(best.leftWidth){
       why='แก้วซ้ายมีน้ำ '+best.leftWidth+' × '+best.left+' = '+best.leftWidth*best.left+unit+' แก้วขวาเหลือที่ '+best.rightWidth+' × '+(best.rightHeight-best.right)+' = '+best.rightWidth*(best.rightHeight-best.right)+unit
     }else why+=' รวม '+best.left+' + '+best.right+' = '+values[k]+unit
     if(mixMode!=='level'){
       const extra=values[k]-mixCapacity(best)
       why+=extra>0?' จึงล้น '+extra+unit:extra===0?' เต็มพอดี จึงไม่ล้น':' ยังเหลือที่อีก '+(-extra)+unit+' จึงไม่ล้น'
     }
   }
   if(best.spoons)why+=' ภาพนี้มี '+a(best)
   return {...base,kind,mixMode,q,views,k,a:views.map(a),why,high,reverse:false,negation:false}
 }
 function valid(q){
   if(!q.waterLevel||!Array.isArray(q.views)||q.views.length!==4)return false
   if(q.kind){
     const scores=q.views.map(v=>measure(q.kind,v))
     if(!scores.every(Number.isFinite))return false
     if(q.kind==='mix'&&['spill','fits'].includes(q.mixMode)){
       return scores.every((s,i)=>((s>mixCapacity(q.views[i]))===(q.mixMode==='spill'))===(i===q.k))
     }
     const exact=['tilt','tube','tubePour','tank','transfer'].includes(q.kind)
     const target=exact?0:(q.high?Math.max:Math.min)(...scores)
     return scores.every((s,i)=>(s===target)===(i===q.k))
   }
   const inside=q.remove!==q.reverse,first=q.views[0]
   const levels=q.views.map(v=>result(v,inside))
   const target=(q.high?Math.max:Math.min)(...levels)
   return q.views.every((v,i)=>v.w===first.w&&v.h===first.h&&v.base===first.base&&
     (q.size?v.n===1:v.r===first.r)&&levels[i]>0&&levels[i]<v.h&&
     (inside?v.base:levels[i])>=2*v.r*Math.ceil(v.n/2)&&(levels[i]===target)===(i===q.k))
 }
 return {categories,register,draw,valid,result,measure,drainGeometry}
})()
