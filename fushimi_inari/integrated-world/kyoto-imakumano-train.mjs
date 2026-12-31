import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {railLevel} from './kyoto-imakumano-cut.mjs';

// A single opaque car shell. Both ends have a gangway and windscreen
// so the same instance can lead or trail the short local service.
export function carriage(p){
 const steel='#b9c0bd',black='#273132',glass='#29414a';
 p.box(0,2.19,0,19.41,2.83,2.79,steel);
 p.box(0,3.67,0,19.21,.23,2.58,'#a7aaa5');
 p.box(0,.62,0,16.93,.39,2.3,'#434445');
 p.box(0,3.91,0,6.23,.27,1.78,'#93938e');
 for(const s of [-1,1]){
  p.box(6.6*s,3.87,0,3.33,.14,1.03,'#898c88');
  p.box(6.69*s,.363,0,2.86,.58,1.82,'#383e3e');
  p.box(9.761*s,2.31,0,.21,2.49,2.76,black);
  p.box(9.88*s,2.69,0,.05,1.31,2.49,glass);
  p.box(9.92*s,2.197,0,.073,2.27,.76,'#262f36');
  p.box(9.895*s,1.641,0,.09,.17,2.64,'#d09b58');
  for(const side of [-1,1]){
   p.panel(9.96*s,1.91,.961*side,.36,.144,'lamp','#fff',s*Math.PI/2);
  }
  p.box(0,2.556,1.402*s,19.19,1.24,.041,black);
  p.box(0,1.73,1.411*s,19.39,.208,.027,'#79604c');
  p.box(0,1.571,1.411*s,19.39,.072,.027,'#357c9d');
  p.box(0,3.32,1.411*s,19.39,.107,.027,'#c49368');
  for(const x of [-8.34,-4.59,-2.64,2.64,4.59,8.34]){
   p.panel(x,2.566,s*1.435,1.74,1.104,'window','#91a9ac',s===1?0:Math.PI);
  }
  for(const x of [-6.49,0,6.49]){
   p.box(x,2.09,s*1.432,1.39,2.34,.041,'#8b9698');
   p.box(x,2.07,s*1.462,.044,2.27,.027,black);
   for(const j of [-1,1])p.panel(x+.341*j,2.537,s*1.471,.482,.946,'paper',glass,s===1?0:Math.PI);
  }
 }
}

export function commuter(root,source,material){
 const points=source.rail.find(t=>t.id==='way/284869372').points;
 const p=railParts(cityUV);carriage(p);
 const model=p.flush(new THREE.Group(),material,'Local carriage');
 const train=new THREE.InstancedMesh(model.geometry,material,4);
 train.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 train.name='Kyoto · Higashiyama local';train.frustumCulled=false;train.visible=false;
 root.add(train);
 const m=new THREE.Matrix4(),angle=new THREE.Euler(0,0,0,'YXZ');
 const zAt=x=>{
  let i=1;
  while(i<points.length-1&&points[i][0]<x)i++;
  const [a,,z]=points[i-1],[u,,v]=points[i];
  return z+(x-a)*(v-z)/(u-a);
 };
 let last,head=-42;
 return {
  train,
  update({position:{x,z}},time,{blocked,reducedMotion}){
   if(x< -58||x>236||Math.abs(z+2069)>91||reducedMotion||!Number.isFinite(time)){
    last=undefined;train.visible=false;return;
   }
   if(blocked){last=undefined;return;}
   if(last!==undefined)head+=Math.max(0,Math.min(.12,time-last))*15.4;
   last=time;
   if(head>474)head=-138;
   // Cull the whole consist together. Dropping one car at the range
   // boundary leaves a moving coupling in clear view down the cutting.
   if(head<x-173||head>x+233){train.visible=false;return;}
   let count=0,u=head;
   for(let i=0;i<4;i++){
    const dx=9.69,dz=zAt(u+dx)-zAt(u-dx);
    angle.y=-Math.atan2(dz,dx*2);
    angle.z=Math.atan2(railLevel(u+dx)-railLevel(u-dx),dx*2);
    if(u>=-131&&u<=314){
     m.makeRotationFromEuler(angle);
     m.setPosition(u,railLevel(u)+.332,zAt(u));train.setMatrixAt(count++,m);
    }
    u-=20.22*Math.cos(angle.y);
   }
   train.count=count;train.visible=count>0;
   if(count)train.instanceMatrix.needsUpdate=true;
  },
  dispose(){train.dispose();}
 };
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
