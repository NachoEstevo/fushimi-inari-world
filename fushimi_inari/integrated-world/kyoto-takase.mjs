import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {drawLanding} from './kyoto-funairi.mjs';
import {takasePlan} from './kyoto-takase-access.mjs';
import {takaseFinish,takaseUV,facadeLight} from './kyoto-takase-paper.mjs';
import {drawCurrent,quay} from './kyoto-takase-channel.mjs';
import {treesAlongCanal,blossom,trunks,berth,festivalBoat} from './kyoto-takase-life.mjs';
import {shopRuns} from './kyoto-takase-street.mjs';
import {square,rissei,squareObstacles} from './kyoto-takase-school.mjs';

export function drawTakase(group,surface,paint,block,cover,source,waterMaterial,shops){
 const plan=takasePlan(source),trees=treesAlongCanal(plan,source),{ground}=surface;
 const {upper,start:canalStart,stop:canalEnd}=plan;
 const root=new THREE.Group(),parts=[];
 group.add(root);
 let water,finish,boat,light=0,rain=0;
 function model(name,draw){
  const p=railParts(takaseUV);
  draw(p);
  if(!finish){finish=takaseFinish(paint,upper);finish.setLight(light);}
  const mesh=p.flush(root,finish.material,name);
  facadeLight(mesh.geometry);
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  return mesh;
 }
 if(!upper)squareObstacles(block);
 // These are short weather shelters, not access to the hotel interior.
 if(!upper)for(const [x,z,w,d]of [[-210.922,-4323.457,3.597,4.45],[-242.046,-4255.049,2.873,3.63]]){
  const y=ground(x,z);
  cover.push({id:'rissei-'+x,floor:y,roofY:y+3.467,
   points:[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>[x+u*w/2,y,z+v*d/2])});
 }
 const pitch=(canalStart-canalEnd)/5;
 for(let i=0;i<5;i++){
  const start=canalStart-i*pitch,stop=canalStart-(i+1)*pitch;
  const grove=trees.filter(t=>t.z<=start&&t.z>stop);
  const range={z:(start+stop)*.5,d:pitch*.5};
  parts.push({...range,r:141,build:()=>model('Takase · embankment '+i,p=>{
   quay(p,plan,ground,start,stop);trunks(p,grove,ground);
  })});
  if(grove.length)parts.push({...range,r:98,build(){
   const leaves=blossom(root,grove,ground);
   this.clear=leaves.clear;this.season=leaves.season;
   return leaves.group;
  }});
 }
 if(upper){
  parts.push({x:-232,z:-5019,d:39,r:153,build:()=>model('Takase · Ichi-no-Funairi',p=>drawLanding(p,plan,ground))});
 }else{
  parts.push({x:-230,z:-4299,d:49,r:181,build:()=>model('Takase · Rissei School and hotel',p=>rissei(p,ground))});
  parts.push({x:-219,z:-4291,d:39,r:117,build:()=>model('Takase · Rissei Hiroba',p=>square(p,ground))});
 }
 shopRuns(root,source,ground,shops,parts);
 function release(part){
  if(part.clear)part.clear();
  else {part.mesh.removeFromParent();part.mesh.geometry.dispose();}
  part.mesh=part.clear=part.season=undefined;
 }
 let remaining=parts.length;
 return {
  get remaining(){return remaining;},
  update(camera,time=0,options){
   if(!root.parent)return;
   let nearest=Infinity,next;
   const {x,z}=camera.position;
   const season=options?.season??globalThis.document?.body?.dataset?.season??'spring';
   const preload=time===0&&options?.reducedMotion;
   remaining=0;
   if(!water){
    water=drawCurrent(root,plan,ground,waterMaterial,trees);
    water.setLight(light,rain);
   }
   water.setSeason?.(season);
   for(const part of parts){
    const dx=Math.max(0,Math.abs(x-(part.x??-201))-21);
    const dz=Math.max(0,Math.abs(z-part.z)-part.d);
    const dist=dx*dx+dz*dz;
    if(part.mesh&&part.stale?.())release(part);
    if(part.mesh){
     if(!preload||dist<part.r**2)part.mesh.visible=dist<(part.r+(part.mesh.visible?13:0))**2;
     if(part.mesh.visible)part.season?.(season);
    }else if(dist<part.r**2&&(!part.ready||part.ready())){
     remaining++;
     if(dist<nearest){next=part;nearest=dist;}
    }
   }
   if(next){next.mesh=next.build();next.season?.(season);remaining--;}
   const visible=!upper&&season==='spring'&&(x-plan.axis(berth))**2+(z-berth)**2<78**2;
   if(visible&&!boat)boat=festivalBoat(root,plan,ground,shops);
   if(boat){
    if(!preload||visible||season!=='spring')boat.mesh.visible=visible;
    if(!preload)boat.update(time,options);
   }
  },
  setLight(value,wet=0){
   light=value;rain=wet;water?.setLight(value,wet);finish?.setLight(value);
  },
  dispose(){
   if(!root.parent)return;
   for(const part of parts)if(part.mesh)release(part);
   root.removeFromParent();root.traverse(m=>m.geometry?.dispose());
   root.clear();finish?.dispose();water?.dispose();remaining=0;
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
