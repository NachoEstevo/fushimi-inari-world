// Keep observations local to each crowd. A menu, a teleport or a stationary
// conversation must never look like a person running toward the visitor.
export function trackWalker(walker,eye,dt){
 const dx=eye.x-walker.x,dz=eye.z-walker.z,d=Math.hypot(dx,dz);
 const speed=dt>0?d/dt:0;
 walker.speed=speed>.8&&speed<12?speed:0;
 if(walker.speed){walker.ux=dx/d;walker.uz=dz/d;}
 walker.x=eye.x;walker.y=eye.y-1.7;walker.z=eye.z;
}

export function preparePassing(person,assembly,clear,walker){
 if(!assembly.isWalkable||!assembly.walkHeight)return;
 person.passing={walker,wait:0,room(x,z){
  if(!assembly.isWalkable(x,z)&&!assembly.isPublicWalkSupport?.(x,z))return null;
  const y=assembly.walkHeight(x,z);
  return clear(x,z,undefined,y)?y:null;
 }};
}

function freeSpace(person,dx,dz){
 const {state:s,passing:p}=person;
 let y=s.y;
 for(let i=1;i<=4;i++){
  const x=s.x+dx*i/4,z=s.z+dz*i/4,next=p.room(x,z);
  if(!Number.isFinite(next)||Math.abs(next-y)>.043)return null;
  for(const other of person.blockers){
   if(other!==p.walker&&Math.abs(other.y-y)<2&&(other.x-x)**2+(other.z-z)**2<1)return null;
  }
  y=next;
 }
 return {x:s.x+dx,y,z:s.z+dz};
}

function crossing(person,x,z){
 const {passing:p,state:s}=person,{ux,uz,speed}=p.walker;
 // Closest approach to the walker’s line of travel. People standing
 // nearby or passing on the other side continue their own activities.
 const along=-x*ux-z*uz,lateral=x*uz-z*ux;
 if(along<.65||along>Math.max(2.5,speed*.85)||Math.abs(lateral)>.43)return;
 const sign=lateral>0?-1:1;
 for(const side of [sign,-sign]){
  const distance=side*Math.min(.72,.59+side*lateral);
  if(Math.abs(distance-lateral)<.46)continue;
  const to=freeSpace(person,distance*uz,-distance*ux);
  if(!to)continue;
  if(person.stop)person.stop.landing=null;
  person.looking=false;
  const from={x:s.x,y:s.y,z:s.z};
  person.aside={from,to,time:0,settle:person.steps?.active ? .19 : 0,duration:Math.max(.4,Math.min(.72,.89*along/speed)),returning:false};
  return;
 }
 p.wait=.33;
}

export function yieldToWalker(person,dt,greeting){
 const p=person.passing;
 if(!p||!dt)return false;
 const s=person.state,w=p.walker,x=w.x-s.x,z=w.z-s.z;
 if(!person.aside){
  if(p.wait>0){p.wait-=dt;return false;}
  if(!w.speed||Math.abs(w.y-s.y)>1.4||x*x+z*z>77)return false;
  if(greeting!==null&&x*x+z*z>2.89)return false;
  crossing(person,x,z);
  if(!person.aside)return false;
 }
 const step=person.aside;
 if(step.time===1){
  if(step.returning){person.aside=null;return false;}
  if(greeting!==null)return false;
  if((w.x-step.from.x)**2+(w.z-step.from.z)**2<6.25){
   s.travel=0;s.state='yield';s.turnRate=0;return true;
  }
  person.aside={from:step.to,to:step.from,time:0,duration:.79,settle:person.steps?.active ? .19 : 0,returning:true};
 }
 const a=person.aside;
 // The camera accelerates from rest. Recheck the remaining time while
 // accelerating rather than taking a whole slow step in front of a run.
 if(!a.returning&&w.speed){
  const along=(a.from.x-w.x)*w.ux+(a.from.z-w.z)*w.uz;
  if(along>0)a.duration=Math.min(a.duration,Math.max(.4,.89*along/(w.speed*(1-a.time))));
 }
 a.time=Math.min(1,a.time+dt/a.duration);
 const u=Math.max(0,(a.time-a.settle)/(1-a.settle)),t=u*u*(3-2*u);
 s.x=a.from.x+t*(a.to.x-a.from.x);
 s.y=a.from.y+t*(a.to.y-a.from.y);
 s.z=a.from.z+t*(a.to.z-a.from.z);
 s.state='yield';s.turnRate=0;s.travel=0;
 return true;
}
