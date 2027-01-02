const ComplexEquivalenceQuiz=(()=>{
 const config=QuestionConfig.complexEquivalence
 const objects=[...BalanceQuiz.items,...config.extraItems]
 function register(skill){
   config.topMax.forEach((_,i)=>item(skill,'หนักเท่ากับภาพใด',[],{complexEquivalence:true,level:i+1}))
 }
 // a A = m B, b B = n C. Scale all weights to integers, including fractional ratios.
 function weight([a,m,b,n],[x,y,z]){
   return x*m*n+y*a*n+z*a*b
 }
 function groups(reverse){
   const result=[]
   for(let i=0;i<=config.groupMax;i++)for(let j=0;j<=config.groupMax-i;j++){
     if(i+j)result.push(reverse?[i,j,0]:[0,i,j])
   }
   return result
 }
 const mixed=counts=>counts.filter(Boolean).length===2
 const lower=groups(false),upper=groups(true)
 function rows(a,b,level,reverse){
   const result=[]
   for(let m=a+1;m<=config.rightMax;m++)for(let n=b+1;n<=config.rightMax;n++){
     if(level===1&&(m%a||n%b))continue
     for(let k=1;k<=config.topMax[level-1];k++){
       const row=[a,m,b,n]
       // For reverse problems, derive the number of C from the actual A+B answer.
       for(let extra=0;extra<=(reverse?config.groupMax-k:0);extra++){
         const total=weight(row,[k,extra,0])
         if(total%(a*b)||total>config.groupMax*a*b)continue
         if(reverse||lower.some(v=>mixed(v)&&weight(row,v)===total))result.push({row,k,extra,total})
       }
     }
   }
   return result
 }
 function label(items,counts){
   return counts.map((v,i)=>v?items[i][1]+' '+v:'').filter(Boolean).join(' กับ ')
 }
 function draw(base,reverse){
   const items=shuffle(objects).slice(0,3)
   const pool=rows(pick(config.leftCounts),pick(config.leftCounts),base.level,reverse)
   const useMix=reverse&&pick([true,false])
   const preferred=pool.filter(v=>!!v.extra===useMix)
   const {row,k,extra,total}=pick(preferred.length?preferred:pool)
   const [a,m,b,n]=row
   const target=reverse?[0,0,total/(a*b)]:[k,0,0]
   const delta=v=>Math.abs(weight(row,v)-total)
   const correct=reverse?[k,extra,0]:pick(lower.filter(v=>mixed(v)&&!delta(v)))
   const wrong=shuffle((reverse?upper:lower).filter(v=>delta(v)))
   if(base.level===3)wrong.sort((u,v)=>delta(u)-delta(v))
   const single=wrong.find(v=>!mixed(v)&&(!reverse||v[0]))
   const options=shuffle([correct,single,...wrong.filter(mixed).slice(0,2)])
   const names=items.map(o=>o[1])
   const why=names[0]+' '+a+' หนักเท่ากับ '+names[1]+' '+m+' และ '+names[1]+' '+b+' หนักเท่ากับ '+names[2]+' '+n+
     ' ดังนั้น '+label(items,target)+' หนักเท่ากับ '+label(items,correct)
   return {...base,reverse,items,row,target,options,a:options.map(v=>label(items,v)),k:options.indexOf(correct),why}
 }
 function valid(q){
   const {items,row,target,options,reverse}=q
   const group=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isInteger(x)&&x>=0)&&
     v.some(Boolean)&&v.reduce((a,b)=>a+b)<=config.groupMax
   if(!q.complexEquivalence||typeof reverse!=='boolean'||!Array.isArray(items)||items.length!==3||
      !items.every(o=>objects.some(([id,name])=>id===o?.[0]&&name===o[1]))||new Set(items.map(o=>o[0])).size!==3||
      !Array.isArray(row)||row.length!==4||!row.every((x,i)=>i%2?Number.isInteger(x)&&x>row[i-1]&&x<=config.rightMax:config.leftCounts.includes(x))||
      !group(target)||!target[reverse?2:0]||mixed(target)||!Array.isArray(options)||options.length!==4||
      !options.every(group)||!options.some(mixed))return false
   return options.every((v,i)=>!v[reverse?2:0]&&q.a[i]===label(items,v)&&
     (weight(row,v)===weight(row,target))===(i===q.k))&&
     (reverse?!!options[q.k][0]:mixed(options[q.k]))
 }
 return {register,draw,valid}
})()
