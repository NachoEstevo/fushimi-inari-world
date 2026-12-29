import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {omatsuGuardian} from './omatsu-guardian.mjs';

// The photographed interior has a stepped altar, paired foxes in bibs,
// lacquered offertory stands and a red curtain against pale folded cloth.
// https://jinjafan.jp/2601658/spots/400/
// https://ameblo.jp/girou88/entry-12883249686.html
export function dressKumatakaAltar(parts,palette){
 const {wood,dark,metal,stone,red,paper}=palette;
 // Reuse the seated guardians inside the existing altar in local metres.
 const temp=new THREE.Group(),figures=staticParts(temp);
 for(const side of [-1,1])omatsuGuardian(figures,side,wood,red,dark);
 figures.flush();
 for(const mesh of temp.children){
  const g=mesh.geometry;
  g.translate(0,-.786,-.028).scale(1.35,.87,.87).rotateY(Math.PI/2).translate(-6.57,1.52,0);
  parts.put(g,mesh.material);
 }
 for(const side of [-1,1]){
  parts.box(.73,.11,.52,-6.60,1.355,1.08*side,stone);
  parts.box(.56,.12,.48,-6.58,1.464,1.08*side,wood);
  // Lateral altar screens and the deeper shrine frame.
  parts.box(.38,.91,.63,-7.24,1.175,1.68*side,wood);
  parts.box(.53,.078,.79,-7.21,1.674,1.68*side,dark);
  for(const z of [1.36,2])parts.box(.063,.64,.062,-7.07,2.03,z*side,wood);
  parts.box(.59,.078,.87,-7.16,2.375,1.68*side,wood);
  parts.box(.18,.07,.17,-7.03,2.424,1.68*side,metal);
 }
 // Both rear cloth layers sit inside the inherited enclosure.
 for(let i=0;i<30;i++){
  const point=(j,layer,hem)=>{
   const z=(j-15)*.156,a=Math.abs(z);
   const wave=.044*Math.cos(j*1.94)+.024*Math.sin(j*1.33);
   const bottom=layer?2.63+.17*Math.cos(z*2.56)+wave:1.53+.13*Math.sin(a);
   return [-7.53+wave+layer*.124+(hem?.063:0),hem?bottom:3.206,z];
  };
  for(const [layer,cloth]of [[0,paper],[1,red]]){
   const a=point(i,layer,0),b=point(i+1,layer,0),c=point(i,layer,1),d=point(i+1,layer,1);
   parts.sheet([...a,...b,...c,...c,...b,...d],cloth);
  }
 }
 // Turned brass dishes and wax on the central stand. The flanking lanterns
 // continue to own the animated flames and their existing instance buffers.
 for(const z of [-.82,-.38,0,.38,.82]){
  const h=1.393+.17*(1-Math.abs(z));
  const x=-5.45;
  parts.beam([x,1.016,z],[x,h,z],.029,dark,.013,5);
  parts.beam([x,h-.022,z],[x,h+.026,z],.042,metal,.123,7);
  parts.beam([x,h+.026,z],[x,h+.138,z],.025,paper,.021,5);
 }
 parts.box(.6,.132,2.0,-5.5,.996,0,wood);
 parts.box(.5,.184,1.87,-5.5,.816,0,dark);
}

export function frameKumatakaPlaque(parts,{metal,wood,paper,red}){
 // The existing inscription stays on its own interaction-era object.
 for(const sign of [-1,1]){
  parts.box(.086,1.25,.038,-2.724,3.77,sign*.35,metal);
  parts.box(.074,.043,.77,-2.73,3.77+.612*sign,0,metal);
  for(const y of [3.247,4.288]){
   const ear=new THREE.OctahedronGeometry(.074).scale(.55,1.4,1.03);
   parts.put(ear.translate(-2.724,y,.362*sign),metal);
  }
  // Front drape. It rises to the central bell and returns to the side beams.
  for(let j=0;j<9;j++){
   const point=(n,h)=>{
    const t=n/9;
    return [-3.27+.021*Math.sin(n*1.73),3.025-.206*Math.sin(Math.PI*t)-h*(.08+.178*Math.sin(Math.PI*t)),sign*(.12+t*2.33)];
   };
   const a=point(j,0),b=point(j+1,0),c=point(j,1),d=point(j+1,1);
   parts.sheet([...a,...b,...c,...c,...b,...d],paper);
   parts.sheet([...c,...d,...point(j,1.11),...point(j,1.11),...d,...point(j+1,1.11)],red);
  }
 }
 parts.box(.7,.105,4.95,-3.50,3.104,0,wood);
}

// Recess the backplate but retain both rows of wax and flame meshes. The
// viewer instances these exact objects after registering the pavilion.
export function dressKumatakaCabinet(house){
 const frame=house.children.find(o=>o.geometry?.parameters?.width===1.30);
 const back=house.children.find(o=>o.geometry?.type==='PlaneGeometry');
 const flames=house.children.filter(o=>o.geometry?.type==='ConeGeometry');
 if(!frame||!back||flames.length!==14||frame.geometry.parameters.depth!==.65)return;
 const iron=frame.material,temp=new THREE.Group(),p=staticParts(temp);
 p.box(1.30,.88,.578,0,0,-.036,iron);
 for(const side of [-1,1]){
  p.box(.072,.86,.125,.61*side,0,.308,iron);
  p.box(1.31,.076,.137,0,.38*side,.311,iron);
  p.box(1.40,.038,.727,0,.417*side,0,iron);
 }
 for(const y of [-.37,-.063])p.box(1.16,.018,.156,0,y,.325,iron);
 for(const flame of flames){
  const {x,y,z}=flame.position;
  const cup=new THREE.CylinderGeometry(.050,.022,y<1.1?.04:.016,6,1,true);
  p.put(cup.translate(x,y-1.16-(y<1.1?.22:.208),z),iron);
 }
 p.flush();
 frame.geometry.dispose();frame.geometry=temp.children[0].geometry;
 iron.color.set('#49413c');iron.metalness=.49;iron.roughness=.51;
 // Baked reflection in the rear plate. No lights, textures or frame updates.
 const rear=new THREE.PlaneGeometry(1.144,.706,16,10),points=rear.attributes.position,tints=[];
 for(let i=0;i<points.count;i++){
  let intensity=0;
  for(const flame of flames){
   const x=points.getX(i)-flame.position.x;
   const y=points.getY(i)+back.position.y-flame.position.y;
   intensity+=Math.exp(-x*x*210-y*y*98);
  }
  tints.push(.018+.34*intensity,.009+.087*intensity,.004+.012*intensity);
 }
 rear.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
 back.position.z=.258;back.geometry.dispose();back.geometry=rear;
 back.material.color.set(0xffffff);back.material.vertexColors=true;
}

// Fold shadows and the dark eaves are baked only into the local fabric.
export function tintKumatakaCloth(details,{red,paper,straw}){
 for(const mesh of details.children){
  if(![red,paper,straw].includes(mesh.material))continue;
  const g=mesh.geometry,p=g.attributes.position,tints=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const shade=x< -7?.67+1.9*(x+7.48)-.09*Math.abs(z):1;
   const weave=mesh.material===straw?.78+.22*Math.sin(57*z):1;
   const dim=shade*weave*(1-.28*THREE.MathUtils.smoothstep(y,2.78,3.31));
   tints.push(dim,dim*.946,dim*.885);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
  mesh.material.vertexColors=true;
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
