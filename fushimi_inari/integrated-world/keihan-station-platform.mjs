import * as THREE from 'three';
import {KEIHAN_PLATFORM2} from './keihan-station-spec.mjs';

// Align the prints and their cases to the sloping plan of the east wall.
// The positive local X of a passenger-facing sign points south, to the exit.
const [, , ,[ax,az],[bx,bz]]=KEIHAN_PLATFORM2;
const slope=(bx-ax)/(bz-az);
export const wallX=z=>ax+(z-az)*slope;
export const wallYaw=-Math.PI/2+Math.atan(slope);
export const posterZ=[-179.4,-181.9,-184.4];
// Repeat the walking directions at the exit, two bays before the gates.
export const wallCases=[...posterZ.entries(),[2,-162.8]];
export const gateHeader={x:-302.5,y:2.264,z:-152.455,width:3.62,height:.432};

// Four pairs of facing bucket seats on P2, as photographed in 2019.
// https://fushimiinari-guide.com/fushimiinari-station/
// The first and last row anchors and the +.54 m seat plane are retained.
export const platformRows=[[-184.9,1],[-186.86,-1],[-191.04,1],[-193,-1]];
export const platformSeats=[-300.4,-301.1];
// Leave the last seat's rolled back and right arm outside the end panel.
// Keep the shells, the near print and the obstruction on the same centre.
export const lockerZ=-195.52;

export function platformChairs(parts,materials,floor,collider){
 const {metal,dark,wallBand}=materials;
 const body=new THREE.Shape();
 const section=[[-.294,.51],[-.279,.536],[-.245,.54],[.165,.54],[.196,.564],[.207,.604],
  [.218,.861],[.25,1.039],[.278,1.062],[.303,1.047],[.268,.83],[.257,.54],[.232,.484],[-.22,.459],[-.278,.477]];
 for(const [i,[z,y]]of section.entries())i?body.lineTo(z,y):body.moveTo(z,y);
 const shell=new THREE.ExtrudeGeometry(body,{depth:.554,steps:1,bevelEnabled:false});
 shell.translate(0,0,-.277).rotateY(-Math.PI/2);
 // A satin moulded shell catches light along the rolled lip and loses it
 // where the back folds into the pan. All eight chairs use one batch.
 const resin=new THREE.MeshStandardMaterial({color:'#47454a',roughness:.36,vertexColors:true});
 const {position,normal}=shell.attributes,shade=new Float32Array(position.count*3);
 for(let i=0;i<position.count;i++){
  const h=position.getY(i),d=position.getZ(i),up=normal.getY(i);
  const rise=THREE.MathUtils.smoothstep(h,.54,1.045);
  const lip=THREE.MathUtils.smoothstep(-d,.16,.28);
  const k=.44+.73*rise+.35*lip+.5*up;
  shade.fill(Math.max(.28,k),3*i,3*i+3);
 }
 shell.setAttribute('color',new THREE.BufferAttribute(shade,3));
 const armCurve=new THREE.CatmullRomCurve3([[-.17,.48],[-.229,.564],[-.217,.698],[-.156,.739],[.131,.752],[.213,.701],[.216,.57],[.162,.50]].map(([z,y])=>new THREE.Vector3(0,y,z)));
 const arm=new THREE.TubeGeometry(armCurve,8,.016,5,false);
 for(const [z,sign]of platformRows){
  for(const x of platformSeats){
   parts.put(shell.clone().rotateY(sign>0?0:Math.PI).translate(x,floor,z),resin);
   const foot=new THREE.BoxGeometry(.135,.42,.165),p=foot.attributes.position;
   for(let i=0;i<p.count;i++){
    const top=p.getY(i)>0;
    p.setX(i,p.getX(i)*(top?1.18:.87));
    p.setZ(i,p.getZ(i)*(top?1.66:1.04)+(top?-.013:.062)*sign);
   }
   foot.computeVertexNormals();parts.put(foot.translate(x,floor+.251,z),dark);
   parts.box(.24,.042,.327,x,floor+.023,z+.046*sign,wallBand);
   parts.box(.53,.044,.22,x,floor+.451,z-.051*sign,wallBand);
   for(const side of [-1,1]){
    parts.put(arm.clone().rotateY(sign>0?0:Math.PI).translate(x+.291*side,floor,z),dark);
    parts.box(.037,.035,.045,x+side*.29,floor+.498,z-.16*sign,metal);
   }
   // Five shallow moulding lines on each side of the curved back.
   for(const rib of [-2,-1,0,1,2]){
    const l=x+rib*.089-.004,r=l+.008;
    for(const [low,high,d0,d1]of [[.607,.861,.205,.216],[.861,1.026,.216,.246]]){
     const a=z+d0*sign,b=z+d1*sign,y=floor+low,Y=floor+high;
     const u=sign>0?l:r,v=sign>0?r:l;
     parts.sheet([u,y,a,u,Y,b,v,Y,b, u,y,a,v,Y,b,v,y,a],wallBand);
    }
   }
  }
  collider(-300.75,z,1.35,.66,0,floor,floor+1.15,'keihan-platform-seats');
 }
 arm.dispose();shell.dispose();
}

export function mountPlatformPrints(parts,floor,palette,posterMaterial){
 for(const [i,z]of wallCases){
  const x=wallX(z);
  const backing=new THREE.BoxGeometry(.056,1.45,1.29).rotateY(Math.atan(slope));
  parts.put(backing.translate(x-.124,floor+1.739,z),palette.dark);
  const g=new THREE.PlaneGeometry(1.185,1.35),uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/3);
  g.rotateY(wallYaw).translate(x-.157,floor+1.739,z);
  parts.put(g,posterMaterial,false);
 }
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
