import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {omatsuGuardian} from './omatsu-guardian.mjs';
import {turnedBands} from './peak-worship.mjs';

const granite=0x87898c,edge=0x9b9d9d,sill=0x55575a;

// The lower shrines have a plain stone terminus above each rake. Only
// Ichinomine has ball finials. Leave all six treads and their opening intact.
function stairReturn({face,box},side,summit,san){
 const x=side*(summit?2.76:2.16),half=.329;
 const top=z=>1.255-.39*(z-.19);
 const outer=summit?.064:.081;
 for(const s of [-1,1]){
  const pt=(z,y)=>[x+s*half,y,z];
  face([pt(-.14,.022),pt(2.482,.022),pt(2.482,top(2.482)),pt(-.14,top(-.14))],granite);
  const cap=(z,y)=>[x+s*(half+.016),top(z)+y,z];
  face([cap(.264,0),cap(2.495,0),cap(2.495,outer),cap(.264,outer)],sill);
 }
 const tip=top(2.482);
 face([[x-half,.022,2.482],[x+half,.022,2.482],[x+half,tip,2.482],[x-half,tip,2.482]],sill);
 const p=(s,z)=>[x+s*(half+.016),top(z)+.081,z];
 if(summit){
  // Narrow transverse joints and worn arrises in the upper stair photograph.
  // https://cdn.japan-travel-note.com/images/00523/35.jpg
  const inset=(s,z)=>[x+s*.328,top(z)+.081,z];
  for(const s of [-1,1]){
   const bevel=z=>[x+s*.345,top(z)+outer,z];
   face([bevel(.264),bevel(2.495),inset(s,2.495),inset(s,.264)],0x9a9b92);
  }
  let a=.264;
  for(const [b,tint] of [[1.044,0x868d87],[1.057,0x535551],[1.842,0x93988e],[1.856,0x50504b],[2.495,0x858a84]]){
   face([inset(-1,a),inset(1,a),inset(1,b),inset(-1,b)],tint);
   a=b;
  }
 }else face([p(-1,.264),p(1,.264),p(1,2.495),p(-1,2.495)],edge);
 box(x,tip+.032,2.489,.69,.083,.022,summit?0x747b75:granite);
 // The new pedestal runs down into the terrace. The former Ninomine one
 // floated above the inclined wall after the earlier stair adaptation.
 const h=san?1.543:1.51;
 box(x,1.203,.108,.684,2*(h-1.203),.674,summit?0x747771:granite);
 box(x,h,.108,.703,.048,.68,edge);
 if(summit)turnedBands(face,x,.108,[[h,.274,sill],[h+.107,.223,0x72756e],[h+.204,.281,0x858780],
  [h+.345,.314,0x96978a],[h+.463,.286,0x8b8d80],[h+.579,.196,0x828274],[h+.638,0]],14);
}

function peakLantern(lamp,{summit,san},panels,side,stone){
 const x=side*(summit?3.75:3.15),z=2.45;
 const roof=lamp.children.find(o=>Math.abs((o.geometry?.parameters?.width??0)-(summit?.86:.96))<.001);
 if(!roof)return;
 if(summit){
  const cap=lamp.children.find(o=>o.geometry?.type==='ConeGeometry');
  roof.removeFromParent();cap?.removeFromParent();
  const p=(u,v,h)=>[x+u,h,z+v];
  for(const s of [-1,1]){
   const g=(u,h)=>p(s*u,s*.466,h);
   panels.face([g(-.426,2.74),g(.426,2.74),g(0,3.097)],granite);
   panels.face([g(-.131,2.764),g(.131,2.764),g(0,2.905)].map(([u,y,v])=>[u,y,v+s*.007]),sill);
   panels.face([g(-.426,2.747),g(.426,2.747),g(.426,2.674),g(-.426,2.674)],sill);
   panels.face([p(s*.426,-.473,2.747),p(s*.426,.473,2.747),p(0,.473,3.096),p(0,-.473,3.096)],granite);
   panels.face([p(s*.426,-.473,2.672),p(s*.426,.473,2.672),p(s*.426,.473,2.747),p(s*.426,-.473,2.747)],sill);
  }
  panels.box(x,2.706,z,.893,.084,.992,sill);
  panels.box(x,3.062,z,.148,.114,1.021,edge);
  panels.box(x,.393,z,.493,.132,.493,edge);
 }else{
  // Keep the registered light and the authored firebox transform together.
  // Aoki's lanterns stand on vermilion posts with a dark green grille.
  lamp.scale.y=san?1.19:1.22;
  const shade=lamp.children.find(o=>o.geometry?.parameters?.width===.48&&o.geometry.parameters.height===.52);
  if(shade)shade.material.color.set(san?0x918d7e:0x8f9e93);
  if(san){
   const gray=stone??roof.material;
   const h=2.69*lamp.scale.y;
   for(const sign of [-1,1]){
    panels.face([[x-.444,h,z+sign*.356],[x+.444,h,z+sign*.356],[x,h+.344,z+sign*.356]],granite);
    panels.box(x+sign*.176,h-.334,z,.097,.633,.489,edge);
   }
   panels.box(x,h-.326,z+.244,.326,.391,.024,0x413b33);
   panels.box(x,h-.601,z,.57,.063,.581,sill);panels.box(x,h,z,.603,.068,.605,edge);
   for(const m of lamp.children){
    const w=m.geometry?.parameters?.width;
    if(w!==.36&&w!==.48)m.material=gray;
   }
  }else{
   const base=lamp.children.find(m=>m.geometry?.parameters?.width===.62);
   if(base&&stone)base.material=stone;
   const h=2.45*lamp.scale.y;
   for(const s of [-1,1]){
    const y=h+s*.089;
    panels.box(x,y,z+.256,.473,.023,.021,0x375143);
    panels.box(x+s*.131,h,z+.256,.018,.535,.021,0x375143);
    const h0=2.693*lamp.scale.y;
    panels.face([[x-.391,h0,z+s*.329],[x+.391,h0,z+s*.329],[x,h0+.315,z+s*.329]],0xf4e9cb);
   }
   panels.box(x,h-.315,z,.555,.038,.555,0xd89846);
   panels.box(x,1.963,z,.25,.038,.25,0xdf9453);
  }
 }
}

// Sannomine, just above the steps. The upper beam has a pale stone
// cap and the column feet are dark. The exact profile is interpreted.
// https://jinjafan.jp/img/shrine/kyoto/2601658/2601658_137.jpg
function sannomineGate({box,face},compound,colliders){
 const z=1.469,verm=0xd9441f;
 for(const side of [-1,1]){
  const x=side*2.252;
  turnedBands(face,x,z,[[.021,.324,sill],[.681,.324,granite],[.749,.297,0x272729],
   [2.071,.277,0x3c393b],[2.198,.308,0x222327],[2.233,.291,verm],[5.289,.247,0xb3291b],
   [5.47,.278,0xb93518],[5.56,.242]],14);
  const pos=compound.localToWorld(new THREE.Vector3(x,0,z));
  colliders.push({type:'cylinder',args:[pos.x,pos.z,.32,pos.y,pos.y+5.56,'sannomine_gate']});
 }
 box(0,4.789,z,6.398,.224,.207,verm);
 box(0,4.636,z,6.491,.061,.23,0x5d4336);
 box(0,5.065,z,.27,.468,.22,verm);
 const p=(x,y,offset)=>[x,y+.311*(x/3.41)**4,z+offset];
 for(let i=0;i<18;i++){
  const l=(i/9-1)*3.41,r=((i+1)/9-1)*3.41;
  for(const s of [-1,1]){
   const strip=(a,b,c,d,tint)=>face([p(l,a,s*b),p(r,a,s*b),p(r,c,s*d),p(l,c,s*d)],tint);
   strip(5.327,.192,5.566,.201,0xb76b50);
   strip(5.566,.264,5.802,.302,i%3?sill:0x636364);
   strip(5.802,.302,5.864,0,granite);
  }
  for(const [y,d]of [[5.327,.192],[5.566,.264]])face([p(l,y,-d),p(r,y,-d),p(r,y,d),p(l,y,d)],0x5d5148);
 }
 for(const x of [-3.41,3.41]){
  face([p(x,5.327,-.192),p(x,5.327,.192),p(x,5.566,.201),p(x,5.566,-.201)],sill);
  face([p(x,5.566,-.264),p(x,5.566,.264),p(x,5.802,.302),p(x,5.802,-.302)],granite);
 }
 box(0,5.27,z+.236,.662,1.068,.183,granite);
 box(0,5.27,z+.332,.573,.943,.028,0xbab29f);
 for(const s of [-1,1])box(0,5.27+s*.508,z+.254,.749,.067,.228,sill);
}

// The approach video shows paired bibbed stone foxes on raised outer
// plinths at 14:01. Reuse the mountain carving. Its small emblems are
// inferred here. Keep the gap between each plinth and the nearby lamp.
// https://www.youtube.com/watch?v=T3HaFfKOruE&t=841s
function sillGuardians({box},compound,materials,colliders){
 const {entryStoneMat:stone,vermilionMat:red,blackNemakiMat:dark}=materials;
 if(!stone||!red||!dark)return 0;
 const cloth=red.clone();cloth.color.set(0xc22220);
 cloth.map=cloth.normalMap=null;cloth.roughness=.97;cloth.metalness=0;
 let triangles=0;
 for(const s of [-1,1]){
  const x=4.937*s,z=1.344;
  box(x,.642,z,1.151,1.215,1.027,sill);
  box(x,.242,z,1.251,.264,1.11,granite);
  box(x,1.225,z,1.268,.157,1.084,edge);
  box(x,1.371,z,1.027,.184,.835,granite);
  const group=new THREE.Group(),parts=staticParts(group);
  omatsuGuardian(parts,s,stone,cloth,dark);
  triangles+=parts.flush().triangles;
  const scale=1.56;
  group.scale.setScalar(scale);
  group.rotation.y=-s*.53;
  group.position.set(s*.804,.786,.028).multiplyScalar(-scale).applyQuaternion(group.quaternion);
  group.position.add(new THREE.Vector3(x,1.463,z));
  compound.add(group);
  const base=compound.localToWorld(new THREE.Vector3(x,0,z));
  const m=compound.matrixWorld.elements;
  colliders.push({type:'box',args:[base.x,base.z,.633,.555,Math.atan2(m[8],m[10]),base.y,base.y+2.62,'sannomine_guardian']});
 }
 return triangles;
}

export function peakApproach(panels,spec,compound,lamps,materials,colliders){
 for(const side of [-1,1]){
  stairReturn(panels,side,spec.summit,spec.san);
  peakLantern(lamps.find(o=>Math.sign(o.position.x)===side),spec,panels,side,materials.entryStoneMat);
 }
 if(!spec.san)return 0;
 sannomineGate(panels,compound,colliders);
 return sillGuardians(panels,compound,materials,colliders);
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
