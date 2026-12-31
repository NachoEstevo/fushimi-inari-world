import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {okazakiPlan} from './kyoto-okazaki-profile.mjs';
import {prints,okazakiUV} from './kyoto-okazaki-prints.mjs';
export {okazakiInlay} from './kyoto-okazaki-inlay.mjs';
import {heianSite} from './kyoto-okazaki-court.mjs';
import {suirokakuSite} from './kyoto-okazaki-suirokaku.mjs';
import {nanzenjiSite} from './kyoto-okazaki-nanzenji.mjs';
import {canalSite} from './kyoto-okazaki-canal.mjs';
import {keageSite} from './kyoto-okazaki-keage.mjs';
import {museumsSite} from './kyoto-okazaki-museums.mjs';

export const okazakiSites=[
 ['museums',797,1041,-5318,-4990,181,207],
 ['keage',1370,1729,-4989,-4622,146,171],
 ['biwa',324,1416,-5469,-4622,137,164],
 ['nanzenji',1668,2031,-4987,-4849,157,178],
 ['suirokaku',1870,2039,-4879,-4804,154,174],
 ['heian',778,1003,-5569,-5311,153,179]
];
const painters={museums:museumsSite,keage:keageSite,biwa:canalSite,
 nanzenji:nanzenjiSite,suirokaku:suirokakuSite,heian:heianSite};

const materials=new WeakMap();
function acquire(paint){
 if(!materials.has(paint))materials.set(paint,{...templeMaterial(prints),users:0});
 const finish=materials.get(paint);
 finish.users++;
 return finish;
}
function release(paint,finish){
 if(finish&&!--finish.users){
  materials.delete(paint);
  finish.dispose();
 }
}

function lighting(geometry){
 const {position,normal,color,uv}=geometry.attributes;
 const values=new Uint16Array(position.count*2);
 const grain=okazakiUV.grain,cycle=t=>2*Math.abs(t-Math.round(t));
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i)*1024,v=(1-uv.getY(i))*1024;
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const flat=u>508&&u<511&&v>505&&v<508;
  const carved=flat&&color.getX(i)>color.getZ(i)*2.26&&color.getY(i)<color.getX(i)*.69;
  const lamp=u>=886&&v<110||u>=401&&u<=508&&v>=465&&v<=506;
  const sign=u>=514&&v>=244&&v<=506||u>=608&&v>=710||u>=402&&u<=606&&v>=914;
  const ceramic=u>=514&&u<774&&v<166;
  const glazed=u>=402&&u<=606&&v>513&&v<708;
  const shade=.938-.151*normal.getY(i)+.084*Math.abs(normal.getX(i));
  const beam=.746+.251*Math.cos(x*.178-z*.371);
  values[i*2]=(lamp?.715:sign?.543:ceramic?.252:.233*shade)*65535;
  values[i*2+1]=(lamp?.912:sign?.396:glazed?.313:(carved?.177:.081)*shade*beam)*65535;
  if(carved){
   const vertical=Math.abs(normal.getY(i))<.36;
   const a=vertical?cycle(y/9.74):cycle((x+z)/5.61);
   const b=vertical?cycle((x-z)/3.87):cycle(y/1.524);
   uv.setXY(i,grain[0]+(grain[2]-grain[0])*a,grain[1]+(grain[3]-grain[1])*b);
  }
 }
 geometry.setAttribute('honganjiLight',new THREE.BufferAttribute(values,2,true));
}

// The district controls residency. The lighter site batches choose
// their own visibility and detail independently along the long walks.
export function drawOkazaki(id,group,surface,paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=okazakiPlan(source),groves=[],effects=[];
 const options={source,surface,plan,ground:surface.ground,block,cover,groves,effects,water:waterMaterial??paint.material};
 const sections=painters[id](options).map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 group.add(root);
 let finish,night=0;
 function setLight(n){
  night=n;finish?.setLight(n);
 }
 function build({name,draw},full){
  const p=railParts(okazakiUV),extra=draw(p,full);
  if(!p.vertexCount){
   root.add(extra);
   return extra;
  }
  if(!finish){finish=acquire(paint);finish.setLight(night);}
  const m=p.flush(root,finish.material,'Okazaki · '+name);
  lighting(m.geometry);
  m.castShadow=m.receiveShadow=m.matrixAutoUpdate=false;
  if(extra)m.add(extra);
  return m;
 }
 const stages=siteStages(root,sections,build,setLight,()=>{
  for(const g of groves)g.dispose();
  for(const e of effects)e.dispose?.();
  release(paint,finish);
 });
 const update=stages.update;
 stages.update=(camera,time,opts={})=>{
  update(camera);
  const mode=opts.season??globalThis.document?.body?.dataset?.season;
  for(const g of groves)g.season?.(mode);
  for(const e of effects)e.update?.(camera,time,opts);
 };
 return stages;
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
