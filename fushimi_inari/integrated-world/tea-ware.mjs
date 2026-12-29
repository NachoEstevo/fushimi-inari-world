import * as THREE from 'three';

// Colours are baked into the wheel profile. Shared vertex-colour materials
// cover both the glazed interior and the exposed clay foot in a single draw.
function wheel(profile,segments,colour){
 const geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments);
 const positions=geometry.attributes.position,colors=new Float32Array(positions.count*3),paint=new THREE.Color();
 for(let i=0;i<positions.count;i++){
  const ring=i%profile.length,angle=Math.floor(i/profile.length)*Math.PI*2/segments;
  paint.set(colour(ring,angle));
  paint.multiplyScalar(.974+.026*Math.cos(angle*3+ring*.23));
  paint.toArray(colors,i*3);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 return geometry;
}

export function teaCup(radius,height,ink='#315468',segments=24){
 const profile=[[0,.065],[.50,.065],[.51,0],[.62,0],[.64,.055],[.64,.11],[.70,.13],
  [.76,.22],[.78,.255],[.79,.275],[.80,.30],[.84,.42],[.91,.64],[.96,.79],[.979,.85],
  [.985,.88],[.991,.91],[1,.963],[.992,.99],[.96,1],[.918,.98],[.91,.945],[.897,.85],
  [.85,.67],[.77,.43],[.68,.26],[.55,.205],[0,.205]].map(([r,y])=>[r*radius,y*height]);
 const rings=segments<20?[0,3,5,7,8,11,14,15,19,21,25,27]:profile.map((_,i)=>i);
 return wheel(rings.map(i=>profile[i]),segments,(index,angle)=>{
  const ring=rings[index];
  if(ring<=5)return '#b59879';
  if(ring===8||ring===15)return ink;
  if(ring===11||ring===12){
   // Staggered broad brush dashes remain legible on the small street shelf.
   const brush=Math.cos(angle*7+(ring===12?.8:0));
   if(brush>.42)return ink;
   if(brush>.05)return '#9eafa6';
  }
  return ring>=19?'#f1ebda':'#d9dbcb';
 });
}

// The spout and the side handle are hollow wheel-thrown sections at right
// angles, as on a yokode kyusu. The pot can rotate about its original pour axis.
export function appendTeaPot(parts,ceramic){
 const clay='#66766b',rim='#b8b7a2',shadow='#414c46';
 const turned=(profile,segments,tints)=>wheel(profile,segments,i=>tints[i]??clay);
 const body=turned([[0,0],[.041,0],[.044,.006],[.048,.012],[.061,.017],[.081,.034],
  [.092,.054],[.095,.075],[.091,.097],[.080,.119],[.064,.131],[.056,.137],[.056,.143],[.051,.145],[0,.142]],
  32,{0:'#a08c70',1:'#a08c70',2:'#a08c70',11:shadow,12:shadow,13:rim});
 parts.put(body,ceramic,false);
 const lid=turned([[0,.143],[.054,.143],[.057,.145],[.058,.149],[.052,.153],[.038,.160],
  [.018,.163],[.009,.165],[.008,.171],[.014,.176],[.013,.181],[.008,.184],[0,.185]],28,{0:shadow,1:shadow,2:shadow,3:rim,7:shadow});
 parts.put(lid,ceramic,false);
 function tube(start,end,profile,tints){
  const from=new THREE.Vector3(...start),axis=new THREE.Vector3(...end).sub(from),length=axis.length();
  const geometry=turned(profile.map(([r,t])=>[r,t*length]),16,tints);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
  parts.put(geometry.translate(...start),ceramic,false);
 }
 tube([-.063,.072,0],[-.150,.140,0],[[.030,0],[.033,.13],[.027,.38],[.018,.74],[.017,.94],[.018,1],[.014,1],[.012,.89],[.009,.66],[0,.65]],{5:rim,6:rim,7:shadow,8:'#353f37',9:'#222a25'});
 tube([.008,.079,.067],[.014,.106,.167],[[.029,0],[.030,.17],[.021,.36],[.020,.68],[.024,.94],[.023,1],[.018,1],[.016,.92],[.014,.67],[0,.64]],{5:rim,6:rim,7:shadow,8:'#424d45',9:'#303a34'});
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
