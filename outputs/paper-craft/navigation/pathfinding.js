// Use a water grid for routing, then skip waypoints with a clear line of sight.
function safe(x,y){
 const {side,top,bottom}=NavigationConfig.routes;
 return x>=side&&x<=W-side&&y>=top&&y<=H-bottom&&Coast.water(x,y)
}
function clearLine(a,b,passable=safe){
 const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/NavigationConfig.routes.sampleStep));
 for(let j=1;j<=steps;j++)if(!passable(a.x+(b.x-a.x)*j/steps,a.y+(b.y-a.y)*j/steps))return false;
 return true
}

// Rebuild once after Coast.prepare. Edges are checked against the same hull
// clearance as a direct tap, including diagonal passages between islands.
function createSeaRoutes(safe){
 const visible=(a,b)=>clearLine(a,b,safe);
 const {step}=NavigationConfig.routes,cols=Math.floor(W/step)+1,rows=Math.floor(H/step)+1;
 const size=cols*rows,water=new Uint8Array(size),edges=new Uint8Array(size);
 const offsets=[-1,1,-cols,cols,-cols-1,cols+1,-cols+1,cols-1];
 const cost=new Float64Array(size),parent=new Int32Array(size),closed=new Uint8Array(size);
 const point=id=>({x:id%cols*step,y:Math.floor(id/cols)*step});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function prepare(){
   edges.fill(0);
   for(let i=0;i<size;i++){
     const p=point(i);
     water[i]=safe(p.x,p.y);
     if(!water[i])continue;
     // Each pair shares a link. The outer grid rows and columns are dry.
     for(let k=0;k<8;k+=2){
       const other=i+offsets[k];
       if(water[other]&&visible(p,point(other))){
         edges[i]|=1<<k;
         edges[other]|=1<<(k+1)
       }
     }
   }
 }

 // Binary min-heap. Favor cells nearer the goal when estimates are equal.
 const before=(a,b)=>a.f===b.f?a.h<b.h:a.f<b.f;
 function push(heap,item){
   let i=heap.length;
   while(i>0){
     const up=(i-1)>>1;
     if(!before(item,heap[up]))break;
     heap[i]=heap[up];i=up
   }
   heap[i]=item
 }
 function pop(heap){
   const first=heap[0],last=heap.pop();
   if(heap.length){
     let i=0;
     while(2*i+1<heap.length){
       let child=2*i+1;
       if(child+1<heap.length&&before(heap[child+1],heap[child]))child++;
       if(!before(heap[child],last))break;
       heap[i]=heap[child];i=child
     }
     heap[i]=last
   }
   return first
 }

 function smooth(start,id,dest){
   const reverse=[dest],route=[];
   for(;id!==-1;id=parent[id])reverse.push(point(id));
   let anchor=start;
   while(reverse.length){
     let j=0;
     while(j<reverse.length-1&&!visible(anchor,reverse[j]))j++;
     anchor=reverse[j];route.push(anchor);reverse.length=j
   }
   return route
 }

 function find(start,dest){
   if(!safe(dest.x,dest.y))return;
   if(visible(start,dest))return [dest];
   const heap=[];
   closed.fill(0);cost.fill(Infinity);
   function offer(id,g,from){
     if(closed[id]||g>=cost[id])return;
     cost[id]=g;parent[id]=from;
     // Straight-line lower bound, including the final off-grid approach.
     const dx=id%cols*step-dest.x,dy=Math.floor(id/cols)*step-dest.y;
     const h=Math.sqrt(dx*dx+dy*dy);
     push(heap,{id,h,f:g+h})
   }
   // The moving ship can be between cells when the player changes course.
   const base=Math.round(start.y/step)*cols+Math.round(start.x/step);
   for(const offset of [0,...offsets]){
     const id=base+offset;
     if(!water[id])continue;
     const p=point(id);
     if(visible(start,p))offer(id,distance(start,p),-1)
   }
   while(heap.length){
     const {id,h}=pop(heap);
     if(closed[id])continue;
     closed[id]=1;
     if(h<NavigationConfig.routes.finishDistance&&visible(point(id),dest))return smooth(start,id,dest);
     for(let k=0;k<8;k++){
       if(edges[id]&(1<<k))offer(id+offsets[k],cost[id]+(k<4?step:step*Math.SQRT2),id)
     }
   }
 }
 return {prepare,find,visible}
}
const SeaRoutes=createSeaRoutes(safe);
function path(dest,start={x:state.x,y:state.y}){
 return SeaRoutes.find(start,dest)
}
