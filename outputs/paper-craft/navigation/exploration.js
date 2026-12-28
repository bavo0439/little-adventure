function visible(x,y){return FreeSail.active||state.seen.some(([a,b])=>Math.hypot(x-a,y-b)<NavigationConfig.exploration.visibilityRadius)}
function placeBarrel(previous){
 const legacy=state.navigation;
 Object.assign(state,PirateNavigation.generate({width:W,height:H,islands:state.islands,safe,clearLine,previous,random:GameRandom.next}));
 if(state.x==null||state.y==null){
   state.x=state.navigation.x;state.y=state.navigation.y;state.seen=[]
 }else if(legacy){
   // Preserve ship position and explored fog when converting older routes.
   state.navigation.x=legacy.x;state.navigation.y=legacy.y
 }
}
