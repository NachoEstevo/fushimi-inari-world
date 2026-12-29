import {BufferGeometry,Color,Float32BufferAttribute,LatheGeometry,Uint8BufferAttribute,Vector2} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A gathered cotton crown sits behind the tied headband on the café rig.
// Keep the same Head joint, four-byte colour and apron material. The source
// also dresses the dango seller and must retain its original red scarf.
export function fitTeaApron(mesh,owned){
 const joint=mesh.skeleton.bones.findIndex(bone=>bone.name==='Head');
 const torso=mesh.skeleton.bones.findIndex(bone=>bone.name==='Torso');
 if(joint<0||torso<0)return;
 const profile=[
  [.272,2.478,.54],[.296,2.489,.85],[.297,2.500,1.4],[.297,2.509,.70],
  [.313,2.519,.52],[.327,2.535,.69],[.325,2.580,1],[.303,2.633,1.22],
  [.234,2.682,1.25],[.121,2.709,1.11],[.049,2.712,1],[.001,2.705,.82]
 ];
 const cap=new LatheGeometry(profile.map(p=>new Vector2(...p)),24);
 const {position}=cap.attributes,n=position.count;
 cap.deleteAttribute('uv');
 const color=new Uint8BufferAttribute(new Uint8Array(n*4),4,true);
 const green=new Color('#527858'),thread=new Color('#d1b773');
 for(let i=0;i<n;i++){
  const row=i%profile.length,a=Math.floor(i/profile.length)*Math.PI/12;
  const side=Math.sin(a),front=Math.cos(a),y=position.getY(i);
  const fullness=Math.min(1,Math.max(0,(y-2.51)*5));
  // Follow the tilt of the tied band. The gathered top hangs a little
  // farther over one ear, with the seam tightening toward the crown.
  const pleat=Math.cos(a*8+.55*fullness);
  const cloth=row>=4?pleat*(1-fullness*.76):0;
  const fold=1+cloth*.031+.069*side*fullness;
  const lift=(.034*front+.019*side)*(1-fullness)-.025*side*fullness+.003*cloth;
  position.setXYZ(i,position.getX(i)*fold+.048*fullness,y+lift,position.getZ(i)*1.118*fold-.006);
  const tint=row===2?thread:green;
  const weight=row===2?.81+.15*pleat:profile[row][2]*(1+.19*cloth);
  color.setXYZW(i,tint.r*weight,tint.g*weight,tint.b*weight,1);
 }
 cap.computeVertexNormals();
 cap.setAttribute('color',color);skin(cap,joint);
 const original=mesh.geometry,detail=embroidery(torso),uniform=mergeGeometries([original,cap,detail],false);
 cap.dispose();detail.dispose();
 const tint=uniform.attributes.color,bib=new Color('#31533f');
 for(let i=0;i<original.attributes.color.count;i++){
  const r=tint.getX(i),g=tint.getY(i);
  if(r>.45)continue; // cream piping and brass rivets
  const head=original.attributes.skinIndex.getX(i)===joint;
  if(!head&&r>g*2.1)continue;
  const v=head?green:bib;
  let k=head?r/.318:r/.053;
  const p=uniform.attributes.position,x=p.getX(i),y=p.getY(i);
  if(!head&&y>1.15&&p.getZ(i)>.10){
   // Pressed side folds start at the straps and flatten below the emblem.
   const ridge=Math.cos(50*x+(y-1.58)*4);
   k*=1+ridge*.24-(Math.abs(x)>.18?.19:0);
   if(y<1.72&&y>1.23)p.setZ(i,p.getZ(i)+.008*ridge);
  }
  tint.setXYZ(i,v.r*k,v.g*k,v.b*k);
 }
 mesh.geometry=uniform;
 owned.add(uniform);
}

// Topstitching follows the curve of the bib. The two leaves echo the
// imprint on the paper sleeve holder. Both stay on the torso joint.
function embroidery(joint){
 const points=[],indices=[],tints=[];
 const stitch=new Color('#c9b987'),leaf=new Color('#a9c479'),vein=new Color('#f6ce79');
 function point(x,y,z,c){
  points.push(x,y,z);
  tints.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),255);
  return points.length/3-1;
 }
 for(let i=-5;i<=5;i++){
  const first=points.length/3;
  for(const y of [1.729,1.736])for(const x of [i*.028-.009,i*.028+.009]){
   point(x,y,.243-1.42*x*x,stitch);
  }
  indices.push(first,first+1,first+3,first,first+3,first+2);
 }
 for(const sign of [-1,1]){
  const first=points.length/3;
  for(let i=0;i<=4;i++){
   const t=i/4,w=.025*Math.sin(t*Math.PI);
   for(let j=-1;j<=1;j++){
    const x=.072*t*sign+w*j,y=1.585+.088*t-w*j*sign;
    point(x,y,.25-.94*x*x+(j===0?.004:0),j===0?vein:leaf);
   }
   if(i)for(let j=0;j<2;j++){
    const k=first+(i-1)*3+j;
    indices.push(k,k+1,k+4,k,k+4,k+3);
   }
  }
 }
 const geometry=new BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new Float32BufferAttribute(points,3));
 geometry.setAttribute('color',new Uint8BufferAttribute(tints,4,true));
 geometry.computeVertexNormals();
 skin(geometry,joint);
 return geometry;
}

function skin(geometry,joint){
 const n=geometry.attributes.position.count;
 const joints=new Uint8BufferAttribute(new Uint8Array(n*4),4);
 const weights=new Uint8BufferAttribute(new Uint8Array(n*4),4,true);
 for(let i=0;i<n;i++){joints.setX(i,joint);weights.setX(i,1);}
 geometry.setAttribute('skinIndex',joints);geometry.setAttribute('skinWeight',weights);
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
