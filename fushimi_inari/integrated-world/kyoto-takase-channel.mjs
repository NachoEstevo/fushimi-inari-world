import * as THREE from 'three';
import {kamoWater} from './kyoto-kamo-water.mjs';
import {canalStart} from './kyoto-takase-access.mjs';
import {clamp} from './kyoto-gojo-kamo-profile.mjs';

export const canalY=(plan,z,ground)=>ground(plan.axis(z),z)-.84;
const stone='#b8b7ab',base='#666358',iron='#3c4d4c';
function nearBridge(plan,z,margin){
 return plan.bridges.some(b=>Math.abs(z-(b.z+b.v)*.5)<margin+b.width*.5+Math.abs(b.v-b.z)*.5);
}

// The channel shares the Kamo ripple field, time and day/night controls.
// The deck and tree shadows are static scalar weights along its length.
export function drawCurrent(root,plan,ground,lake,trees){
 const pos=[],uv=[],index=[],shadow=[];
 const {start,stop,inlet}=plan,cuts=[start,stop];
 for(let z=Math.ceil(start/2)*2;z>stop;z-=2)if(z<start)cuts.push(z);
 for(const b of plan.bridges)for(const s of [-1,1]){
  const end=(b.z+b.v)*.5+s*b.width*.5;
  cuts.push(end-s*.12,end+s*.71);
 }
 cuts.sort((a,b)=>b-a);
 for(const z of cuts){
  const i=pos.length/3,l=plan.west(z),r=plan.east(z),y=canalY(plan,z,ground);
  let shade=1;
  for(const b of plan.bridges){
   const d=Math.abs(z-(b.z+b.v)*.5)-b.width*.5;
   shade=Math.min(shade,.31+.69*clamp(d+.12));
  }
  const leaf=trees.reduce((a,t)=>Math.min(a,.56+.44*clamp(Math.abs(z-t.z)/t.r)),1);
  shadow.push(shade,shade*leaf);
  pos.push(l-.035,y,z,r+.035,y,z);
  uv.push(0,r-l,r-l,0);
  if(i)index.push(i-2,i-1,i+1,i-2,i+1,i);
 }
 if(inlet){
  const offset=pos.length/3;
  const faces=THREE.ShapeUtils.triangulateShape(inlet.map(([x,z])=>new THREE.Vector2(x,z)),[]);
  for(const [x,z]of inlet){
   pos.push(x,canalY(plan,z,ground),z);uv.push(Math.abs(z+5032.3),Math.abs(z+5020.1));shadow.push(.87);
  }
  for(const [a,b,c] of faces)index.push(offset+c,offset+b,offset+a);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('canalShade',new THREE.Float32BufferAttribute(shadow,1));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
 const finish=kamoWater(lake,trees,{canal:true,start:stop,end:start});
 const mesh=new THREE.Mesh(g,finish.material);
 mesh.name='Takase · current';
 mesh.matrixAutoUpdate=false;root.add(mesh);
 return finish;
}

function deck(p,b,ground){
 const {d,width,foot,id}=b;
 const at=(s,t,h)=>{
  const [x,z]=b.at(s,t);
  return [x,ground(x,z)+b.h(s)+h,z];
 };
 const w=width*.5,wood=id===879654092;
 const rail=wood?'#6a4933':foot?'#435451':iron;
 const road=foot?'#c0b19b':id===198690101||id===198690102?'#898782':'#ada9a1';
 const n=Math.ceil(d/(foot?.849:1.724));
 for(let j=0;j<n;j++){
  const x=d*j/n,u=d*(j+1)/n;
  p.quad(at(x,-w,-.003),at(u,-w,-.003),at(u,w,-.003),at(x,w,-.003),road,'grit');
  if(id===198690090){
   p.quad(at(x,-3.653,.006),at(u,-3.653,.006),at(u,3.653,.006),at(x,3.653,.006),'#88827a','grit');
   for(const s of [-1,1]){
    p.quad(at(x,3.63*s,.011),at(u,3.63*s,.011),at(u,3.493*s,.011),at(x,3.493*s,.011),'#e9e3cf');
    p.quad(at(x,5.14*s,.011),at(u,5.14*s,.011),at(u,5.446*s,.011),at(x,5.446*s,.011),'#dcba59','grit');
   }
  }
  p.quad(at(x,-w,-.343),at(x,w,-.343),at(u,w,-.343),at(u,-w,-.343),base);
  for(const side of [-1,1]){
   const t=w*side,k=t-side*.224;
   const band=(a,c,y,h,ink)=>p.quad(at(x,a,y),at(u,a,y),at(u,c,h),at(x,c,h),ink);
   band(t,t,-.347,.106,stone);
   band(t,k,.106,.106,'#e0d9ca');band(k,k,.106,-.016,base);
   band(t+side*.01,t+side*.01,-.111,-.035,rail);
   if(!foot)band(k-side*.045,k-side*.157,.005,.005,'#ddd6c3');
  }
 }
 const posts=Math.max(3,Math.round(d/1.831));
 for(const sign of [-1,1]){
  const t=sign*(w-.066);
  for(let i=0;i<=posts;i++){
   const x=i*d/posts,edge=i===0||i===posts;
   p.beam(at(x,t,.077),at(x,t,1.093),edge?.145:.067,edge?stone:rail,4);
   if(edge){
    p.beam(at(x,t,1.001),at(x,t,1.114),.172,base,4,true);
    p.beam(at(x,t,.117),at(x,t,.212),.171,base,4);
   }
  }
  const a=d*.5+sign*.771,c=d*.5-sign*.771;
  const name=t-sign*.138;
  p.quad(at(a,name,.517),at(c,name,.517),at(c,name,.94),at(a,name,.94),'#f6e5ba',id);
  for(const h of [.293,.594,.983]){
   p.beam(at(0,t,h),at(d,t,h),h>.8?.067:.039,rail,4);
  }
  const pickets=Math.floor(d/.247);
  for(let i=1;i<pickets;i++){
   const u=i*d/pickets;
   p.quad(at(u,t,.186),at(u+.031,t,.186),at(u+.031,t,.978),at(u,t,.978),rail);
  }
 }
}

function revetment(p,plan,ground,z,v,sign){
 const edge=sign>0?plan.east:plan.west;
 if(sign<0&&plan.inlet&&z<=plan.inlet[0][1]&&v>=plan.inlet.at(-1)[1])return;
 const x=edge(z),u=edge(v);
 const y=ground(x,z),h=ground(u,v);
 const at=(start,d,k)=>{
  const t=start?z:v;
  return [(start?x:u)+d*sign,(start?y:h)+k,t];
 };
 const band=(a,b,c,d,ink,tile,j=.92,l=1)=>p.quad(at(1,a,b),at(0,a,b),at(0,c,d),at(1,c,d),ink,tile,j,l);
 band(-.043,-1.151,0,-.021,'#b9b8a9','masonry',.31,.92);
 band(-.09,-.997,-.036,-.704,'#4b5549','grit',.46,.73);
 band(-.059,-.137,-.061,.036,base);
 band(-.061,.036,.412,.036,stone,'grit');
 // Return from the lower GSI strip to the untouched building datum.
 const upper=(a,q)=>{
  const x=(a?edge(z):edge(v))+sign*q,t=a?z:v;
  return [x,ground(x,t)-.028,t];
 };
 for(const [s,t]of [[.331,2.56],[2.56,8.2],[8.2,23]]){
  if(plan.inlet&&sign<0&&z<=-4995)continue;
  const f=s===.331&&sign===1?'#858a69':'#b7b2a3';
  p.quad(upper(1,s),upper(0,s),upper(0,t),upper(1,t),f,'grit');
 }
 band(.4,.036,.445,-.043,base);
 if(nearBridge(plan,(z+v)*.5,1.33))return;
 if(sign<0&&(z> -4244||z< -4352&&z> -4384))return;
 // Open railings on the public embankment. Keep space for the four
 // school entrance monuments and for the northern approach to the lawn.
 const rail=sign===1?iron:'#5f6357';
 // Thin bars and an open sight line over the festival mooring.
 const top=t=>.78-(sign===1?.13*clamp((7.39-Math.abs(t+4291.24))/2.12):0);
 const za=top(z),va=top(v);
 p.beam(at(1,.162,.035),at(1,.162,za+.059),.052,rail,4);
 p.beam(at(1,.162,za),at(0,.162,va),.043,rail,3);
 p.beam(at(1,.162,.312),at(0,.162,.312),.026,rail,3);
 if(nearBridge(plan,v+(v-z)*.5,1.34)||(sign<0&&v< -4352&&v> -4384)){
  p.beam(at(0,.162,.035),at(0,.162,va+.059),.052,rail,4);
 }
}

export function quay(p,plan,ground,start,stop){
 const n=Math.ceil((start-stop)/2.186);
 const cuts=Array.from({length:n+1},(_,i)=>start+(stop-start)*i/n);
 if(plan.upper){
  for(const z of [...plan.tunnel,-4995,plan.inlet[0][1],plan.inlet.at(-1)[1]])if(z<start&&z>stop)cuts.push(z);
  cuts.sort((a,b)=>b-a);
 }
 for(let i=0;i<cuts.length-1;i++){
  const z=cuts[i],v=cuts[i+1];
  if(plan.tunnel&&z<=plan.tunnel[0]&&v>=plan.tunnel[1])continue;
  for(const sign of [-1,1])revetment(p,plan,ground,z,v,sign);
 }
 for(const b of plan.bridges)if(b.z<=start&&b.z>stop)deck(p,b,ground);
 const lamps=plan.upper?[-4634.51,-4668.24,-4718.85,-4750.13,-4787.03,-4817.7,-4846.67,
  -4913.11,-4948.77,-4973.09,-4998.57,-5043.88]:[-4117.2,-4159.96,-4210.41,-4260.42,-4289.65,-4318.82,-4374.54,-4414.8,-4474.93,-4536.68,-4606.13];
 for(const z of lamps){
  if(z>start||z<=stop)continue;
  const x=plan.east(z)+1.719,y=ground(x,z);
  p.beam([x,y-.083,z],[x,y+3.593,z],.074,iron,6);
  p.beam([x,y-.028,z],[x,y+.549,z],.144,base,6);
  p.box(x,y+3.288,z,.41,.629,.411,iron);
  for(let s=0;s<4;s++){
   const a=s*Math.PI*.5;
   p.panel(x+.211*Math.sin(a),y+3.291,z+.211*Math.cos(a),.321,.476,'lamp','#ffde94',a);
  }
  p.box(x,y+3.628,z,.594,.091,.594,iron);
 }
 if(start!==canalStart)return;
 // The canal goes under Shijō-dōri at the southern limit of this site.
 const z=canalStart,l=plan.west(z),r=plan.east(z),y=ground(plan.axis(z),z);
 p.quad([l,y-1,z],[r,y-1,z],[r,y-.2,z],[l,y-.2,z],'#182320');
 p.box((l+r)*.5,y-.09,z+.068,r-l+.543,.23,.42,stone);
 const at=(x,z)=>[x,ground(x,z)-.029,z];
 for(let a=-223;a< -177;a+=2)for(let b=z;b< -4080;b+=3){
  p.quad(at(a,b),at(a+2,b),at(a+2,b+3),at(a,b+3),'#b7b2a3','grit');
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
