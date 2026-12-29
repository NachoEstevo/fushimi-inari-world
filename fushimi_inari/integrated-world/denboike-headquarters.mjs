import {markGlazing} from './glazing-mark.mjs';
import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

const HOUSE='way/439990442',PORCH='way/626342295';
// GSI 2008, 2013, 2020 and 2022 orthophotos: a pitched roof above the
// main rectangle and a smaller east return. The visitor's 2020 photograph
// shows a boarded gable, two storeys and a low covered front to the west.
// Attribution of the adjoining narrow footprint to that porch is inferred.
const PHOTO='https://cdn-ak.f.st-hatena.com/images/fotolife/h/hayabusa8823/20201231/20201231141623.jpg';

export function appendDenboikeHeadquarters(root,features,ground,materials,colliders){
  const house=features.buildings.find(b=>b.id===HOUSE)?.points?.slice(0,-1);
  const porch=features.buildings.find(b=>b.id===PORCH)?.points?.slice(0,-1);
  if(house?.length!==7||porch?.length!==6)return null;
  // The two records share the front edge exactly. Keep this registration in
  // preference to a rectangle that spills across the public lane to the south.
  const a=house[0],b=house[1];
  if([a,b].some((p,i)=>Math.hypot(p[0]-porch[i][0],p[2]-porch[i][2])>.05))return null;
  const len=Math.hypot(b[0]-a[0],b[2]-a[2]),c=(b[0]-a[0])/len,s=-(b[2]-a[2])/len;
  const world=(u,v)=>[a[0]+c*u+s*v,a[2]-s*u+c*v];
  const local=p=>[(p[0]-a[0])*c-(p[2]-a[2])*s,(p[0]-a[0])*s+(p[2]-a[2])*c];
  const h=house.map(local),v=porch.map(local),groundY=(u,z)=>ground(...world(u,z));
  const w=h[2][0],d=-h[6][1],tail=-h[3][1],wing=h[5][0];
  if(!(w>12&&w<15&&d>14&&d<16&&tail>d&&wing>0&&wing<w))return null;
  const grades=[...house,...porch].map(p=>ground(p[0],p[2]));
  if(!grades.every(Number.isFinite))return null;
  const floor=Math.max(...grades.slice(0,3))+.13,bottom=Math.min(...grades)-.13;
  const eave=floor+4.5,ridge=eave+2.15;
  const group=new THREE.Group();group.name='Denboike timber headquarters';group.position.set(a[0],0,a[2]);group.rotation.y=Math.atan2(s,c);
  const p=staticParts(group);
  const cedar=textureStreaming.load(new URL('../assets/textures/architectural-r1/cedar-weathered-color.webp',import.meta.url).href);
  cedar.colorSpace=THREE.SRGBColorSpace;cedar.wrapS=cedar.wrapT=THREE.RepeatWrapping;
  const boards=new THREE.MeshStandardMaterial({name:'Denboike timber siding',map:cedar,color:0x83716a,roughness:.96,side:THREE.DoubleSide});
  const roof=new THREE.MeshStandardMaterial({name:'Denboike sheet-metal roofing',color:0x707674,roughness:.8,metalness:.10,side:THREE.DoubleSide});
  const glass=markGlazing(new THREE.MeshStandardMaterial({name:'Denboike gable glazing',color:'#4a5754',roughness:.2}));
  const quad=(a,b,c,d,mat)=>p.sheet([...a,...b,...c,...a,...c,...d],mat);
  const piers=[[0,0],[w,0],[w,-tail],[wing,-tail],[wing,-d],[0,-d]];
  for(let i=0;i<piers.length;i++){
    const [u,z]=piers[i],[u1,z1]=piers[(i+1)%piers.length];
    const ht=i>=2&&i<=3?floor+2.31:eave;
    // The stepped east return is a lower volume of the same mapped shell.
    if(i===1){
      quad([w,bottom,0],[w,bottom,-d],[w,eave,-d],[w,eave,0],boards);
      quad([w,bottom,-d],[w,bottom,-tail],[w,floor+2.31,-tail],[w,floor+2.31,-d],boards);
    }else quad([u,bottom,z],[u1,bottom,z1],[u1,ht,z1],[u,ht,z],boards);
  }
  quad([wing,floor+2.6,-d],[w,floor+2.6,-d],[w,eave,-d],[wing,eave,-d],boards);
  for(const z of [0,-d]){
    p.sheet([0,eave,z,w,eave,z,w/2,ridge,z],boards);
    // Its west front is legible through the trees. The back is unadorned.
    for(const side of [-1,1]){
      const u=side<0?0:w;
      p.beam([u,eave,z],[w/2,ridge,z],.079,boards,.079,4);
    }
  }
  const mid=w/2;
  for(const [lo,hi,yl,yh] of [[-.12,mid,eave-.05,ridge],[mid,w+.12,ridge,eave-.05]]){
    quad([lo,yl,.15],[hi,yh,.15],[hi,yh,-d-.05],[lo,yl,-d-.05],roof);
    for(let z=-.5;z>-d;z-=1.25)p.beam([lo,yl+.012,z],[hi,yh+.012,z],.018,roof,.018,5);
  }
  // East service wing, tucked underneath the main gable.
  quad([wing,floor+2.65,-d],[w,floor+2.65,-d],[w,floor+2.31,-tail],[wing,floor+2.31,-tail],roof);
  const paneY=floor+3.15;
  p.box(1.35,1.0,.034,w*.25,paneY,.025,glass);
  for(const dy of [-.27,0,.22])p.box(1.35,.04,.052,w*.25,paneY+dy,.039,boards);
  for(const dx of [-.66,.12,.66])p.box(.049,1.0,.05,w*.25+dx,paneY,.038,boards);
  const low=floor+2.07,high=floor+2.48;
  for(const [start,end,front] of [[v[0][0],v[4][0],v[5][1]],[v[3][0],v[1][0],v[2][1]]]){
    if(!(front>1&&end>start))continue;
    quad([start,high,0],[end,high,0],[end,low,front],[start,low,front],roof);
    p.box(end-start,.13,.11,(end+start)/2,low-.05,front,boards);
    for(const u of [start+.13,(start+end)/2,end-.13]){
      const y=groundY(u,front-.10)-.04;
      p.box(.114,low-y,.114,u,(low+y)/2,front-.10,boards);
    }
  }
  const stats=p.flush();for(const mesh of group.children)mesh.castShadow=false;
  // The public lane follows the south wall. Only the two enclosed volumes
  // obstruct walking; the west canopy stays open between its thin posts.
  for(const [u0,u1,z0,z1] of [[0,w,-d,0],[wing,w,-tail,-d]]){
    const center=world((u0+u1)/2,(z0+z1)/2);
    colliders.push({type:'box',args:[...center,(u1-u0)/2-.04,(z1-z0)/2-.04,group.rotation.y,bottom,eave,'denboike_enclosed_headquarters']});
  }
  group.userData={source:PHOTO,cityGml:'bldg_33d51934-49c5-42df-bf63-ba9271ad19d8'};root.add(group);
  return {builtIds:[HOUSE,PORCH],stats};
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
