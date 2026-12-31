import * as THREE from 'three';
import {basin,museumFloor} from './kyoto-museum-access.mjs';

// OSM node/13356963938 on the east rim, in line with the Meiji entrance.
// The bronze uses tapered loops around each bent limb in a compact seated
// pose, the chin resting on the right hand across the opposite knee.
export const thinker=[-32.239,-2545.031];
function bronze(p,ground){
 const [x,z]=thinker,y=museumFloor(x,z,ground);
 p.box(x,y+.16,z,.98,.49,1.09,'#a29f94');
 p.box(x,y+.77,z,.91,.83,.98,'#807f78');
 p.box(x,y+1.22,z,.98,.12,1.08,'#9b9b8f');
 p.box(x-.464,y+.84,z,.03,.241,.53,'#64563a');
 const bronze='#364645',brown='#39403c',rim='#445452';
 function mass(u,v,w,a,b,c,k=0,ink=bronze){
  const pt=(i,j)=>{
   const t=i*Math.PI/4,q=j*Math.PI/4;
   const dx=a*Math.cos(t)*Math.sin(q),dy=b*Math.cos(q);
   return [x-u-dx*Math.cos(k)-dy*Math.sin(k),y+1.295+v+dy*Math.cos(k)-dx*Math.sin(k),z+w+c*Math.sin(t)*Math.sin(q)];
  };
  for(let i=0;i<8;i++){
   p.tri(pt(i,0),pt(i,1),pt(i+1,1),rim);
   for(let j=1;j<3;j++)p.quad(pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),ink);
   p.tri(pt(i,4),pt(i+1,3),pt(i,3),brown);
  }
 }
 p.box(x,y+1.357,z,.98,.152,.81,brown);
 mass(-.196,.363,0,.287,.451,.29,-.06,brown);
 mass(-.179,.783,0,.254,.374,.264,.08);
 mass(.031,1.113,-.013,.25,.44,.329,.93);
 mass(.338,1.317,-.034,.171,.202,.159,.59);
 mass(.306,1.444,-.027,.19,.121,.172,.27,brown);
 mass(.494,1.266,-.016,.059,.052,.05,.56);
 for(const s of [-1,1]){
  mass(.071,.733,.146*s,.151,.362,.138,1.28);
  mass(.274,.481,.206*s,.131,.34,.112,.09*s);
  mass(.342,.174,.203*s,.2,.097,.114,-.26,brown);
 }
 mass(.115,1.011,.219,.145,.28,.118,-.19);
 mass(.177,.819,.247,.091,.219,.095,1.12);
 mass(.343,.764,.233,.076,.118,.074,-.42);
 mass(.223,1.085,-.179,.111,.256,.136,-.39);
 p.beam([x-.17,y+2.36,z-.223],[x-.306,y+2.091,z+.094],.095,bronze,7);
 p.beam([x-.306,y+2.091,z+.094],[x-.445,y+2.393,z+.045],.08,rim,7);
 mass(.451,1.131,.02,.074,.114,.083,.08,rim);
}

export function fountain(p,ground,source,water){
 const {x,z,y}=basin,outline=source.water.find(t=>t.id==='way/1456468044');
 const ring=outline.points.slice(0,-1).map(([u,,v])=>[u,v]);
 const pt=(i,f,h)=>[x+(ring[i][0]-x)*f,h,z+(ring[i][1]-z)*f];
 const rim=[[.989,y-.19],[.989,y+.21],[1.084,y+.21],[1.084,y+.04],[1.059,y+.04],[1.059,y-1.36]];
 for(let i=0;i<ring.length;i++){
  const n=(i+1)%ring.length;
  for(let j=1;j<rim.length;j++){
   const a=rim[j-1],b=rim[j];
   p.quad(pt(i,...a),pt(n,...a),pt(n,...b),pt(i,...b),j===2?'#cec6b2':'#968f81','grit',.89,.98);
  }
 }
 for(const [h,r] of [[.18,1.06],[.29,.72],[.53,.332]]){
  p.beam([x,y-.15,z],[x,y+h,z],r,'#778782',12,true);
 }
 bronze(p,ground);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(ring.flatMap(([x,z])=>[x,y,z]),3));
 const indices=THREE.ShapeUtils.triangulateShape(ring.map(([x,z])=>new THREE.Vector2(x,z)),[]);
 g.setIndex(indices.flatMap(([a,b,c])=>[c,b,a]));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,water);
 mesh.name='Kyoto · museum fountain water';mesh.matrixAutoUpdate=false;
 return mesh;
}

// Short ballistic arcs and glints. Move a single batch about the height
// of the water line rather than uploading a particle stream every frame.
export function fountainJets(p){
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a),r=i%2?4.11:5.23;
  const pt=(t,k=0)=>[c*(.61+t*r)-s*k,.182*(1-t)+4.58*t*(1-t),s*(.61+t*r)+c*k];
  for(let j=0;j<9;j++)p.beam(pt(j/9),pt((j+1)/9),.024,j%3?'#acdcec':'#ddeff5',3);
  for(let j=0;j<5;j++){
   const t=.73+j*.055;
   p.tri(pt(t,.075),pt(t+.021,.105),pt(t+.035,.05),'#e5f8ff');
  }
  for(let j=0;j<5;j++){
   const d=r+.61+.17*Math.sin(j*1.32);
   const at=t=>[c*d+Math.cos(t)*.29,.026,s*d+Math.sin(t)*.29];
   p.tri(at(a+j),at(a+j+.55),[c*d,.169,s*d],'#d4ebea');
  }
 }
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7,h=1.8+.42*Math.sin(i*3);
  p.beam([0,.21,0],[.2*Math.cos(a),h,.2*Math.sin(a)],.061,i%2?'#abd7e1':'#d4eff8',4);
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
