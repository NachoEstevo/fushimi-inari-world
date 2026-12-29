import {SpatialCollisionWorld} from './collision.mjs';
export const visitorRadius=.48;
export const gaitRadiansPerMeter=7;
export const lowerPrecinct=(x,z)=>x>=-160&&x<=120&&z>=-100&&z<=100;
export function visitorClearance(assembly,local=lowerPrecinct,radius=visitorRadius){
 const world=new SpatialCollisionWorld(4);
 for(const c of assembly.colliders??[]){
  const [x,z]=c.args;
  if(local(x,z))world[c.type==='box'?'addBox':'addCylinder'](...c.args);
 }
 return (x,z,size=radius,y=assembly.walkHeight(x,z))=>{
  if(!Number.isFinite(y))return false;
  const p=world.resolvePlayer(x,y+1.55,z,size);
  // resolvePlayer intentionally has no normal at a cylinder's exact centre.
  const center=(world.grid.get(world._key(Math.floor(x/4),Math.floor(z/4)))??[]).some(c=>Math.hypot(x-c.x,z-c.z)<1e-4&&y+1.7>=c.yMin&&y<=c.yMax);
  return !center&&Math.hypot(p.x-x,p.z-z)<.001;
 };
}
// Leave the public approach free. In the reception court the mapped
// line leads to the prayer steps, never to the actual window. Use the
// continuous strip of public gravel parallel to the displays instead.
function sideOfPath(route,assembly,clear){
 if(!assembly.isWalkable)return route;
 const usable=(x,z)=>!!(assembly.isWalkable(x,z)||assembly.isPublicWalkSupport?.(x,z));
 function paved(points){
  for(let i=0;i<points.length;i++){
   const p=points[i],[x,,z]=p;
   if(!usable(x,z))return false;
   p[1]=assembly.walkHeight(x,z);
   if(!clear(x,z,visitorRadius,p[1]))return false;
   if(i&&Math.abs(p[1]-points[i-1][1])>.045)return false;
  }
  return true;
 }
 if(route.zone==='reception'&&assembly.isPublicWalkSupport){
  const [x,,z]=assembly.spatial.byId.reception.target;
  const points=Array.from({length:27},(_,i)=>[x-1+i*.19,0,z+3.85]);
  if(paved(points))return {...route,points,id:'reception-apron'};
 }
 const [x,,z]=route.points[0],[u,,v]=route.points.at(-1);
 const length=Math.hypot(u-x,v-z);
 if(length<.01)return route;
 for(const offset of [1.25,-1.25,.9,-.9]){
  const t=(route.zone==='romon'||route.zone==='temizuya'?offset:-offset)/length;
  const points=route.points.map(([a,,b])=>[a+(z-v)*t,0,b+(u-x)*t]);
  if(!paved(points))continue;
  // The last stone beside Rōmon meets the sloped rear apron. Turn on
  // the flat side of this joint with room for a final step and both shoes.
  if(route.zone==='romon'&&route.id==='way/626177625'){
   const [endX,,endZ]=points.at(-1);
   while(points.length>2){
    const [px,,pz]=points.at(-1);
    if(Math.hypot(px-endX,pz-endZ)>=.5)break;
    points.pop();
   }
  }
  return {...route,points};
 }
 return route;
}

export function planVisitorRoutes(assembly,clear=visitorClearance(assembly)){
 const groups=new Map(),routes=[];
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
    if(length<4||points.some(p=>!clear(p[0],p[2],visitorRadius,p[1]))||points.some((p,i)=>i&&Math.abs(p[1]-points[i-1][1])>.09))continue;
    if(routes.some(r=>r.points.some(a=>points.some(b=>Math.hypot(a[0]-b[0],a[2]-b[2])<1.6))))continue;
    const mid=points[Math.floor(points.length/2)],score=Math.hypot(mid[0]-anchor.target[0],mid[2]-anchor.target[2]);candidates.push({zone,id,points,score});
   }
  }
  candidates.sort((a,b)=>a.score-b.score);if(candidates[0])routes.push(candidates[0]);
 }
 return routes.map(r=>sideOfPath(r,assembly,clear));
}
// Public stone aprons lift the camera by 25 mm above the visible slab
// in integration.walkHeight. Skinning needs the actual stone, including
// its grade, not that clearance. Station and street routes use other floors.
export function apronHeight(assembly,x,z){
 const floor=assembly.walkHeight(x,z),base=assembly.surfaces?.height?.(x,z);
 return floor>base?Math.max(base,floor-.025):floor;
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

function turnWalker(p,target,dt){
 if(!dt)return;
 const rate=(turnToward(p.yaw,target,dt)-p.yaw)/dt;
 const previous=Math.max(0,Math.sign(rate)*(p.turnRate??0));
 p.turnRate=Math.sign(rate)*Math.min(Math.abs(rate),previous+dt*18);
 p.yaw+=p.turnRate*dt;
}

// Move between sampled public points only. Turn in place before setting off
// after an encounter or changing direction at either end of a walk.
export function stepVisitor(p,dt,blockers=[]){
 dt=Math.max(0,Math.min(.05,dt));p.travel=0;
 const target=p.route.points[p.target],dx=target[0]-p.x,dz=target[2]-p.z,d=Math.hypot(dx,dz);
 const wanted=Math.atan2(dx,dz);
 if(p.pause>0){
  p.pause-=dt;p.state='pause';
  if(p.pause<.92)turnWalker(p,wanted,dt);else p.turnRate=0;
  return;
 }
 const step=Math.min(d,p.speed*dt);
 const x=d?p.x+dx/d*step:p.x,z=d?p.z+dz/d*step:p.z;
 if(blockers.some(b=>Math.abs(b.y-p.y)<2&&Math.hypot(b.x-x,b.z-z)<1.26)){p.state='yield';p.turnRate=0;return;}
 if(d){
  turnWalker(p,wanted,dt);
  // Finish a pivot before advancing. A gentle bend needs no extra stop.
  if(Math.cos(wanted-p.yaw)<(p.state==='turn' ? .998 : .97)){p.state='turn';return;}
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
  if(Math.abs(dot)<.36)continue;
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
  if(d2>.16&&d2<16)turnWalker(s,Math.atan2(dx,dz),dt);else s.turnRate=0;
  return;
 }
 if(person.rest!==undefined){
  s.travel=0;s.state='pause';
  turnWalker(s,person.rest,dt);return;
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
 // A display to one side needs a small turn on the supporting foot.
 // The ordinary pause ends with the same turn back onto the path.
 if(person.looking&&person.landmark&&s.pause>.92){
  const [x,,z]=person.landmark;
  s.travel=0;s.pause-=dt;
  const [u,,v]=s.route.points[s.target];
  const heading=Math.atan2(u-s.x,v-s.z),delta=Math.atan2(x-s.x,z-s.z)-heading;
  const pivot=Math.max(-.44,Math.min(.44,Math.atan2(Math.sin(delta),Math.cos(delta))*.36));
  turnWalker(s,heading+pivot,dt);
  return;
 }
 const previous=s.target;
 stepVisitor(s,dt,person.blockers);
 if(s.pause<=0)person.looking=false;
 if(previous!==stop.index||s.target===previous||s.direction!==stop.direction)return;
 // Walk straight past the display every third time.
 if(++stop.visits%3===0)return;
 stop.landing=(Math.ceil(s.phase/Math.PI-.5)+.5)*Math.PI;
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
