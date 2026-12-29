const bank=skills.map(()=>[]);
function bankRowLevel(i){return i<9?1:i<17?2:3}
function item(skill,q,a,extra={}){
 const i=bank[skill].length;
 bank[skill].push({id:skill+'-'+i,skill,level:bankRowLevel(i),q,a,k:0,...extra})
}
function rows(data,fn){
 data.trim().split('\n').forEach((line,i)=>{
   // แถวใหม่ขึ้นต้นด้วยระดับตามด้วย | เพื่อเพิ่มข้อท้ายคลังโดยไม่เปลี่ยนรหัสข้อเดิม
   const fields=line.trim().split('|');
   const level=/^[123]$/.test(fields[0])?Number(fields.shift()):bankRowLevel(i);
   fn(fields,i,level)
 })
}
