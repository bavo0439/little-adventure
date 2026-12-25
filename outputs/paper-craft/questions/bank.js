const bank=skills.map(()=>[]);
function item(skill,q,a,extra={}){
 const i=bank[skill].length;
 bank[skill].push({id:skill+'-'+i,skill,level:i<9?1:i<17?2:3,q,a,k:0,...extra})
}
function rows(data,fn){data.trim().split('\n').forEach((line,i)=>fn(line.trim().split('|'),i))}
