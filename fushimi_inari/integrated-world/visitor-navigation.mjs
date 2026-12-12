import {SpatialCollisionWorld} from './collision.mjs';
export const visitorRadius=.48;
export const gaitRadiansPerMeter=7;
export function visitorClearance(assembly){
 const world=new SpatialCollisionWorld(4);
 for(const c of assembly.colliders){const a=c.args;if(a[0]<-160||a[0]>120||a[1]<-100||a[1]>100)continue;world[c.type==='box'?'addBox':'addCylinder'](...a);}
 return (x,z)=>{const y=assembly.walkHeight(x,z);if(!Number.isFinite(y))return false;
  const p=world.resolvePlayer(x,y+1.55,z,visitorRadius);
  // resolvePlayer intentionally has no normal at a cylinder's exact centre.
  const center=(world.grid.get(world._key(Math.floor(x/4),Math.floor(z/4)))??[]).some(c=>Math.hypot(x-c.x,z-c.z)<1e-4&&y+1.7>=c.yMin&&y<=c.yMax);
  return !center&&Math.hypot(p.x-x,p.z-z)<.001;
 };
}
export function planVisitorRoutes(assembly){
 const clear=visitorClearance(assembly),groups=new Map(),routes=[];
 for(const s of assembly.surfaces.segments){if(s.stair||s.kind==='restricted'||s.width<2.2)continue;if(!groups.has(s.id))groups.set(s.id,[]);groups.get(s.id).push(s);}
 for(const zone of ['reception','entrance','temizuya','romon','gehaiden','naihaiden']){
  const anchor=assembly.spatial.byId[zone];if(!anchor)continue;
  const candidates=[];
  for(const [id,segments]of groups){const ordered=[...segments].sort((a,b)=>a.distance-b.distance);
   for(let start=0;start<ordered.length;start++){
    const points=[];let length=0,previous=null;
    for(let j=start;j<ordered.length&&length<6;j++){
     const s=ordered[j],l=Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]);if(previous&&Math.hypot(previous[0]-s.a[0],previous[1]-s.a[2])>.05)break;
     if(Math.hypot(s.a[0]-anchor.target[0],s.a[2]-anchor.target[2])>20)break;
     const count=Math.ceil(l/.2);
     for(let k=0;k<=count;k++){const t=k/count,x=s.a[0]+(s.b[0]-s.a[0])*t,z=s.a[2]+(s.b[2]-s.a[2])*t,y=assembly.walkHeight(x,z);if(!points.length||Math.hypot(points.at(-1)[0]-x,points.at(-1)[2]-z)>.01)points.push([x,y,z]);}
     length+=l;previous=[s.b[0],s.b[2]];
    }
    if(length<4||points.some(p=>!clear(p[0],p[2]))||points.some((p,i)=>i&&Math.abs(p[1]-points[i-1][1])>.09))continue;
    if(routes.some(r=>r.points.some(a=>points.some(b=>Math.hypot(a[0]-b[0],a[2]-b[2])<1.6))))continue;
    const mid=points[Math.floor(points.length/2)],score=Math.hypot(mid[0]-anchor.target[0],mid[2]-anchor.target[2]);candidates.push({zone,id,points,score});
   }
  }
  candidates.sort((a,b)=>a.score-b.score);if(candidates[0])routes.push(candidates[0]);
 }
 return routes;
}
export function createVisitorState(route,index=0,start=0){
 const p=route.points[start],next=route.points[start+1];
 return {route,x:p[0],y:p[1],z:p[2],target:start+1,direction:1,pause:1+index*.7,
  speed:.65+(index%3)*.08,yaw:Math.atan2(next[0]-p[0],next[2]-p[2]),phase:index,state:'pause',travel:0};
}

export function turnToward(current,target,dt){
 const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current)),limit=dt*3.4;
 return current+Math.min(limit,Math.max(-limit,delta*Math.min(1,dt*6)));
}

// Move between sampled public points only. Turn in place before setting off
// after an encounter or changing direction at either end of a walk.
export function stepVisitor(p,dt,blockers=[]){
 dt=Math.max(0,Math.min(.05,dt));p.travel=0;
 const target=p.route.points[p.target],dx=target[0]-p.x,dz=target[2]-p.z,d=Math.hypot(dx,dz);
 const wanted=Math.atan2(dx,dz);
 if(p.pause>0){
  p.pause-=dt;p.state='pause';
  if(p.pause<.92)p.yaw=turnToward(p.yaw,wanted,dt);
  return;
 }
 const step=Math.min(d,p.speed*dt);
 const x=d?p.x+dx/d*step:p.x,z=d?p.z+dz/d*step:p.z;
 if(blockers.some(b=>Math.abs(b.y-p.y)<2&&Math.hypot(b.x-x,b.z-z)<1.26)){p.state='yield';return;}
 if(d){
  p.yaw=turnToward(p.yaw,wanted,dt);
  if(Math.cos(wanted-p.yaw)<.88){p.state='turn';return;}
  p.x=x;p.z=z;p.y+=(target[1]-p.y)*step/d;p.travel=step;
 }
 p.state='walk';p.phase+=step*(p.radiansPerMeter??gaitRadiansPerMeter);
 if(d<=step+.001){
  if(p.target===0||p.target===p.route.points.length-1){
   p.direction*=-1;p.pause=2.5+(p.phase%2);p.state='pause';
  }
  p.target+=p.direction;
 }
}

// Pick one existing, interior pavement sample where the display is in
// front of the passerby. Neither the walking path nor its clearance changes.
export function planViewStop(route,landmark){
 if(!landmark||!landmark.every(Number.isFinite))return null;
 const points=route.points;
 let best=null;
 for(let i=1;i<points.length-1;i++){
  const [x,,z]=points[i],dx=landmark[0]-x,dz=landmark[2]-z,d=Math.hypot(dx,dz);
  if(d<4||d>15||Math.hypot(x-points[0][0],z-points[0][2])<1.8||
     Math.hypot(x-points.at(-1)[0],z-points.at(-1)[2])<1.8)continue;
  const tangent=Math.atan2(points[i+1][0]-points[i-1][0],points[i+1][2]-points[i-1][2]);
  const dot=Math.cos(Math.atan2(dx,dz)-tangent);
  if(Math.abs(dot)<.55)continue;
  const score=Math.abs(d-7)+2*Math.abs(Math.abs(dot)-.71);
  if(!best||score<best.score)best={index:i,direction:dot>0?1:-1,score,visits:0,landing:null};
 }
 return best;
}

export function moveVisitor(person,eye,dt,greeting){
 const s=person.state,stop=person.stop;
 if(greeting!==null){
  s.travel=0;
  if(stop)stop.landing=null;
  if(person.looking){person.looking=false;s.pause=Math.min(s.pause,.92);}
  const dx=eye.x-s.x,dz=eye.z-s.z,d2=dx*dx+dz*dz;
  if(d2>.16&&d2<16)s.yaw=turnToward(s.yaw,Math.atan2(dx,dz),dt);
  return;
 }
 if(!stop)return stepVisitor(s,dt,person.blockers);
 if(stop.landing!==null){
  // Finish the current step where both feet share the same fore-aft
  // coordinate. The raised foot can now settle without sliding forward.
  const rate=s.speed*(s.radiansPerMeter??gaitRadiansPerMeter);
  stepVisitor(s,Math.min(dt,(stop.landing-s.phase)/rate),person.blockers);
  if(s.phase<stop.landing-1e-7)return;
  stop.landing=null;
  s.state='pause';s.pause=2.72+.42*Math.sin(s.phase*1.78);person.looking=true;
  return;
 }
 const previous=s.target;
 stepVisitor(s,dt,person.blockers);
 if(s.pause<=0)person.looking=false;
 if(previous!==stop.index||s.target===previous||s.direction!==stop.direction)return;
 // Occasionally walk straight past, and leave room for an approaching player.
 if(++stop.visits%3===0||Math.hypot(s.x-eye.x,s.z-eye.z)<1.45)return;
 stop.landing=(Math.ceil(s.phase/Math.PI-.5)+.5)*Math.PI;
}
