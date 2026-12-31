import * as THREE from 'three';
import {egret} from './kyoto-river-birds.mjs';
import {nearRow} from './kyoto-shirakawa-current.mjs';
import {clamp} from './kyoto-gojo-kamo-profile.mjs';

// The city photo library's "祇園の桜と鷺" shows the small river habitat.
// https://ja.kyoto.travel/support/media/photo/dl/69
export function shallows(p,rows){
 const q=nearRow(rows,159.68,-4277.16);
 const [x,z]=[q.l[0]+(q.r[0]-q.l[0])*.389,q.l[1]+(q.r[1]-q.l[1])*.389];
 egret(p,[x,z],()=>q.y);
 const count=p.vertexCount;
 const flecks=[];
 for(let i=0;i<39;i++){
  const a=i*2.39996,r=.036+.029*Math.sin(a*.64)**2;
  const center=[x+Math.cos(a)*5,q.y+.027,z+Math.sin(a)*1.453];
  p.tri(center,[center[0]+r,center[1],center[2]],[center[0],center[1],center[2]+r],'#f6ded3');
  flecks.push({a,r});
 }
 return mesh=>{
  const {position,color}=mesh.geometry.attributes,base=position.array.slice(0,count*3);
  position.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,q.y,z),14);
  mesh.geometry.boundingBox=new THREE.Box3(new THREE.Vector3(x-13,q.y-.07,z-7),new THREE.Vector3(x+9,q.y+1.14,z+6));
  let previous,elapsed=0,frame=-1,season;
  const low=rows.findIndex(a=>a.s>q.s-12);
  function animate(time,options,mode){
   if(!mesh.visible){previous=undefined;return;}
   if(season!==mode){
    season=mode;
    const autumn=mode==='autumn';
    for(let i=count;i<position.count;i++)color.setXYZ(i,1,autumn?.35:.74,autumn?.065:.764);
    color.needsUpdate=true;
   }
   if(options?.reducedMotion||options?.blocked)previous=undefined;
   else{
    if(previous!==undefined)elapsed+=Math.max(0,Math.min(.116,time-previous));
    previous=time;
   }
   const step=Math.floor(elapsed*19);
   if(step===frame)return;
   frame=step;
   // Bend about the base of the neck. The folded wings and feet do not move.
   const bow=.061*Math.sin(elapsed*1.63)+1.46*Math.max(0,Math.sin(elapsed*.47))**14;
   const c=Math.cos(bow),s=Math.sin(bow);
   for(let i=0;i<count;i++){
    const u=base[i*3],v=base[i*3+1],w=base[i*3+2],h=v-q.y-.498;
    if(h<=0)continue;
    const d=-.54*(u-x)+.842*(w-z)-.129;
    const weight=clamp((h+.07)/.196);
    const move=((c-1)*d+h*s)*weight;
    position.setXYZ(i,u-.54*move,v+((c-1)*h-d*s)*weight,w+.842*move);
   }
   for(let i=0;i<flecks.length;i++){
    const {a,r}=flecks[i];
    const u=q.s+6.164-((i*11.137+elapsed*.537)%16.224);
    let j=low;while(rows[j+1].s<u)j++;
    const b=rows[j],v=rows[j+1],t=(u-b.s)/(v.s-b.s);
    const d=r*(.43+.411*Math.sin(i));
    const across=.328+.217*Math.sin(a+elapsed*.126);
    const x=b.x+(v.x-b.x)*t+(across-.5)*(b.r[0]-b.l[0]);
    const z=b.z+(v.z-b.z)*t+(across-.5)*(b.r[1]-b.l[1]);
    const y=b.y+(v.y-b.y)*t+.015;
    const f=clamp(Math.min(q.s+6.164-u,u-q.s+10.06)*1.419);
    const dx=f*r*Math.cos(a+.31*elapsed),dz=f*r*Math.sin(a+.31*elapsed);
    const h=count+i*3;
    position.setXYZ(h,x-dx,y,z-dz);
    position.setXYZ(h+1,x+dx,y,z+dz);
    position.setXYZ(h+2,x-dz*d/r,y+.003,z+dx*d/r);
   }
   position.needsUpdate=true;
  }
  return animate;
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
