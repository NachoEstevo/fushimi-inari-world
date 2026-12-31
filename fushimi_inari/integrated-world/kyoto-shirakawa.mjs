import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {shirakawaPlan} from './kyoto-shirakawa-access.mjs';
import {streamRows,streamWater,nearRow} from './kyoto-shirakawa-current.mjs';
import {channelMargins,embankment,promenade} from './kyoto-shirakawa-banks.mjs';
import {drawCrossing} from './kyoto-shirakawa-bridges.mjs';
import {shoreUV,streamFinish,shine} from './kyoto-shirakawa-paper.mjs';
import {tatsumi} from './kyoto-shirakawa-tatsumi.mjs';
import {shoreTrees,stems,cherryRow,willowRow} from './kyoto-shirakawa-trees.mjs';
import {shallows} from './kyoto-shirakawa-life.mjs';

export function drawShirakawa(group,surface,paint,block,cover,source,waterMaterial){
 return drawStream(group,surface,paint,source,waterMaterial,shirakawaPlan(source));
}
export function drawStream(group,{ground},paint,source,waterMaterial,plan){
 const rows=streamRows(plan,ground);
 const trees=plan.east?plan.trees(rows):shoreTrees(source,rows);
 const root=new THREE.Group(),parts=[];
 group.add(root);
 let light=0,rain=0,finish,water;
 function model(name,draw){
  const p=railParts(shoreUV);
  draw(p);
  if(!finish){finish=streamFinish(paint);finish.setLight(light);}
  const mesh=p.flush(root,finish.material,'Shirakawa · '+name);
  shine(mesh.geometry);
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  return mesh;
 }
 // Global ground and river use one batch each. Build only the closest
 // banks, flowering trees and architecture before revealing the arrival.
 parts.push({r:157,build(){
  const m=channelMargins(plan,ground,paint.material);
  root.add(m);return m;
 }});
 const edges=plan.east?[0,115,218,310,405,rows.at(-1).s+1]:[0,106,224,331,rows.at(-1).s+1];
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i];
  const start=rows.findIndex(q=>q.s>=a),end=i===edges.length-1?rows.length-1:rows.findIndex(q=>q.s>=b);
  const slice=rows.slice(start,end+1);
  const xs=slice.map(q=>q.x),zs=slice.map(q=>q.z);
  const box={x:(Math.min(...xs)+Math.max(...xs))*.5,z:(Math.min(...zs)+Math.max(...zs))*.5,
   w:(Math.max(...xs)-Math.min(...xs))*.5+7,d:(Math.max(...zs)-Math.min(...zs))*.5+7};
  const inReach=t=>t.s>=a&&t.s<b;
  const row=trees.filter(inReach);
  const bridges=plan.bridges.filter(t=>inReach(nearRow(rows,t.x,t.z)));
  parts.push({...box,r:plan.east?101:i===4?93:138,build:()=>model('banks '+i,p=>{
   embankment(p,rows,ground,start,end);
   for(const q of bridges)drawCrossing(p,q,ground);
   if(plan.east)plan.dress(p,row,ground,start,end,rows);
   else stems(p,row,ground);
  })});
 }
 const banks=parts.slice(1);
 const groves=plan.east?[[0,218],[218,348],[348,589]]:[[0,224],[224,467]];
 for(const [a,b] of groves)for(const willow of [true,false]){
  const plants=trees.filter(t=>t.s>=a&&t.s<b&&t.willow===willow);
  if(!plants.length)continue;
  const xs=plants.map(t=>t.x),zs=plants.map(t=>t.z);
  const min=Math.min(...xs),top=Math.min(...zs),w=(Math.max(...xs)-min)*.5,d=(Math.max(...zs)-top)*.5;
  parts.push({x:min+w,z:top+d,w:w+9,d:d+9,r:plan.east?75:93,
   build(){
    const result=willow?willowRow(root,plants,ground,plan,rows):cherryRow(root,plants,ground);
    this.clear=result.clear;this.season=result.season;
    return result.group;
   }
  });
 }
 if(!plan.east)parts.push({x:99,z:-4277,w:81,d:48,r:108,build:()=>model('stone lanes',p=>promenade(p,source.paths,ground))});
 if(!plan.east)parts.push({x:157,z:-4292,w:22,d:9,r:91,build:()=>model('Tatsumi Daimyōjin',p=>tatsumi(p,plan,rows,ground))});
 if(!plan.east)parts.push({x:159,z:-4277,w:13,d:6,r:51,build(){
  let bind;
  const mesh=model('egret and drifting leaves',p=>{bind=shallows(p,rows);});
  this.animate=bind(mesh);return mesh;
 }});
 let remaining=parts.length;
 return {
  get remaining(){return remaining;},
  update(camera,time=0,options){
   if(!root.parent)return;
   const {x,z}=camera.position;
   const season=options?.season??globalThis.document?.body?.dataset?.season??'spring';
   const preload=time===0&&options?.reducedMotion;
   let best=Infinity,next;
   remaining=0;
   let closest=Infinity;
   for(const b of banks){
    const dx=Math.max(0,Math.abs(b.x-x)-b.w),dz=Math.max(0,Math.abs(b.z-z)-b.d);
    closest=Math.min(closest,dx*dx+dz*dz);
   }
   if(!water&&closest<157**2){
    water=streamWater(root,rows,trees,waterMaterial,plan.east);
    water.finish.setLight(light,rain);
   }
   if(water){
    if(!preload||closest<157**2)water.mesh.visible=closest<(water.mesh.visible?169:157)**2;
    if(water.mesh.visible)water.finish.setSeason?.(season);
   }
   for(const part of parts){
    const d=part===parts[0]?closest:Math.max(0,Math.abs(part.x-x)-part.w)**2+Math.max(0,Math.abs(part.z-z)-part.d)**2;
    const within=d<part.r**2;
    if(part.mesh){
     if(!preload||within)part.mesh.visible=d<(part.r+(part.mesh.visible?12:0))**2;
     if(part.mesh.visible)part.season?.(season);
     if(!preload)part.animate?.(time,options,season);
    }else if(within){
     remaining++;
     if(d<best){next=part;best=d;}
    }
   }
   if(next){
    next.mesh=next.build();next.season?.(season);
    next.animate?.(time,options,season);remaining--;
   }
  },
  setLight(value,wet=0){
   light=value;rain=wet;
   water?.finish.setLight(value,wet);finish?.setLight(value);
  },
  dispose(){
   if(!root.parent)return;
   root.removeFromParent();
   for(const part of parts)part.clear?.();
   root.traverse(o=>o.geometry?.dispose());root.clear();
   water?.finish.dispose();finish?.dispose();remaining=0;
  }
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
