// Clockwise quarter turns. Map axes may be negative when derived from atan2.
const DirectionEngine=(()=>{
 const cardinal=['เหนือ','ตะวันออก','ใต้','ตะวันตก']
 const short=['เหนือ','ออก','ใต้','ตก']
 function rotate(facing,turn){
   return ((facing+turn)%4+4)%4
 }
 function relative(facing,target){
   return rotate(target,-facing)
 }
 return {cardinal,short,rotate,relative}
})()
