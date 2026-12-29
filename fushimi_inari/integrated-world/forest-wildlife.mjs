import * as THREE from 'three';

export const wildlifeBudget=Object.freeze({maxBirds:6,visibleDistance:65,trianglesPerBird:90});

// Short illustrative crossings in gaps along the main path, instead of the
// first six trees in forest generation order. The two tree coordinates in
// each record are the bases of existing scene trees, not invented perches.
// A route needs both trees and unobstructed air between the crowns.
const crossings=[
 {site:'Okumiya',trees:[[133.78,-6.54],[134.48,4.44]],start:[136.15,59.5,-6.55],middle:[133.3,57.45,-1.9],end:[137.55,59.45,5.2],duration:2.27,range:11.7},
 {site:'Shin-ike',trees:[[534.64,-111.23],[563.79,-123.54]],start:[536,69.80,-109.5],middle:[543.80,67.18,-122.3],end:[564.60,70.25,-121.9],duration:4.1,range:16},
 {site:'Omatsu',trees:[[654.41,-290.25],[655.36,-270.67]],start:[655.65,126.8,-291.45],middle:[656.90,122.36,-284.15],end:[657.86,119.10,-270.82],duration:2.74,range:14.8},
 {site:'Ainomine',trees:[[929.02,1.26],[935.96,-12.25]],start:[930.38,200.15,2.6],middle:[933.5,198.14,-5.6],end:[937.65,199.58,-12.41],duration:2.51,range:13.5},
 {site:'Osugi',trees:[[913.47,-196.66],[930.51,-183.64]],start:[915.24,161.12,-196.24],middle:[923.18,157.52,-190.42],end:[929.07,160.3,-184.61],duration:2.58,range:14.55}
];

const smooth=THREE.MathUtils.smoothstep;
const preference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

// The body points down local -Z. Use the curve's derivative for yaw and
// pitch. A bulbul alternates bursts of flapping with brief glides.
export function birdPose(route,index,seconds,out={}){
 const {start:a,middle:b,end:c,duration}=route;
 const t=THREE.MathUtils.clamp(seconds/duration,0,1),arc=4*t*(1-t),slope=4-8*t;
 const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2];
 const bx=b[0]-a[0]-.5*dx,by=b[1]-a[1]-.5*dy,bz=b[2]-a[2]-.5*dz;
 const vx=dx+bx*slope,vy=dy+by*slope,vz=dz+bz*slope;
 const rate=5.12+.19*index,phase=(seconds*rate+.18*index+.061*Math.sin(seconds*7))*Math.PI*2;
 // The longer, low pass over the pond has room for a second bound.
 const glide=duration>3
  ?smooth(t,.12,.23)*(1-smooth(t,.31,.42))+smooth(t,.54,.64)*(1-smooth(t,.72,.81))
  :smooth(t,.18,.31)*(1-smooth(t,.47,.58));
 const flap=(1-glide)*(1-.74*smooth(t,.78,.94));
 out.x=a[0]+dx*t+bx*arc;
 out.y=a[1]+dy*t+by*arc+.017*arc*Math.cos(phase)*flap;
 out.z=a[2]+dz*t+bz*arc;
 out.yaw=Math.atan2(-vx,-vz);
 out.pitch=Math.atan2(vy,Math.hypot(vx,vz));
 out.bank=.23*arc*Math.sign(dx*bz-dz*bx);
 out.wing=.13+.91*Math.sin(phase+.16*Math.sin(phase))*flap;
 out.tuck=Math.max(0,Math.cos(phase-.56))*flap;
 out.opacity=smooth(t,0,.074)*(1-smooth(t,.915,1));
 out.flying=t>0&&t<1;
 return out;
}

// Sample the curved centre line against trunks and oriented boxes once,
// at assembly. The clearance covers a 22 cm wing radius, the 1.7 cm
// bob and half a sample even on the longer crossing over the pond.
function obstructed({start:a,middle:b,end:c},args,cylinder,water){
 const pad=.48;
 const floor=args[cylinder?3:5]-pad,roof=args[cylinder?4:6]+pad;
 const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2];
 const bx=b[0]-a[0]-.5*dx,by=b[1]-a[1]-.5*dy,bz=b[2]-a[2]-.5*dz;
 const cos=cylinder?1:Math.cos(args[4]),sin=cylinder?0:Math.sin(args[4]);
 const width=args[2]+pad,depth=args[3]+pad;
 for(let i=0;i<=128;i++){
  const t=i/128,arc=4*t*(1-t);
  const y=a[1]+dy*t+by*arc;
  if(y<floor||y>roof)continue;
  // Shin-ike's walking boundary extends well above its surface.
  if(args[7]==='shin_ike_pond'&&water?.built&&y>water.waterLevel+1.02)continue;
  const x=a[0]+dx*t+bx*arc-args[0],z=a[2]+dz*t+bz*arc-args[1];
  if(cylinder?x*x+z*z<width*width:Math.abs(x*cos-z*sin)<width&&Math.abs(x*sin+z*cos)<depth)return true;
 }
 return false;
}

export function wildlifeAnchors(colliders=[],maxBirds=wildlifeBudget.maxBirds,water){
 // A quadratic with a specified midpoint stays within the larger of
 // the two endpoint offsets from that midpoint on each axis.
 const states=crossings.map((route,index)=>{
  const [x,,z]=route.middle;
  const reach=k=>Math.max(Math.abs(route.start[k]-route.middle[k]),Math.abs(route.end[k]-route.middle[k]))+.7;
  const [first,last]=route.trees,w=reach(0),d=reach(2);
  return {route,index,start:false,end:false,blocked:false,x0:Math.min(x-w,first[0],last[0]),x1:Math.max(x+w,first[0],last[0]),
    z0:Math.min(z-d,first[1],last[1]),z1:Math.max(z+d,first[1],last[1])};
 }).sort((a,b)=>a.x0-b.x0);
 for(let i=0;i<colliders.length;i++){
  const {args:a,type}=colliders[i];
  const cylinder=type==='cylinder';
  if(!a||!cylinder&&type!=='box')continue;
  const radius=a[2]+(cylinder?0:a[3]),x=a[0],z=a[1];
  for(let j=0;j<states.length;j++){
   const state=states[j];
   if(x+radius<state.x0)break;
   if(x-radius>state.x1||z+radius<state.z0||z-radius>state.z1||state.blocked)continue;
   if(obstructed(state.route,a,cylinder,water)){state.blocked=true;continue;}
   if(!cylinder||a[5]!=='forest_tree'&&a[5]!=='tree')continue;
   const [first,last]=state.route.trees;
   if(Math.abs(x-first[0])<.01&&Math.abs(z-first[1])<.01)state.start=true;
   if(Math.abs(x-last[0])<.01&&Math.abs(z-last[1])<.01)state.end=true;
  }
 }
 // The broad phase sorts west to east. Restore the previous timing
 // order so the return crossing leaves the outward flights unchanged.
 return states.filter(s=>s.start&&s.end&&!s.blocked).sort((a,b)=>a.index-b.index)
  .slice(0,Math.max(0,maxBirds)).map(s=>s.route);
}

// Original low-poly hiyodori, about 29 cm long. Vertex colour keeps the
// dark bill and eye, warm ear patch and pale breast on one mesh.
function meshGeometry(positions,colors,indices){
 const shape=new THREE.BufferGeometry();
 shape.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 shape.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 shape.setIndex(indices);
 shape.computeVertexNormals();
 return shape;
}

function bulbulBody(){
 const p=[],c=[],f=[];
 const vertex=(x,y,z,tint)=>{
  p.push(x,y,z);c.push(...new THREE.Color(tint).toArray());return p.length/3-1;
 };
 const dark=0x27212b;
 const rows=[
  [-.101,.029,.007,.006,dark,dark,dark],
  [-.081,.032,.026,.026,0x878386,0x56515a,0xdaceba],
  [-.049,.026,.031,.034,0x999495,0x786970,0xece6d8],
  [-.006,-.002,.036,.041,0x625a5b,0x807478,0xf5edd8],
  [ .062,-.006,.018,.016,0x584b46,0x695954,0xd2bd9f]
 ];
 const tip=vertex(0,.027,-.131,dark);
 for(const [z,y,w,h,top,side,belly] of rows){
  for(let j=0;j<5;j++){
   const t=j*Math.PI*2/5;
   vertex(w*Math.sin(t),y+h*Math.cos(t),z,j===0?top:j===1||j===4?side:belly);
  }
 }
 const rump=vertex(0,-.006,.078,0x544948);
 for(let j=0;j<5;j++){
  const k=(j+1)%5;
  f.push(tip,j+1,k+1,21+k,21+j,rump);
  for(let i=1;i<21;i+=5)f.push(i+j,i+j+5,i+k,i+k,i+j+5,i+k+5);
 }
 for(const side of [-1,1]){
  const patch=(x,y,z,tint)=>vertex(x*side,y,z,tint);
  f.push(patch(.0259,.035,-.074,0x8b5034),patch(.0238,.017,-.058,0xc77343),patch(.030,.036,-.049,0xa15e39));
  const a=patch(.022,.036,-.086,dark),b=patch(.0256,.040,-.080,dark),d=patch(.0259,.035,-.074,dark);
  f.push(a,b,d,a,d,patch(.0231,.030,-.080,dark));
  // Slightly parted outer tail feathers.
  const u=patch(0,-.002,.043,0x4a4141),v=patch(.014,-.007,.044,0x61575b);
  const m=patch(.034,.002,.155,0x544739),n=patch(0,.006,.161,0x352e2f);
  f.push(u,n,v,v,n,m);
 }
 return meshGeometry(p,c,f);
}

// The leading edge bends at the wrist and the primaries separate at the
// tip. The same arched surface is mirrored at the opposite shoulder.
function bulbulWing(){
 const p=[],c=[],f=[];
 const edge=[
  [.007,.008,-.026],[.056,.028,-.044],[.123,.018,-.039],[.184,.005,-.011],
  [.169,.003,-.007],[.201,-.002,.014],[.177,.001,.014],[.196,-.006,.036],
  [.174,0,.031],[.182,-.005,.053],[.148,0,.043],[.154,0,.061],
  [.113,.004,.056],[.061,.003,.051],[.014,.004,.04]
 ];
 for(const [i,point]of edge.entries()){
  p.push(...point);
  c.push(...new THREE.Color(i<3?0x918888:i>11?0x645859:i%2?0x413737:0x978570).toArray());
  f.push(edge.length,(i+1)%edge.length,i);
 }
 p.push(.093,.026,.009);c.push(...new THREE.Color(0x504c56).toArray());
 return meshGeometry(p,c,f);
}

export function createForestWildlife(assembly){
 const group=new THREE.Group();group.name='quiet-forest-birds';group.visible=false;
 const routes=wildlifeAnchors(assembly.colliders,wildlifeBudget.maxBirds,assembly.shinikeWater).map((route,index)=>({route,index,armed:true,delay:0}));
 const body=bulbulBody(),wing=bulbulWing();
 // A single bird crosses at a time. A short dissolve inside the trees
 // avoids a model appearing fully formed if seen from a side path.
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,
  transparent:true,forceSinglePass:true});
 group.add(new THREE.Mesh(body,material));
 const left=new THREE.Mesh(wing,material),right=new THREE.Mesh(wing,material);
 left.position.set(-.011,.004,-.019);right.position.set(.011,.004,-.019);
 group.add(left,right);
 assembly.root.add(group);
 const heading=new THREE.Vector3(),p={};
 let active=null,elapsed=0,previous=null;

 function update(camera,seconds,blocked=false,light='day'){
  const dt=previous===null?0:Math.max(0,Math.min(.08,seconds-previous));previous=seconds;
  if(light==='night'||preference?.matches){active=null;group.visible=false;return;}
  if(blocked)return;
  const eye=camera.position;
  if(!active){
   for(const slot of routes){
    const {middle:m,range}=slot.route;
    const x=m[0]-eye.x,z=m[2]-eye.z,d=x*x+z*z;
    if(d>32*32)slot.armed=true;
    if(!slot.armed)continue;
    if(d>range*range||d<16||Math.abs(m[1]-eye.y)>5){slot.delay=0;continue;}
    camera.getWorldDirection(heading);
    if(x*heading.x+z*heading.z<Math.sqrt(d)*.73){slot.delay=0;continue;}
    slot.delay+=dt;
    if(slot.delay<.28+.067*slot.index)continue;
    active=slot;elapsed=0;slot.delay=0;slot.armed=false;
    break;
   }
   if(!active)return;
  }
  elapsed+=dt;
  birdPose(active.route,active.index,elapsed,p);
  group.position.set(p.x,p.y,p.z);
  if(!p.flying||group.position.distanceToSquared(eye)>wildlifeBudget.visibleDistance**2){
   active=null;group.visible=false;return;
  }
  group.visible=true;material.opacity=p.opacity;
  group.rotation.set(p.pitch,p.yaw,p.bank,'YXZ');
  // The recovery stroke draws the tips in and back. During a glide the
  // wings open fully with a shallow dihedral.
  const span=1-.27*p.tuck;
  left.scale.x=-span;right.scale.x=span;
  left.rotation.set(0,.32*p.tuck,-p.wing);
  right.rotation.set(0,-.32*p.tuck,p.wing);
 }
 // Ambient audio owns the bird calls. Do not add a second sound source.
 return {group,count:routes.length,update,dispose(){
  group.removeFromParent();body.dispose();wing.dispose();material.dispose();
 }};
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
