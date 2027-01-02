// A group describes what is drawn, not a rounded weight. Fractions stay visible.
const EqualityReveal=(()=>{
 const group=(id,count,cut=0)=>({id,count,cut})
 const line=(left,right,extra={})=>({left,right,...extra})
 function unitOf(q,id){
   return (typeof EquivalenceEngine!=='undefined'&&q.icons?.[id]&&EquivalenceEngine.unit(q.icons[id]))||'ชิ้น'
 }
 function deltaCaption(q,reverse,removing){
   const type=q.type,u=unitOf(q,1)
   if(reverse){
     if(removing)return 'หัก 1 '+u+(type==='time'?'ที่ตีกลองไว้แล้วออก':'ที่มีอยู่แล้วออก')
     const reason={packing:'ที่หยิบออก',volume:'ที่เทออก',money:'ที่ใช้ไป',area:'ที่กันออก',time:'ที่ลดลง',trade:'ที่ให้เพื่อนไป'}[type]||'ที่หักออก'
     return 'บวกกลับ 1 '+u+reason
   }
   if(removing){
     const verb={packing:'หยิบออก',volume:'เทออก',money:'ใช้ไป',time:'ลดลง'}[type]||'หักออก'
     return verb+' 1 '+u
   }
   return (type==='volume'?'รวมเพิ่มอีก':'เพิ่มอีก')+' 1 '+u
 }
 function scaleSteps(q,add){
   const [a,m,b,n]=q.row||[1,q.first,1,q.second]
   const from=q.reverse?2:0,to=q.reverse?0:2
   const first=q.reverse?1:0,second=1-first
   const hasNames=!!q.items
   const name=i=>q.items?.[i][1]||'วัตถุ'
   const asked=q.complexEquivalence?q.target[from]:q.reverse?(q.count*m+q.delta)*n:q.count
   // Both substitutions refer to the full quantity in the question.
   const middle=q.reverse?asked*b/n:asked*m/a
   const end=q.reverse?asked*b*a/(n*m):asked*m*n/(a*b)
   const batch=(id,count,pan,cut=0)=>({...group(id,count,cut),pan})
   const left=batch(from,asked,q.reverse?n:a)
   const middleBatch=batch(1,middle,q.reverse?b:m)
   const output=q.reverse?a:n
   const consume=q.reverse?m:b
   const answer=q.complexEquivalence?q.options[q.k]:null
   const keep=answer?.[1]||0
   const opening=q.type==='weight'||q.complexEquivalence?(q.reverse?'เริ่มจากคานล่าง':'เริ่มจากคานบน'):(q.reverse?'เริ่มจากความสัมพันธ์ที่สอง':'เริ่มจากความสัมพันธ์แรก')
   if(asked<left.pan){
     // If B would split into fractions, exchange the surplus before making sets.
     const gcd=(x,y)=>y?gcd(y,x%y):x
     const perSet=gcd(left.pan,asked)
     const parts=left.pan/perSet,retain=asked/perSet
     const full=batch(from,left.pan,left.pan)
     const fullMiddle=batch(1,middleBatch.pan,middleBatch.pan)
     add(opening,[line(full,fullMiddle)],first)
     const convert=middleBatch.pan%parts!==0
     let pairs,remaining=retain
     if(convert){
       // A non-integral ratio of pan to target needs whole copies of the pan.
       const copies=retain
       const start=batch(from,left.pan*copies,left.pan)
       const source=batch(1,middleBatch.pan*copies,middleBatch.pan)
       if(copies>1)add('รวม '+copies+' คานก่อน เพื่อแบ่งได้พอดี',[line(start,source)],first)
       const count=answer[to]
       const total=batch(to,count*parts,output)
       const changed=line(start,{...source,cut:source.count-keep*parts},{beside:total,consume})
       add('เปลี่ยน'+name(1)+'เป็น'+name(to)+'ให้แบ่งได้พอดี',[changed],second)
       remaining=1
       pairs=Array.from({length:parts},()=>keep?
         line(group(from,asked),group(1,keep),{beside:group(to,count)}):
         line(group(from,asked),group(to,count)))
     }else{
       pairs=Array.from({length:parts},()=>line(group(from,perSet),group(1,middleBatch.pan/parts)))
     }
     const division={parts,retain:remaining}
     const rule=convert?second:first
     add('แบ่งทั้งสองฝั่งเป็น '+parts+' ชุดที่หนักเท่ากัน',pairs,rule,division)
     const cancel=g=>({...g,cut:g.count})
     const cancelled=pairs.map((pair,i)=>i<remaining?pair:line(
       cancel(pair.left),cancel(pair.right),pair.beside?{beside:cancel(pair.beside)}:{}))
     add('ขีดออกฝั่งละ '+(parts-remaining)+' ชุด เหลือ '+remaining+' ชุด',cancelled,rule,{...division,cross:true})
     if(convert)return
   }else if(!q.complexEquivalence&&q.delta&&q.level>1){
     const adjusted=q.reverse?q.count*m:middle+q.delta
     const removing=q.reverse?q.delta>0:q.delta<0
     const modifier=q.reverse?-q.delta:q.delta
     const outCount=q.reverse?q.count:adjusted*n
     const maxB=Math.max(middle,adjusted)
     const slots={pan:1,slotLines:maxB,slotGroup:consume,slotTotal:adjusted}
     add(opening,[line(left,{...middleBatch,...slots})],first)
     const step1Right=removing
       ?{...batch(1,middle,1,1),...slots,deltaSign:-1}
       :{...batch(1,adjusted,1,0),...slots,addedCount:1,deltaSign:1}
     add(deltaCaption(q,q.reverse,removing),[
       line(left,step1Right,{modifier})
     ],first)
     const step2Right={...batch(1,maxB,1,maxB),...slots,exchangeCount:adjusted,deltaSign:removing?-1:1}
     const bUnit=unitOf(q,1),outUnit=unitOf(q,to)
     const step2Text=q.reverse?'รวมทุก '+consume+' '+bUnit+'เป็น '+output+' '+outUnit:'แทนค่าทีละ 1 '+bUnit+'เป็น '+output+' '+outUnit
     add(step2Text,[
       line(left,step2Right,{beside:batch(to,outCount,output),consume,modifier})
     ],second)
     return
   }else add(opening,[line(left,middleBatch)],first)
   if(keep){
     // Leave the B items in the answer in place. Only exchange the surplus.
     const right={...middleBatch,cut:middle-keep}
     const beside=batch(to,answer[to],output)
     add('เก็บ'+name(1)+'ไว้ แล้วเปลี่ยนเฉพาะที่ขีดทับเป็น'+name(to),[
       line(left,right,{beside,consume})
     ],second)
     return
   }
   const base=line(left,{...middleBatch,cut:middle},{beside:batch(to,end,output),consume})
   add(q.type==='weight'||q.complexEquivalence?(q.reverse?'แทนค่าฝั่งขวาด้วยคานบน':'แทนค่าฝั่งขวาด้วยคานล่าง'):(q.reverse?(hasNames?'จับ'+name(1)+'ทีละ '+consume+' ชิ้น แลกเป็น'+name(to):'รวมทุก '+consume+' ชิ้นเป็น '+output+' ชิ้น'):(hasNames?'แทนค่า'+name(1)+'ทีละชิ้นเป็น'+name(to):'แทนค่าทีละ 1 ชิ้นเป็น '+output+' ชิ้น')),[base],second)
 }
 function simpleSteps(q,add){
   const {first,second,count,delta,reverse}=q
   const direct=q.level===1
   const base=count*first,mid=base+delta,total=direct?mid:mid*second
   const end=direct?1:2
   function adjust(from,to){
     const removing=from>to
     add((reverse?'ย้อนขั้นตอน • ':'')+(removing?'ขีดออก 1 ชิ้น':'เพิ่มอีก 1 ชิ้น'),[
       line(group(1,Math.max(from,to),removing?1:0),group(1,to),removing?{}:{plus:true})
     ],0)
   }
   if(!direct){
     scaleSteps(q,add)
     return
   }
   else if(reverse){
     if(!direct)add('รวมทุก '+second+' ชิ้นเป็น 1 กลุ่ม',[line(group(2,total),group(1,mid))],1)
     if(delta)adjust(mid,base)
     const rows=[]
     for(let i=1;i<=count;i++){
       rows.push(line(group(1,first),group(0,1)))
       add('กลุ่มที่ '+i+' • รวม '+first+' ชิ้นเป็น 1 ชิ้น',rows.slice(),0)
     }
   }else{
     const rows=[]
     for(let i=1;i<=count;i++){
       rows.push(line(group(0,1),group(1,first)))
       add('ชิ้นที่ '+i+' • แทนด้วย '+first+' ชิ้น',rows.slice(),0)
     }
     if(delta)adjust(base,mid)
     if(!direct)add('แต่ละชิ้นแทนได้ '+second+' ชิ้น รวม '+total+' ชิ้น',[line(group(1,mid),group(2,total))],1)
   }
   if(q.negation){
     const required=reverse?count:total,id=reverse?0:end
     add('ต้องใช้ '+required+' ชิ้น แต่มีเพียง '+(required-1)+' ชิ้น จึงไม่พอ',[
       line(group(id,required-1),group(id,required),{less:true})
     ])
   }
 }
 function plan(q){
   const steps=[]
   const add=(caption,rows,rule,division)=>steps.push({caption,rows,rule,division})
   if(q.complexEquivalence)scaleSteps(q,add)
   else simpleSteps(q,add)
   return steps
 }
 function mount(parent,q,order,options,render,icon){
   const cfg=QuestionConfig.equivalence
   const board=block(parent,'quizBoard equalityReveal','')
   block(board,'foldLegend',q.q)
   const rules=render(board,q)
   const diagrams=[...rules.querySelectorAll('svg')]
   const stage=block(board,'eqStage','')
   const caption=block(stage,'eqBadge','')
   const overlay=block(stage,'eqRow','')
   const answers=block(board,'answers','')
   const correct=order.indexOf(q.a[q.k])
   const cards=order.map((value,i)=>{
     const card=document.createElement('button')
     card.type='button'
     card.setAttribute('aria-disabled','true')
     card.tabIndex=-1
     renderChoice(card,q,order,i)
     answers.append(card)
     return card
   })
   const steps=plan(q)
   if(!q.complexEquivalence&&q.level>1&&q.negation){
     const required=Number(q.a[q.k])+1
     steps.push({...steps.at(-1),caption:'ต้องใช้ '+required+' ชิ้น แต่มีเพียง '+(required-1)+' ชิ้น จึงไม่พอ'})
   }
   const unit=(q.complexEquivalence?52:50)*cfg.zoom
   const fullHeight=unit+6
   const scales=q.complexEquivalence||q.level>1
   const regularDelta=!q.complexEquivalence&&!!q.delta&&q.level>1
   const mixed=steps.some(s=>s.rows.some(r=>r.beside))
   // Long numeric conversions need several rows to keep individual icons legible.
   const wrap=g=>Math.ceil(g.count/(g.pan||4))||1
   const lineCount=Math.max(...steps.map(s=>Math.max(s.rows.length,
     ...s.rows.map(r=>Math.max(wrap(r.left),r.right.slotLines||wrap(r.right),r.beside?wrap(r.beside):1)))))
   const height=lineCount*fullHeight
   let finish=0
   for(const step of steps){
     const r=step.rows[0]
     const moving=r.beside||(!r.right.cut&&r.right)
     step.batches=r.right.addedCount?r.right.addedCount:moving?.pan?wrap(moving):1
     step.start=finish
     finish+=cfg.stepMs+(step.batches-1)*cfg.batchMs
     step.end=finish
   }
   const durationMs=finish+cfg.holdMs
   // Include each completed batch and the final answer in the step controls.
   const stepStarts=[],stepEnds=[]
   for(const step of steps){
     for(let i=0;i<step.batches;i++){
       const start=step.start+i*cfg.batchMs
       stepStarts.push(start/durationMs)
       stepEnds.push((start+(i+1<step.batches?cfg.batchMs:cfg.stepMs*cfg.moveShare))/durationMs)
     }
   }
   stepStarts.push(finish/durationMs)
   stepEnds.push(1)
   const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
   let last=-1,wasDone=false,motions=[],slashes=[],signs=[],pairs=[],exchangeRings=[]
   function paint(step,previous){
     const {rows,rule}=step
     const sources=[]
     const ringBounds=[]
     // After cancellation the retained items are already on the board.
     if(previous?.division?.cross){
       const kept=previous.rows.slice(0,previous.division.retain)
       const total=side=>group(kept[0][side].id,kept.reduce((sum,r)=>sum+r[side].count,0))
       previous={rows:[line(total('left'),total('right'))]}
     }
     function draw(g,cx,y,width,fly,plus=false,delay=0,priorCut=0,exchange=0,rowCenters=null){
       const {id,count,cut}=g
       const length=Math.ceil(count)
       if(!length)return '<text x="'+cx+'" y="'+(y+11)+'" text-anchor="middle" font-size="34">0</text>'
       const lines=g.slotLines||wrap(g),cols=g.pan?Math.min(length,g.pan):Math.ceil(length/lines)
       const scale=step.division?.82:(exchange>1||regularDelta&&g.pan===1)?.74:1
       const size=Math.min(unit*scale,width/cols)
       const aligned=rowCenters&&rowCenters.length===lines
       const hasExchangeCount=g.exchangeCount!==undefined
       let html=''
       for(let i=0;i<length;i++){
         const row=Math.floor(i/cols)
         const colCount=Math.min(cols,length-row*cols)
         const x=cx+(i%cols-colCount/2)*size
         let cy=aligned?rowCenters[row]:y+(row-(lines-1)/2)*fullHeight
         const isExchanged=exchange>1&&(hasExchangeCount?i<g.exchangeCount:i>=count-cut)
         if(isExchanged){
           const eIdx=hasExchangeCount?i:i-(count-cut)
           const eEndLimit=hasExchangeCount?g.exchangeCount-1:length-1
           const bIdx=Math.floor(eIdx/exchange)
           const bStart=hasExchangeCount?bIdx*exchange:count-cut+bIdx*exchange
           const bEnd=Math.min(eEndLimit,bStart+exchange-1)
           const midRow=(Math.floor(bStart/cols)+Math.floor(bEnd/cols))/2
           const baseCy=y+(midRow-(lines-1)/2)*fullHeight
           cy=baseCy+(row-midRow)*(size+2)
         }else if(regularDelta&&g.pan===1&&g.slotLines){
           // Keep B boxes aligned to the exact same slot positions across steps 0, 1, 2.
           const cVal=g.slotGroup||exchange||g.slotLines
           const total=g.slotTotal??length
           if(i>=total){
             cy=y+(row-(lines-1)/2)*fullHeight
           }else if(cVal>1){
             const bIdx=Math.floor(i/cVal)
             const bStart=bIdx*cVal
             const bEnd=Math.min(total,bStart+cVal)-1
             const midRow=(Math.floor(bStart/cols)+Math.floor(bEnd/cols))/2
             const baseCy=y+(midRow-(lines-1)/2)*fullHeight
             cy=baseCy+(row-midRow)*(size+2)
           }
         }
         const top=cy-size/2
         const part=Math.min(1,count-i)
         const body=icon(id,x,top,size)
         let art=body
         if(part<1){
           art='<g opacity=".16">'+body+'</g><svg x="'+x+'" y="'+top+'" width="'+size*part+'" height="'+size+'" overflow="hidden">'+icon(id,0,0,size)+'</svg>'+
             '<path d="M'+(x+size*part)+' '+top+'v'+size+'" stroke="#164456" stroke-dasharray="4 3" stroke-width="2"/>'
         }
         if(plus&&i===length-1)art='<rect x="'+x+'" y="'+top+'" width="'+size+'" height="'+size+'" rx="10" fill="#bbf7d0"/>'+art
         const shouldFly=fly&&(!g.addedCount||i>=length-g.addedCount)
         if(shouldFly){
           const batch=g.addedCount?0:g.pan&&g!==rows[0].left?row:0
           sources.push({id,x:x+size/2,y:cy,index:i,batch,delay,offset:scales?0:rows.length-1})
           art='<g class="eqFly">'+art+'</g>'
         }
         html+=art
         if(g.deltaSign&&i===length-1){
           const signColor=g.deltaSign>0?'#14766f':'#cf2938'
           const half=Math.round(size*.26)
           const ringOuter=g.deltaSign>0?Math.min(width/2+6,Math.max(size*.76,size/2+10)):size/2+2
           const sx=cx-ringOuter-half-7
           const d='M'+(sx-half)+' '+cy+'H'+(sx+half)+(g.deltaSign>0?'M'+sx+' '+(cy-half)+'V'+(cy+half):'')
           html+='<path class="eqDeltaSign" d="'+d+'" fill="none" stroke="'+signColor+'" stroke-width="7" stroke-linecap="round"/>'
         }
         const removed=Math.min(part,Math.max(0,i+part-(count-cut)))
         if(removed>0){
           const start=x+size*(part-removed)
           const isKeptExtra=hasExchangeCount&&i>=g.exchangeCount
           const retained=isKeptExtra?removed:Math.min(removed,Math.max(0,i+part-(count-priorCut)))
           const batch=isKeptExtra?-1:exchange?Math.floor((hasExchangeCount?i:i-(count-cut))/exchange):0
           if((exchange>1||regularDelta&&exchange===1)&&!isKeptExtra){
             const b=ringBounds[batch]||(ringBounds[batch]={batch,minX:Infinity,maxX:-Infinity,minY:Infinity,maxY:-Infinity})
             b.minX=Math.min(b.minX,start)
             b.maxX=Math.max(b.maxX,start+size*removed)
             b.minY=Math.min(b.minY,top)
             b.maxY=Math.max(b.maxY,top+size)
           }
           if(removed<1)html+='<path d="M'+start+' '+top+'v'+size+'" stroke="#b73c38" stroke-dasharray="4 3" stroke-width="2"/>'
           html+='<path class="eqStrike" data-batch="'+batch+'" data-retained="'+(retained/removed)+'" d="M'+start+' '+(cy+size*.38)+' l'+(size*removed)+' '+(-size*.76)+'" stroke="#cf2938" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>'
         }
       }
       return html
     }
     function circle(g,cx,cy,width,part,side,extra){
       const count=g.count+(extra?.count||0)
       const size=Math.min(unit*.82,width/count)
       const rx=Math.min(width/2+3,count*size/2+5)
       const ry=fullHeight/2-3
       const origin=previous.rows[0][side]
       const startWidth=Math.min(unit,width/origin.count)*origin.count
       const dx=((part+.5)/step.division.parts-.5)*startWidth
       const dy=height/2-cy
       let body=draw(group(g.id,g.count),cx-(extra?.count||0)*size/2,cy,g.count*size,false)
       if(extra)body+=draw(group(extra.id,extra.count),cx+g.count*size/2,cy,extra.count*size,false)
       const ring='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" stroke="#14766f" stroke-width="3" fill="none" pathLength="1" stroke-dasharray="1"/>'
       const strike=g.cut?'<path d="M'+(cx-rx)+' '+(cy+ry*.75)+' L'+(cx+rx)+' '+(cy-ry*.75)+'" stroke="#cf2938" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>':''
       return '<g class="eqPair" data-dx="'+dx+'" data-dy="'+dy+'"><g>'+body+'</g>'+ring+strike+'</g>'
     }
     let y=fullHeight/2
     if(!scales&&rows.length===1&&(rows[0].left.count>1||wrap(rows[0].right)>1))y=height/2
     if(scales&&!step.division)y=height/2
     let content=''
     rows.forEach((r,i)=>{
       if(step.division){
         content+=circle(r.left,112,y,190,i,'left')
         content+='<text x="240" y="'+(y+12)+'" font-size="39" text-anchor="middle" fill="#164456">=</text>'
         content+=circle(r.right,368,y,190,i,'right',r.beside)
         y+=fullHeight
         return
       }
       const old=previous?.rows[i]
       const same=(a,b)=>a?.id===b.id&&a.count===b.count
       const split=steps[1]?.division&&step===steps[0]?210:regularDelta&&!q.reverse?108:r.left.count>2?215:151
       const space=(regularDelta||r.beside||(mixed&&!r.modifier))&&!(steps[1]?.division&&step===steps[0])?(regularDelta&&!q.reverse?160:110):0
       const center=(split+22+480-space)/2
       const take=!same(old?.left,r.left)
       const reserveSign=scales&&q.delta&&!q.reverse&&!regularDelta
       const leftSign=!regularDelta&&r.modifier&&!r.modifyRight
       const rightSign=!regularDelta&&r.modifier&&r.modifyRight
       const modifier=(x)=>'<g class="eqSign"><text x="'+x+'" y="'+(y+10)+'" font-size="30" fill="#164456">'+(r.modifier>0?'+':'−')+'</text>'+icon(1,x+23,y-22,44)+'</g>'
       content+=draw(r.left,(split-20)/2-(reserveSign||leftSign?33:0),y,split-26-(reserveSign||leftSign?66:0),take,false,0,old?.left.cut||0)
       if(leftSign)content+=modifier(split-85)
       content+='<text class="'+(take?'eqSign':'')+'" x="'+split+'" y="'+(y+12)+'" font-size="39" text-anchor="middle" fill="#164456">'+(r.less?'&lt;':'=')+'</text>'
       const width=450-split-space
       const delay=take?(regularDelta?.44:.38):0
       const previousCut=same(old?.right,r.right)?old.right.cut:0
       const rightStart=ringBounds.length
       const rightFly=!!r.right.addedCount||!same(old?.right,r.right)
       const rightHtml=draw(r.right,center-(rightSign?34:0),y,width-(rightSign?68:0),rightFly,r.right.addedCount?true:r.plus,delay,previousCut,r.beside?r.consume:0)
       const rowRings=ringBounds.slice(rightStart).filter(Boolean)
       const ringsHtml=rowRings.map(b=>{
         const hw=(b.maxX-b.minX)/2,hh=(b.maxY-b.minY)/2
         const maxRy=(fullHeight*(r.consume||2))/2-3
         const rx=Math.min(width/2+6,Math.max(hw*1.52,hw+10))
         const ry=Math.min(maxRy,Math.max(hh*1.28,hh+8))
         return '<ellipse class="eqExchangeRing" data-batch="'+b.batch+'" cx="'+((b.minX+b.maxX)/2)+'" cy="'+((b.minY+b.maxY)/2)+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="#14766f" stroke-width="3" pathLength="1" stroke-dasharray="1"/>'
       }).join('')
       content+=ringsHtml+rightHtml
       if(rightSign)content+=modifier(405)
       if(r.beside){
         const centers=rowRings.length?rowRings.map(b=>(b.minY+b.maxY)/2):null
         const besideY=centers?y:y-fullHeight*.12
         content+=draw(r.beside,480-space/2,besideY,space-4,!same(old?.beside,r.beside),false,cfg.prepareShare,0,0,centers)
       }

       y+=fullHeight
     })
     overlay.innerHTML='<svg viewBox="0 0 480 '+height+'" aria-hidden="true">'+content+'</svg>'
     const svg=overlay.firstElementChild
     const inverse=svg.getScreenCTM()?.inverse()
     motions=[...svg.querySelectorAll('.eqFly')].map((el,i)=>{
       const s=sources[i]
       const row=s.id===0?0:s.id===2?1:rule??0
       const source=diagrams[row],side=s.id===row?0:1
       const nodes=source?.querySelectorAll(':scope > g[transform]')
       const left=q.complexEquivalence?q.row[row*2]:1
       const count=side?nodes?.length-left:left
       const target=q.complexEquivalence&&rows[0].left.count===q.target[s.id]&&s.id===(q.reverse?2:0)?diagrams[2]?.querySelectorAll(':scope > g'):null
       const node=target?.length?target[(s.index+s.offset)%target.length]:nodes?.[(side?left:0)+s.index%count]
       const rect=node?.getBoundingClientRect()
       const point=rect&&inverse?new DOMPoint(rect.left+rect.width/2,rect.top+rect.height/2).matrixTransform(inverse):s
       return {el,...s,dx:point.x-s.x,dy:point.y-s.y}
     })
     slashes=[...svg.querySelectorAll('.eqStrike')]
     signs=[...svg.querySelectorAll('.eqSign')]
     pairs=[...svg.querySelectorAll('.eqPair')]
     exchangeRings=[...svg.querySelectorAll('.eqExchangeRing')]
   }
   function onFrame(t){
     const time=t*durationMs
     const done=time>=finish
     const index=done?steps.length-1:steps.findIndex(s=>time<s.end)
     const step=steps[index]
     // The answer and the preceding step share an index, including on rewind.
     if(index!==last||done!==wasDone){
       diagrams.forEach((svg,i)=>svg.style.opacity=done||i===step.rule||step.rule===undefined||i>=2?'1':'.44')
       wasDone=done
     }
     if(index!==last){
       paint(step,index?steps[index-1]:null)
       last=index
     }
     const elapsed=time-step.start
     const p=elapsed/(cfg.stepMs*cfg.moveShare)
     const batchProgress=batch=>(elapsed-batch*cfg.batchMs)/(cfg.stepMs*cfg.moveShare)
     for(const el of pairs){
       const [body,ring,strike]=el.children
       const cross=step.division.cross
       const shift=cross?0:1-ease(p/cfg.prepareShare)
       body.setAttribute('transform','translate('+shift*el.dataset.dx+' '+shift*el.dataset.dy+')')
       ring.setAttribute('stroke-dashoffset',cross?0:1-ease((p-cfg.prepareShare)/(1-cfg.prepareShare)))
       if(strike)strike.setAttribute('stroke-dashoffset',1-ease(p))
     }
     for(const sign of signs)sign.setAttribute('opacity',ease((p-.22)/.16))
     for(const {el,x,y,dx,dy,index:i,delay,batch} of motions){
       const f=ease((batchProgress(batch)-delay-(scales?0:.024*i))/.44)
       el.setAttribute('opacity',Math.min(1,f*6))
       el.setAttribute('transform','translate('+(x+dx*(1-f)+22*Math.sin(Math.PI*f))+' '+(y+dy*(1-f))+') scale('+(f+(1-f)/cfg.zoom)+') translate('+(-x)+' '+(-y)+')')
     }
     const ringSpan=cfg.prepareShare*.55
     for(const ring of exchangeRings){
       const bp=batchProgress(Number(ring.dataset.batch))
       ring.setAttribute('stroke-dashoffset',1-ease(bp/ringSpan))
     }
     for(const path of slashes){
       const remaining=1-Number(path.dataset.retained)
       const batch=Number(path.dataset.batch)
       if(batch<0){
         path.setAttribute('stroke-dashoffset','0')
         continue
       }
       const bp=batchProgress(batch)
       const progress=mixed&&exchangeRings.length?(bp-ringSpan*.4)/(cfg.prepareShare-ringSpan*.4):mixed?bp/cfg.prepareShare:(p-(motions.length ? .9 : 0))/.55
       path.setAttribute('stroke-dashoffset',remaining*(1-ease(progress)))
     }
     const text=done?'ตอบข้อ '+'กขคง'[correct]+(q.complexEquivalence?'':' • '+q.a[q.k])+(q.negation?' ยังไม่พอ':''):step.caption
     if(caption.textContent!==text)caption.textContent=text
     caption.classList.toggle('isDone',done)
     cards[correct].classList.toggle('waterCorrect',done)
   }
   RevealPlayer.mount(board,{...options,durationMs,stepStarts,stepEnds,onFrame})
   return board
 }
 return {mount,plan}
})()
