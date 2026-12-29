import * as THREE from 'three/webgpu';
import {texture,uniform,uv} from 'three/tsl';
import {railParts} from './keihan-rail-parts.mjs';
import {signs,hommachiPrints} from './kyoto-hommachi-prints.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';

function vending(p,{x,z,side},ground){
 const y=ground(x,z),sign=-side,angle=sign*Math.PI/2;
 const tint=Math.round(z)%2?'#b02c25':'#e1e2db';
 p.box(x,y+.025,z,.74,.22,1.18,'#777671');
 p.box(x,y+.93,z,.72,1.71,1.09,tint);
 p.box(x,y+1.32,z,.75,.85,1.005,'#243031');
 p.panel(x+sign*.38,y+1.32,z,.966,.81,'drinks','#fff',angle);
 p.panel(x+sign*.364,y+.692,z,.995,.421,'pay','#fff',angle);
 p.box(x+sign*.368,y+.32,z,.045,.23,.81,'#222323');
 p.box(x+sign*.381,y+.35,z,.05,.115,.72,'#59646a');
 p.panel(x,y+1.49,z+.548,.67,.31,'tea');
 p.panel(x,y+1.49,z-.548,.67,.31,'tea','#fff',Math.PI);
 const v=z+.83;
 p.beam([x,y-.12,v],[x,y+.85,v],.187,'#bdc6c3',8,true);
 p.beam([x,y+.85,v],[x,y+.91,v],.195,'#385659',8,true);
}

const metal='#595953',insulator='#dadac9',rubber='#242424';
function wires(p,a,b){
 const [x,y,z]=a,[u,v,w]=b;
 for(const [offset,top,sag,r] of [[-.69,8.45,.35,.016],[0,8.45,.33,.014],[.69,8.45,.35,.016],[0,6.6,.63,.031],[-.19,6.36,.5,.019]]){
  let start=[x+offset,y+top,z];
  for(let i=1;i<=6;i++){
   const t=i/6,end=[x+offset+(u-x)*t,y+top+(v-y)*t-4*sag*t*(1-t),z+(w-z)*t];
   p.beam(start,end,r,rubber,3);start=end;
  }
 }
}
function pole(p,point,index){
 const [x,y,z]=point;
 p.beam([x,y-.28,z],[x,y+8.74,z],.145,'#98958d',8,true);
 p.box(x,y+8.24,z,1.71,.083,.08,metal);
 for(const dx of [-.69,0,.69])p.beam([x+dx,y+8.28,z],[x+dx,y+8.47,z],.052,insulator,6,true);
 for(const h of [.14,.86,2.45,5.4,6.32,6.58,7.95])p.beam([x,y+h,z],[x,y+h+.064,z],.152,metal,8);
 p.beam([x,y+.24,z],[x,y+.85,z],.149,'#393933',8);
 for(const h of [.31,.54,.77])p.beam([x,y+h,z],[x,y+h+.072,z],.151,'#dba544',8);
 p.panel(x,y+1.94,z+.15,.225,.24,'number');
 if(index%3===0){
  p.box(x,y+7.12,z,1.3,.092,.23,metal);
  for(const s of [-1,1]){
   const u=x+s*.405;
   p.beam([u,y+7.17,z],[u,y+7.8,z],.224,'#7a8788',9,true);
   p.beam([u,y+7.78,z],[u,y+7.84,z],.239,'#545958',9,true);
   p.beam([u,y+7.82,z],[u,y+8.17,z],.042,metal);
  }
 }else{
  p.beam([x,y+5.38,z],[x-.63,y+5.78,z],.047,metal);
  p.box(x-.72,y+5.77,z,.61,.085,.23,'#767a71');
  p.box(x-.75,y+5.71,z,.48,.057,.19,'#f5f3df');
  p.quad([x-.99,y+5.68,z-.094],[x-.51,y+5.68,z-.094],[x-.51,y+5.68,z+.094],[x-.99,y+5.68,z+.094],'#ffedd3','lamp');
 }
 if(index%6===1||index%6===4){
  const road=index%6===1;
  const w=road?1.22:.55,h=road?.4:.55;
  p.box(x-.18,y+2.98,z+.13,w+.048,h+.042,.095,'#b1b6b4');
  p.panel(x-.18,y+2.98,z+.181,w,h,road?'road':'park');
 }
}
function bridge(p,ground){
 for(const s of [-1,1]){
  const at=(f,y)=>[-170.516-.566*f+s*2.91,0,-1056.077-8.683*f].map((n,k)=>k===1?
   ground(-170.516-.566*f+s*2.91,-1056.077-8.683*f)+y:n);
  for(let i=0;i<=6;i++){
   const f=i/6,[x,y,z]=at(f,.54),end=i===0||i===6;
   p.box(x,y,z,end?.335:.16,end?1.29:1.09,end?.45:.18,'#827b70',.065);
   if(end)p.box(x,y+.66,z,.397,.084,.51,'#aaa397',.065);
   if(i<6){
    for(const h of [.48,.76,1.06])p.beam(at(f,h),at(f+1/6,h),h===1.06?.071:.048,'#68594b',6);
    p.quad(at(f,-.64),at(f+1/6,-.64),at(f+1/6,.34),at(f,.34),'#857b6d');
   }
  }
  const [x,y,z]=at(.5,.76);
  p.box(x,y,z,.15,.29,1.11,'#695939',.065);
  p.panel(x-s*.082,y,z,1.07,.25,'bridge','#fff',-s*Math.PI/2+.065);
 }
}
function crossing(p,ground){
 const z=-1572.5,x=-205.482;
 // White bars run across the carriageway in the direction of pedestrian travel.
 for(let j=-5;j<=5;j++){
  const a=x+j*.47;
  const point=(u,v)=>[u,ground(u,v)+.123,v];
  p.quad(point(a-.127,z+1.27),point(a+.127,z+1.27),point(a+.127,z-1.27),point(a-.127,z-1.27),'#e3e4d8');
 }
 const u=x-2.7,v=z+6.2,y=ground(u,v);
 p.beam([u,y-.12,v],[u,y+4.15,v],.058,'#757972',7);
 p.box(u+.63,y+3.84,v,1.94,.59,.08,'#aeb5b3');
 p.panel(u+.63,y+3.84,v+.042,1.89,.54,'east');
}

function polesAlong(walk,ground){
 const sites=[];
 let z=-548;
 for(let i=1;i<walk.length;i++){
  const [x,,a]=walk[i-1],[u,,b]=walk[i];
  while(z>=b){
   // Keep intersections and the crossing in front of Tōfukuji clear.
   if(walk.some(q=>Math.abs(z-q[2])<3.7))z-=4;
   if(z<b)break;
   const px=x+(u-x)*(z-a)/(b-a)+2.64;
   sites.push([px,ground(px,z),z]);z-=24+sites.length%7;
  }
 }
 return sites;
}

// Only the blocks in sight retain geometry. The same atlas is reused until
// the last block is released. Gardens have their own vertex-colour material.
export function buildHommachi({scene,ground,gardens,segments}){
 const road=segments.filter(s=>s.id==='way/57832384'&&s.a[2]<-533.6);
 const machines=gardens.filter(site=>site.kind==='vending');
 const material=new THREE.MeshLambertNodeMaterial({vertexColors:true,map:hommachiPrints(),side:THREE.DoubleSide});
 const lamps=uniform(0);
 // The left half of the atlas holds vending displays and the lamp swatch.
 // The solid geometry samples white at the right edge and stays unlit.
 if(material.map)material.emissiveNode=texture(material.map).rgb.mul(uv().x.lessThan(.49).select(lamps,0));
 const blocks=new Map();
 let poles,previous;
 function build(k){
  const within=z=>Math.floor(-z/160)===k;
  const p=railParts(signs),group=new THREE.Group();
  for(let i=0;i<poles.length;i++){
   const point=poles[i];
   if(!within(point[2]))continue;
   pole(p,point,i);
   if(i)wires(p,poles[i-1],point);
  }
  for(const {a,b,ya,yb,width} of road){
   if(!within(a[2]))continue;
   const len=Math.hypot(b[0]-a[0],b[2]-a[2]);
   if(len<.01)continue;
   const dx=(a[2]-b[2])/len,dz=(b[0]-a[0])/len;
   for(const s of [-1,1]){
    const edge=(q,y,offset)=>[q[0]+dx*s*(width/2-offset),y+.014,q[2]+dz*s*(width/2-offset)];
    p.quad(edge(a,ya,.60),edge(b,yb,.60),edge(b,yb,.72),edge(a,ya,.72),'#d1d0c7');
   }
  }
  if(within(-1060))bridge(p,ground);
  if(within(-1572))crossing(p,ground);
  const vegetation=[];
  for(const site of gardens)if(within(site.z)){
   if(site.kind==='vending')vending(p,site,ground);
   else vegetation.push(site);
  }
  const fixtures=p.flush(group,material,'Hommachi · wires and street furniture');
  const plants=buildNorthGardens({gardens:vegetation,ground});
  group.add(plants.group);scene.add(group);
  return ()=>{group.removeFromParent();fixtures?.geometry.dispose();plants.dispose();};
 }
 function update(z,walk){
  if(previous!==walk){previous=walk;poles=polesAlong(walk,ground);}
  for(const [k,clear] of blocks)if(Math.abs(z+(k+.5)*160)>375){
   clear();blocks.delete(k);
  }
  for(let k=3;k<=12;k++){
   if(Math.abs(z+(k+.5)*160)>316||blocks.has(k))continue;
   if(k>=6&&walk.at(-1)[2]>-1100)continue;
   blocks.set(k,build(k));
  }
 }
 function blocked(x,z){
  if(x> -145||x< -235)return false;
  for(const [u,,v] of poles)if(Math.abs(z-v)<.42&&(x-u)**2+(z-v)**2<.42**2)return true;
  for(const m of machines)if(Math.abs(z-m.z)<.85&&Math.abs(x-m.x)<.65)return true;
  return false;
 }
 return {update,blocked,setLight(value){lamps.value=value;},dispose(){
  for(const clear of blocks.values())clear();
  blocks.clear();material.map?.dispose();material.dispose();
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
