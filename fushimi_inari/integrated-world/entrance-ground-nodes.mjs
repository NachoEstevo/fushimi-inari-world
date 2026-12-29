import {attribute,varying,texture,mix,normalView,materialColor,materialNormal} from 'three/tsl';
import {makeEntranceGroundFinish,hasDistantGravel} from './entrance-ground.mjs';
import {terrainXZ} from './courtyard-ground-nodes.mjs';
export {makeEntranceGroundMask,makeNorthCourtGrade,makeAzumamaroCourtGrade} from './entrance-ground.mjs';

export function blendEntranceGround(geometry,material,gravel,romon,features){
 const work=entranceGroundWork(geometry,material,gravel,romon,features);let next=work.next();
 while(!next.done)next=work.next();return next.value;
}
export async function blendEntranceGroundAsync(geometry,material,gravel,romon,features,{yieldWork,weight,now=()=>performance.now(),budgetMs=32}={}){
 if(typeof yieldWork!=='function')throw new TypeError('Entrance ground preparation requires yieldWork');
 if(!(budgetMs>0&&budgetMs<=32))throw new RangeError('Entrance ground preparation budget must be between 0 and 32 ms');
 const work=entranceGroundWork(geometry,material,gravel,romon,features,weight);let start=now(),next=work.next();
 while(!next.done){
  if(now()-start>=budgetMs){await yieldWork();start=now();}
  next=work.next();
 }
 return next.value;
}
function* entranceGroundWork(geometry,material,gravel,romon,features,packed){
 material.terrainGravelMap=gravel.map;
 const mask=makeEntranceGroundFinish(romon,features),p=geometry.attributes.position,weights=new Float32Array(p.count),cache=new Map();
 for(let i=0;i<p.count;i++){
  if(i%256===0)yield;
  const x=p.getX(i),z=p.getZ(i);
  if((Math.abs(x-romon.target[0])>100||Math.abs(z-romon.target[2])>100)&&!hasDistantGravel(x,z))continue;
  const key=`${x},${z}`;
  if(!cache.has(key))cache.set(key,mask(x,z));
  weights[i]=cache.get(key);
 }
 geometry.setAttribute('entranceGround',new p.constructor(weights,1));
 const weight=packed??varying(attribute('entranceGround','float'),'entranceGroundWeight');
 material.colorNode=mix((material.colorNode??materialColor).rgb,texture(gravel.map,terrainXZ.div(1.5)).rgb,weight);
 material.normalNode=mix(material.normalNode??materialNormal,normalView,weight).normalize();
 material.needsUpdate=true;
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
