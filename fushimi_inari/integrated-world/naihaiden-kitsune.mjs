import * as THREE from 'three';
import {batch,finish,sculpt,paw,headProfile,patina} from './romon-kitsune.mjs';

// The two inward-facing figures flanking the prayer steps, in local metres.
// https://miyabitan.com/node/97 shows the left fox from the approach.
// https://okudaichi.hatenablog.com/entry/2026/11/15/232239 shows both
// silhouettes from behind, including the gilded jewels on their curled tails.
const bronze='#617676',gold='#edb856',red='#d32f25';

export function seatedBody(body){
 // The haunches support a high, slender breast. The long front legs slope
 // forward, past the tip of the nose when seen from outside the court.
 body('y',14,bronze,[
  [0,.001,-.21,.134,.17,.52],[0,.113,-.203,.174,.189,.72],
  [0,.228,-.187,.17,.195,.87],[0,.337,-.138,.155,.226,.85],
  [0,.438,-.079,.158,.253,.81],[0,.538,-.029,.179,.275,.84],
  [0,.669,.042,.192,.251,.95],[0,.799,.084,.186,.212,1.04],
  [0,.906,.118,.161,.169],[0,1.022,.128,.133,.139,.86],
  [0,1.119,.136,.11,.115,.72],[0,1.223,.14,.104,.108,.73],
  [0,1.295,.145,.104,.111,.76]
 ]);
 for(const s of [-1,1]){
  body('y',9,bronze,[
   [.144*s,.012,-.189,.061,.164,.59],[.153*s,.083,-.18,.077,.183,.8],
   [.161*s,.186,-.166,.082,.171],[.166*s,.285,-.14,.085,.168],
   [.164*s,.412,-.106,.088,.156,1.04],[.149*s,.513,-.096,.071,.12,1.12],
   [.116*s,.566,-.103,.042,.069]
  ]);
  paw(body,.153*s,-.039,.074);
  body('y',9,bronze,[
   [.126*s,.032,.319,.049,.051,.7],[.127*s,.11,.285,.041,.048],
   [.129*s,.246,.238,.039,.054,1.03],[.133*s,.416,.185,.047,.061,1.08],
   [.144*s,.539,.146,.056,.073],[.143*s,.655,.109,.071,.111],
   [.132*s,.755,.097,.067,.115,1.04],[.081*s,.859,.106,.052,.08,.98]
  ]);
  paw(body,.126*s,.336,.066);
 }
}

function jewelledTail(body){
 // The short sinuous shaft is smooth and swells just below the orb.
 body('y',10,bronze,[
  [0,.001,-.393,.04,.095,.54],[0,.026,-.46,.045,.086,.69],
  [0,.054,-.514,.045,.056,.75],[0,.094,-.532,.044,.048],
  [0,.152,-.531,.042,.044],[0,.218,-.506,.041,.045],
  [0,.294,-.473,.04,.043],[0,.367,-.456,.041,.042],
  [0,.443,-.46,.042,.044],[0,.544,-.474,.052,.055],
  [0,.619,-.478,.059,.06,1.06],[0,.665,-.478,.036,.041,.83]
 ]);
 body('y',12,gold,[
  [0,.65,-.478,.029,.029,.58],[0,.666,-.478,.05,.05,.83],
  [0,.69,-.478,.064,.064],[0,.715,-.478,.064,.064,1.19],
  [0,.74,-.478,.051,.051,1.15],[0,.756,-.478,.028,.028,.88]
 ]);
 // Three small tongues of flame crown the jewel.
 for(const s of [-1,0,1]){
  body('y',6,s===0?'#ffcf69':gold,[
   [0,.716,-.478+s*.041,.018,.017,.74],
   [0,.76,-.478+s*.053,.019,.018],
   [.004,.789,-.478+s*.059,.01,.009,1.14],
   [.002,.843-Math.abs(s)*.039,-.476+s*.052,.002,.003,1.2]
  ]);
 }
}

function mouth(head,rice){
 const y=rice?-.123:-.111;
 head('z',10,bronze,[
  [0,-.081,-.017,.088,.05,.64],[0,-.097,.067,.083,.043,.78],
  [0,y+.008,.126,.066,.038,.82],[0,y,.181,.058,.022,.9],
  [0,y+.002,.216,.036,.012]
 ]);
 head('z',8,'#273739',[[0,-.096,.088,.08,.021],[0,-.102,.164,.066,.009],[0,-.099,.217,.041,.004]]);
 if(!rice)return;
 // Cut stalks on the inner cheek, heavy ripe panicles on the outer one.
 head('x',8,gold,[
  [-.154,-.157,.137,.024,.028],[-.146,-.126,.151,.027,.032],
  [-.096,-.106,.17,.021,.022],[-.057,-.103,.174,.013,.014],
  [.082,-.103,.174,.015,.015],[.11,-.098,.172,.022,.024]
 ]);
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,x=.026*Math.cos(a),z=.03*Math.sin(a);
  const end=-.457+.037*Math.sin(k*3.75);
  const stem=[[-.182+x*1.33,end,.105+z*1.32,.002,.003,.81]];
  for(let j=1;j<=8;j++){
   const t=j/9,r=j%2 ? .016 : .008;
   const bend=-.171+.031*t-.024*Math.sin(t*Math.PI);
   stem.push([bend+x*(1.18-.65*t),end-(end+.141)*t,.1+z*(1.22-.66*t)+.044*t,r,r,j%2?1.26:.64]);
  }
  stem.push([-.147+x*.53,-.14,.144+z*.58,.01,.012]);
  head('y',4,k%2?gold:'#ffcd6e',stem);
 }
}

export function votiveBib(cloth){
 // A front panel with a short woven border. The sides gather behind
 // the neck, tapering down to the width of the ties at the back.
 const gather=(p,u,v,t)=>{
  const h=(1.174-p[1])/.27;
  const fold=Math.cos(t*8+h*.72)*.75+Math.cos(t*5-.16)*.25;
  const back=THREE.MathUtils.smoothstep(-v,-.05,.58)*.94;
  const depth=.015*h*fold;
  p[0]=THREE.MathUtils.lerp(p[0]+u*depth,u*.123,back);
  p[2]=THREE.MathUtils.lerp(p[2]+v*depth,.138+v*.126,back);
  p[1]+=h*(.214*back-.039*v+.008*fold);
  return .94+.29*fold;
 };
 const seam=[0,.954,.12,.187,.192,.96];
 cloth('y',36,'#ec8633',[
  [0,.902,.113,.206,.213,.37],[0,.912,.114,.203,.211,.82],
  [0,.933,.117,.196,.201,1.06],seam
 ],(p,u,v,t,i)=>{
  const stitch=Math.cos(18*t);
  if(i===2)p[1]-=.008*stitch;
  const light=i===1 ? .86-.55*stitch : i===2 ? .89+.66*stitch : .54;
  return gather(p,u,v,t)*light;
 },true);
 cloth('y',36,red,[
  seam,[0,1.03,.131,.153,.162],[0,1.11,.136,.131,.139],
  [0,1.155,.138,.124,.131,.85],[0,1.18,.138,.121,.128]
 ],gather,true);
 cloth('y',8,red,[
  [0,1.117,.008,.026,.014,.65],[0,1.141,.012,.036,.026,1.09],
  [0,1.167,.016,.021,.016]
 ]);
 for(const s of [-1,1]){
  cloth('y',5,red,[
   [.072*s,1.008+s*.026,-.019,.02,.009,.74],
   [.045*s,1.087,-.005,.018,.011],[.011*s,1.14,.008,.014,.009,.92]
  ]);
 }
}

export function buildNaihaidenKitsune(group,{x,y,z}){
 if(group.userData.naihaidenKitsune)return group.userData.naihaidenKitsune;
 const metal=batch(),cloth=batch();
 for(const side of [-1,1]){
  const yaw=-side*1.46;
  const body=sculpt(metal,x*side,y,z,yaw);
  seatedBody(body);jewelledTail(body);
  votiveBib(sculpt(cloth,x*side,y,z,yaw));
  const head=sculpt(metal,x*side+.157*Math.sin(yaw),y+1.326,z+.157*Math.cos(yaw),-side*1.15,-.22);
  headProfile(head);mouth(head,side<0);
 }
 const bronzeGeometry=finish(metal),fabric=finish(cloth);
 const foxes=new THREE.Mesh(bronzeGeometry,new THREE.MeshStandardMaterial({
  name:'Naihaiden · gilded bronze',color:'#f3f0d2',vertexColors:true,map:patina(bronzeGeometry),metalness:.37,roughness:.53
 }));
 const bibs=new THREE.Mesh(fabric,new THREE.MeshStandardMaterial({
  name:'Naihaiden · red cloth',vertexColors:true,roughness:.91,side:THREE.DoubleSide
 }));
 foxes.name='Naihaiden · bronze foxes';bibs.name='Naihaiden · folded bibs';
 foxes.castShadow=foxes.receiveShadow=bibs.castShadow=bibs.receiveShadow=true;
 group.add(foxes,bibs);
 const report={built:true,triangles:(metal.index.length+cloth.index.length)/3,collidersAdded:0};
 group.userData.naihaidenKitsune=report;
 return report;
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
