import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {terraces,stairs} from './kyoto-yasaka-access.mjs';

const stone=0xb4af9f,sand=0xcbb895,lawn=0x637547;
const rect=(l,r,t,b)=>[[l,t],[r,t],[r,b],[l,b]];
const steps=stairs.map(([l,r,a,b,w,n])=>({l,r,a,b,w,n,mid:x=>a+(b-a)*(x-l)/(r-l)}));
export const lanterns=[
 [451.55,-4076.11],[450.87,-4068.7],[466.94,-4060.57],[475.94,-4054.42],
 [482.05,-4037.75],[497.39,-4044.99],[506.97,-4041.88],[514.88,-4041.24],
 [519.71,-4032.661],[527.45,-4049.12],[545.48,-4047.34],[542.99,-4022.96],
 [528.85,-4021.33],[530.25,-4011.15],[537.16,-4011.04],[552.2,-4035.98],
 [562.34,-4035.11],[577.84,-4034.44],[575.9,-4027.84],[573.39,-4059.26],
 [568.42,-4052.61],[569.93,-4070.98],[516.05,-4071.26],[523.78,-4085.25],
 [499.25,-4091.44],[481.05,-4087.01],[528.43,-3990.44],[535.66,-3990.01]
];
export function courtFinish(plan,trees){
 return gardenFinish('Yasaka',422,-4121,182,mark=>{
  for(const [id,{x,z,w,d}] of plan.plots){
   if(id===328903218)continue;
   mark(x,z,w*.79,d*.72,.841);
   if(id===105449709||id===88108397||id===88108386||id===105449683)mark(x,z,w*.914,d*.977,.414,.634);
  }
  for(const [x,z,r] of trees){
   mark(x,z,.53+1.22*r,.44+1.25*r,.641);
   mark(x,z,1.16,1.16,.923);
   for(let j=0;j<6;j++)mark(x+r*Math.sin(1.19*j),z+r*Math.cos(1.19*j),.44+.21*r,.741+.174*r,.35);
  }
  for(const [x,z] of lanterns){
   mark(x,z,1.551,1.484,.841);mark(x,z,3.615,3.615,.099,.533);
  }
  for(let j=-1;j<=1;j++)mark(536.438+4.073*j,-4053.919+.331*j,3.821,3.138,.61,.642);
  for(const s of [-1,1]){
   mark(535.24,-4035.54+5.612*s,10.17,5.266,.47,.933,-.081);
   mark(535.24+6.114*s,-4035.54,4.774,9.449,.586,.946,-.081);
   mark(443.4,-4073.16+3.11*s,5.76,3.381,.61,.58);
  }
  mark(503.41,-4064.72,10.128,22.717,.756);
  mark(500.87,-4028.39,22.447,10.211,.701,.521);
 });
}

function stoneLane(p,a,b,r,h,grade){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
 const n=Math.ceil(len/2.36),u=-dz*r/len,v=dx*r/len;
 const portal=x=>steps.some(t=>t.l===x||t.r===x);
 const start=portal(a[0]),end=portal(b[0]);
 const point=(j,s)=>[a[0]+dx*j/n+(j===0&&start||j===n&&end?0:s*u),a[1]+dz*j/n+s*v];
 for(let i=0;i<n;i++){
  const strip=[point(i,-1),point(i+1,-1),point(i+1,1),point(i,1)];
  // The outer path crosses the point where the embankment meets
  // the lower street. Split both verges exactly along that break.
  const cut=-4099;
  if(strip.every(q=>q[1]<=cut)||strip.every(q=>q[1]>=cut)){p.paint(strip,h,stone,false,grade);continue;}
  let last=strip.at(-1);
  const before=[],after=[];
  for(const v of strip){
   if((last[1]-cut)*(v[1]-cut)<0){
    const cross=[last[0]+(v[0]-last[0])*(cut-last[1])/(v[1]-last[1]),cut];
    before.push(cross);after.push(cross);
   }
   if(v[1]<=cut)before.push(v);
   if(v[1]>=cut)after.push(v);
   last=v;
  }
  p.paint(before,h,stone,false,grade);p.paint(after,h,stone,false,grade);
 }
}

// The player follows the continuous grade. A tread is centred on that
// curve, so the largest visible offset under the feet is half a riser.
function treads(p,grade,stair){
 const {l,r,w,n,mid}=stair;
 for(let j=0;j<n;j++){
  const x=l+(r-l)*j/n,u=l+(r-l)*(j+1)/n;
  const y=grade((x+u)*.5,(mid(x)+mid(u))*.5);
  const lo=mid(x),hi=mid(u);
  p.paint([[x,lo-w],[u,hi-w],[u,hi+w],[x,lo+w]],.009,j%2?stone:0xaba896,false,()=>y);
 }
}
function grid(p,grade,[l,r,t,b]){
 const stair=steps.find(s=>s.l===l);
 // Reserve the centre strip for actual granite treads.
 const width=stair?.w??0;
 const cuts=[l];
 for(const x of [462.096,469.786,488,550,570.35])if(x>l&&x<r)cuts.push(x);
 cuts.push(r);
 function patch(x,u,t,b){
  for(const cut of [-4099,-4084,-4036,-4032,-3994.84]){
   if(t<cut&&b>cut){patch(x,u,t,cut);patch(x,u,cut,b);return;}
  }
  const count=Math.max(1,Math.ceil((b-t)/4.1));
  for(let j=0;j<count;j++){
   const z=t+(b-t)*j/count,v=t+(b-t)*(j+1)/count;
   const moss=v<=-4083||x<=486.34&&v<=-4053||x>=550&&v<=-4049||x>576.4&&v<=-4034;
   p.paint(rect(x,u,z,v),-.009,moss?lawn:sand,false,grade);
  }
 }
 for(let i=1;i<cuts.length;i++){
  const l=cuts[i-1],r=cuts[i],n=Math.ceil((r-l)/3.76);
  for(let j=0;j<n;j++){
   const x=l+(r-l)*j/n,u=l+(r-l)*(j+1)/n;
   if(!stair)patch(x,u,t,b);
   else if(stair===steps[0])continue;
   else{
    const z=stair.mid(x),v=stair.mid(u),a=Math.min(z,v)-width,c=Math.max(z,v)+width;
    if(a>t)patch(x,u,t,a);
    if(b>c)patch(x,u,c,b);
    p.paint([[x,z-width],[u,v-width],[u,a],[x,a]],-.009,sand,false,grade);
    p.paint([[x,z+width],[u,v+width],[u,c],[x,c]],-.009,sand,false,grade);
   }
  }
 }
 if(stair)treads(p,grade,stair);
}

export function courtFloor(root,material,grade,paths){
 const p=paving(grade);
 for(const patch of terraces)grid(p,grade,patch);
 for(const [l,r] of [[525.89,528.94],[534.747,537.41]]){
  for(let i=0;i<11;i++){
   const a=-3995.44+i*2.69;
   p.paint(rect(l,r,a,a+2.69),.004,lawn,true,grade);
  }
 }
 const lanes=[
  [27580498,3.189],[542675964,3.192],[466400474,3.199],[455316053,2.265],[542675965,2.261],
  [466400470,2.23],[466400467,2.271],[88108405,2.761],[328731590,2.347],[88108407,2.127],
  [466400453,2.576],[84037996,2.196],[328731579,2.027],[579785038,2.027],[88108380,1.446],
  [579785040,1.283],[579785041,1.281],[328731588,1.629],[579785037,1.69],[579785039,1.184],
  [455316044,1.572],[579785036,1.236],[328731576,1.221],[455316045,1.237],[466400437,1.138],
  [328731628,1.19],[466400435,1.172],[328903343,1.254]
 ];
 const ways=new Map(paths.map(t=>[t.id,t.points]));
 for(const [j,[id,w]] of lanes.entries()){
  const points=ways.get('way/'+id).map(([x,,z])=>[x,z]);
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   if(id===84037996&&i<3||id===466400435&&i<3)continue;
   const h=.006+((j*3+i)%11)*.0022;
   stoneLane(p,a,b,w,h,grade);
  }
 }
 const mesh=p.mesh(material,'Kyoto · Yasaka stone courts');
 textureFloor(mesh.geometry);mesh.userData.publicWalkSupport=true;
 root.add(mesh);return mesh;
}

function revetment(p,a,b,grade,sill=0){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/2.31);
 const point=(i,dy=0)=>{
  const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
  return [x,grade(x,z)+dy+sill,z];
 };
 for(let i=0;i<n;i++){
  p.quad(point(i,-2.42),point(i+1,-2.42),point(i+1),point(i),'#ede8d8','stone');
  if(sill===0)p.quad(point(i,-5),point(i+1,-5),point(i+1,-2.42),point(i,-2.42),'#dfdcc9','stone');
  if(sill)p.beam(point(i),point(i+1),.133,'#b4ad9c');
 }
}

export function courtWalls(p,grade){
 for(const {l,r,a,b,w,n,mid} of steps){
  let previous=grade(l,a);
  for(let j=0;j<=n;j++){
   const x=l+(r-l)*j/n;
   const y=j<n?grade(x+(r-l)*.5/n,mid(x+(r-l)*.5/n)):grade(r,b);
   const point=(s,h)=>[x,h,mid(x)+w*s];
   p.quad(point(-1,previous-.04),point(1,previous-.04),point(1,y+.009),point(-1,y+.009),'#99958a');
   previous=y+.009;
  }
  for(const s of [-1,1]){
   const z=a+s*w,v=b+s*w;
   revetment(p,[l,z],[r,v],grade,.249);
   const y=grade(l,a),h=grade(r,b);
   p.beam([l,y+.952,z],[r,h+.952,v],.073,'#62665b');
   for(const t of [0,.5,1]){
    const x=l+t*(r-l),u=z+t*(v-z),k=y+t*(h-y);
    p.beam([x,k,u],[x,k+1.016,u],.06,'#646c60');
   }
  }
 }
 const sides=[
  [[437.356,-4090],[437.356,-4080.217]],[[437.356,-4067.457],[437.356,-4056.3]],
  [[437.356,-4056.3],[462.096,-4056.3]],[[437.356,-4090],[457.909,-4090]],
  [[457.909,-4090],[457.909,-4084]],[[457.909,-4084],[462.096,-4084]],
  [[462.096,-4084],[462.096,-4101]],[[462.096,-4056.3],[462.096,-4034.7]],
  [[486.334,-4021],[495.347,-4021]],[[495.347,-4021],[495.347,-4008.99]],
  [[495.347,-4008.99],[523.62,-4008.99]],[[523.62,-4008.99],[523.62,-3995.44]],
  [[523.62,-3995.44],[527.99,-3995.44]],[[527.99,-3995.44],[527.99,-3965.84]],
  [[535.08,-3995.44],[535.08,-3965.84]],[[535.08,-3995.44],[541.45,-3995.44]],
  [[541.45,-3995.44],[541.45,-4008.99]],[[541.45,-4008.99],[576.41,-4008.99]]
 ];
 for(const [a,b] of sides)revetment(p,a,b,grade);
 for(const [a,b] of sides.slice(0,2)){
  p.beam([a[0],grade(...a),a[1]],[b[0],grade(...b),b[1]],.157,'#a9a08d');
 }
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
