import * as THREE from 'three';
import {shinmeLamps} from './shinme-lamps.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

// The two flared cast-metal standards at the first riser, and the thinner
// paper lantern beside the upper case (iqK2tg-TxbY 05:59 / 06:25).
function standard(out,m,patina,x,y,z){
  const values=[
    [.223,-.13],[.223,.097],[.196,.128],[.194,.179],[.162,.197],[.135,.501],
    [.143,.535],[.143,.559],[.111,.578],[.101,.623],[.081,.66],[.081,.703],
    [.066,.726],[.052,2.73],[.072,2.743],[.072,2.792],[.101,2.826],[.198,2.875],
    [.204,2.902],[.158,2.925]
  ];
  const post=new THREE.LatheGeometry(values.map(([r,h])=>new THREE.Vector2(r,h)),10);
  out.put(post.translate(x,y,z),patina);
  // Both ends of the standards' ribs sit inside the cast collars.
  for(let i=0;i<6;i++){
    const a=Math.PI*i/3,u=Math.cos(a),v=Math.sin(a);
    out.beam([x+u*.16,y+2.909,z+v*.16],[x+u*.216,y+3.267,z+v*.216],.017,patina,.018,5,true);
    out.beam([x+u*.117,y+.55,z+v*.117],[x+u*.062,y+.698,z+v*.062],.018,patina,.013,5,true);
  }
  const tier=(r,b,h,level,mat=patina)=>{
    const g=new THREE.CylinderGeometry(r,b,h,6,1,mat===m.lanternGlowMat);
    g.rotateY(Math.PI/6);out.put(g.translate(x,y+level,z),mat);
  };
  tier(.222,.152,.352,3.082,m.lanternGlowMat);
  tier(.268,.234,.04,3.261);
  tier(.286,.286,.03,3.296);
  tier(.091,.294,.115,3.363);
  tier(.061,.084,.035,3.435);
  tier(.072,.04,.073,3.489);
  tier(.013,.075,.067,3.559);
}

function paper(out,m,patina,x,y,z){
  out.beam([x,y-.106,z],[x,y+2.861,z],.064,patina,.045,8,true);
  for(const h of [.01,.16,2.67])out.beam([x,y+h,z],[x,y+h+.049,z],.084,patina,.077,8);
  out.beam([x,y+2.87,z],[x,y+3.277,z],.155,m.lanternGlowMat,.162,12,true);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,dx=.16*Math.cos(a),dz=.16*Math.sin(a);
    out.beam([x+dx,y+2.863,z+dz],[x+dx,y+3.275,z+dz],.008,patina,.008,4,true);
  }
  out.beam([x,y+2.833,z],[x,y+2.891,z],.115,patina,.18,12);
  out.beam([x,y+3.261,z],[x,y+3.291,z],.219,patina,.219,12);
  out.beam([x,y+3.29,z],[x,y+3.395,z],.222,patina,.015,12);
}

export function finishOkumiyaApproach(root,m,apron,network,colliders,horseCourt){
  if(!apron)return null;
  const group=new THREE.Group(),out=staticParts(group),lights=[];
  group.name='Okumiya · lower court and iron standards';
  const patina=new THREE.MeshStandardMaterial({color:0x374443,metalness:.5,roughness:.63});
  out.sheet(apron.stone,m.precinctPaving);out.sheet(apron.gravel,m.gravelMat);
  out.sheet(apron.returns,m.entryStoneMat??m.stoneMat);
  for(const [x,z,upper] of [[101.323,-24.266],[101.74,-10.961],[115.608,-11.473,true]]){
    const y=upper?network.height(x,z):apron.surface(x,z);
    if(!Number.isFinite(y))continue;
    (upper?paper:standard)(out,m,patina,x,y,z);
    lights.push([x,y+3.05,z]);
    colliders.push({type:'cylinder',args:[x,z,upper?.088:.22,y-.13,y+3.32,'okumiya_iron_light']});
  }
  const additional=horseCourt?shinmeLamps(group,out,m,horseCourt,network,colliders,lights):0;
  const batch=out.flush();
  if(additional){batch.triangles+=additional;batch.batches++;}
  root.add(group);
  return {...batch,lights};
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
