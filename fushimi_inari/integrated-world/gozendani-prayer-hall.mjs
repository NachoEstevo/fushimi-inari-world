import * as THREE from 'three';
import {valleyTextiles} from './valley-textiles.mjs';
import {valleyLandscape} from './valley-landscape.mjs';
import {gozendaniUpper} from './gozendani-upper.mjs';
import {officeFront} from './gozendani-office.mjs';

const shrineId='way/301554315';
const sourcePhoto='https://jinjafan.jp/2601658/spots/402/';
const near=(a,b)=>Math.abs(a-b)<.003;
const hasBox=(mesh,w,h,d)=>{const p=mesh.geometry?.parameters;return p&&near(p.width,w)&&near(p.height,h)&&near(p.depth,d);};

// This footprint is the office, where the approach divides. The detached
// purple-curtained prayer hall is further up the same stairway, at the
// smaller, separately mapped 祈祷殿. See the paired views of the two sites.
// https://fishaqua.gozaru.jp/kyoto/fushimi/fusimi/text.htm
function officeSite(features,surfaces){
 const site=features.buildings.find(b=>b.id===shrineId);
 const path=features.paths.find(p=>p.id==='way/60272187');
 if(!path||site?.points?.length!==9)return null;
 const [a,b]=site.points.slice(1,3),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 const t=[dx/len,dz/len],front=[-t[1],t[0]],yaw=Math.atan2(front[0],front[1]);
 const edge=[(a[0]+b[0])/2,(a[2]+b[2])/2];
 const nearest=Math.min(...path.points.map(p=>Math.hypot(edge[0]-p[0],edge[1]-p[2])));
 if(len<15||len>17||nearest>2.5)return null;
 const center=[edge[0]-5.274*front[0],edge[1]-5.274*front[1]];
 const world=(u,v)=>[center[0]+t[0]*u+front[0]*v,center[1]+t[1]*u+front[1]*v];
 const ground=surfaces.renderedFloor??surfaces.terrainHeight;
 const grades=[[-6.8,-3],[6.8,-3],[6.8,3],[-6.8,3],[0,3.2]].map(p=>ground(...world(...p)));
 if(!grades.every(Number.isFinite))return null;
 const floor=grades.at(-1)+.104,low=Math.min(...grades)-floor-.34;
 return {center,world,front,yaw,floor,low,route:path.id};
}

export function refineGozendani(root,features,surfaces,legacy,colliders){
 const owner=root.children.find(o=>o.userData.zone==='gozendani');
 if(!owner||owner.userData.prayerHall)return null;
 const hall=owner.children.find(o=>hasBox(o,4.4,2.8,3.2)&&o.userData.interactable);
 const roof=owner.children.find(o=>hasBox(o,5.6,.55,4.4));
 const base=owner.children.find(o=>hasBox(o,5.2,.55,4.2));
 const curtain=owner.children.find(o=>o.geometry?.parameters?.width===3.6&&o.geometry.parameters.height===.95);
 const candle=owner.children.find(o=>o.isGroup&&near(o.position.x,1.85)&&near(o.position.z,1.45));
 const old=colliders.find(c=>c.args.at(-1)==='gozendani'&&Math.hypot(c.args[0]-owner.position.x,c.args[1]-owner.position.z)<.05);
 const site=officeSite(features,surfaces);
 if(!hall||!roof||!base||!curtain||!candle||!old||!site)return null;
 const {center,front,yaw,world,floor,low,route}=site;
 const materials=legacy.materials,atlas=valleyTextiles(materials,curtain.material.map);
 const removedFlames=new Set();candle.traverse(o=>removedFlames.add(o));
 legacy.flickeringCandleMeshes=legacy.flickeringCandleMeshes.filter(o=>!removedFlames.has(o));
 for(const mesh of [roof,base,curtain,candle])mesh.removeFromParent();
 for(const mesh of [roof,base,curtain,hall])mesh.geometry.dispose();
 owner.position.set(center[0],floor,center[1]);owner.rotation.set(0,yaw,0);
 const stats=officeFront(owner,materials,atlas,hall.position,low,surfaces,world,colliders);
 hall.geometry=new THREE.BoxGeometry(5,.154,.15);
 hall.material=new THREE.MeshStandardMaterial({color:0x815538,roughness:.91});
 Object.assign(hall.userData.interactable,{
  language:'en',reach:3.025,title:'Gozendani Hōhaisho · shrine office',
  description:'The steps across from this office lead up to the prayer hall.',
  prompt:'Visit the shrine office',directAction:()=> 'Follow the steps opposite the office to the prayer hall.'
 });
 old.args=[...center,6.761,3.149,yaw,floor+low,floor+2.79,'gozendani'];
 const woodland=valleyLandscape('office',root,materials,surfaces,world);
 const upper=gozendaniUpper(root,features,surfaces,legacy,colliders,atlas);
 const report={triangles:stats.triangles+12,batches:stats.batches+1,poi:shrineId,center:owner.position.toArray(),front,route,sourcePhoto,
  official:'https://inari.jp/en/map/spot_15/',builtIds:[shrineId,...upper.builtIds],woodland,upper,
  provenance:'OSM places the shrine office at the fork. Sliding shutters and covered counter follow the photographs. Dimensions, roof and rear elevation are interpreted.'};
 owner.userData.prayerHall=report;return report;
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
