const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Stop BEFORE committing a segment that a live crossing has closed. Progress
// remains at the last safe point, so reopening resumes without a camera jump.
export function advanceGuidedRoute(points,index,travelled,distance,canMove=()=>true){
 if(points.length<2)return {index:0,travelled:0,position:points[0]??null,arrived:true,blocked:false};
 index=Math.min(index,points.length-1);
 let position=index===points.length-1?[...points.at(-1)]:mix(points[index],points[index+1],travelled/Math.max(length(points[index],points[index+1]),1e-8));
 let blocked=false,remaining=Math.max(0,distance);
 while(remaining>0&&index<points.length-1){
  const span=length(points[index],points[index+1]);
  if(span<1e-8){index++;travelled=0;continue;}
  const step=Math.min(remaining,span-travelled),next=mix(points[index],points[index+1],(travelled+step)/span);
  if(!canMove(position,next)){blocked=true;break;}
  position=next;travelled+=step;remaining-=step;
  if(travelled>=span-1e-8){index++;travelled=0;}
 }
 return {index,travelled,position,arrived:index>=points.length-1,blocked};
}

// Integrate the actual directions of travel over a short stretch of path.
// Using metres instead of a count of vertices keeps the gaze continuous at
// a densely sampled stair, a long street corner and a double-back. The
// body still visits every source point and obeys the crossing controller.
const behind=1.42,ahead=5.36;
function weightAt(distance){
 const t=Math.max(0,Math.min(1,(distance+behind)/(ahead+behind)));
 return t*t*(3-2*t);
}

export function guidedDirection(points,{index,travelled}){
 let i=index,start=-travelled;
 while(i>0&&start>-behind){
  const a=points[i-1],b=points[i];i--;
  start-=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 }
 let last=0,yaw=0,pitch=0,total=0;
 for(;i<points.length-1&&start<ahead;i++){
  const a=points[i],b=points[i+1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const run=Math.hypot(x,z),end=start+Math.hypot(run,y);
  const w=weightAt(end)-weightAt(start);
  start=end;
  if(run<1e-7||w<=0)continue;
  let angle=Math.atan2(x,-z);
  // Unwrap before averaging. A turn through south must not look north,
  // and a switchback cannot aim straight down as two tangents cancel.
  if(total)angle+=2*Math.PI*Math.round((last-angle)/(2*Math.PI));
  last=angle;
  yaw+=w*angle;
  pitch+=w*Math.max(-.54,Math.min(.47,Math.atan2(y,run)));
  total+=w;
 }
 if(!total)return [0,0,-1];
 return [Math.sin(yaw/total),Math.tan(pitch/total),-Math.cos(yaw/total)];
}
