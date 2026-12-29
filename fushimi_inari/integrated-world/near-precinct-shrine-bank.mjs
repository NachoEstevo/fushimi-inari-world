import * as THREE from 'three';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {turnedBands} from './peak-worship.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';

const stone=0x938f81,shade=0x777468,slate=0x58594f,bronze=0x474032;
const timber=0xb78251,edge=0x866040;

// The gravel terminates behind the mapped footway, leaving its paving and
// retaining faces to their owner. The stone skirt descends to the rendered
// triangle surface wherever it dips below the path network's grade.
function gravel(group,panels,material,ground,seat){
 const p=[],uv=[],nx=35,nz=6,v=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=80.247+i*.531,z=-44.71+j*.464,y=seat(x,z);
  const bottom=ground(x,z);
  if(!Number.isFinite(y)||!Number.isFinite(bottom))return 0;
  v.push([x,y,z,Math.min(y,bottom)-.122]);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=i+j*(nx+1),b=a+nx+1;
  for(const index of [a,b,b+1,a,b+1,a+1]){
   const [x,y,z]=v[index];
   p.push(x,y,z);uv.push(x*.39,z*.39);
  }
  const edge=(lo,hi)=>{
   const [x,y,z,h]=v[lo],[u,t,w,l]=v[hi];
   panels.face([[x,h,z],[u,l,w],[u,t,w],[x,y,z]],shade);
  };
  if(!i)edge(a,b);
  if(i===nx-1)edge(a+1,b+1);
  if(!j)edge(a,a+1);
  if(j===nz-1)edge(b,b+1);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='North landing · shrine gravel';mesh.receiveShadow=true;
 group.add(mesh);return p.length/9;
}

export function toro({face,box},x,z,y){
 turnedBands(face,x,z,[[y-.103,.234,shade],[y+.083,.234,stone],[y+.154,.118,shade],
  [y+.869,.093,stone],[y+.939,.217,shade],[y+1.037,.212,stone],[y+1.055,.157]],8);
 box(x,y+1.177,z,.231,.315,.231,0x302f29);
 for(const s of [-1,1])for(const t of [-1,1])box(x+s*.131,y+1.183,z+t*.131,.062,.314,.062,stone);
 turnedBands(face,x,z,[[y+1.311,.162,shade],[y+1.346,.291,slate],[y+1.408,.29,stone],
  [y+1.541,.103,slate],[y+1.569,.104,shade],[y+1.65,.042,stone],[y+1.702,0]],8);
}

function board({box,face},x,z,y){
 box(x,y+.767,z,.094,1.764,.082,timber);
 box(x,y+.156,z,.113,.38,.095,bronze);
 box(x,y+1.4,z+.046,.371,.461,.048,edge);
 box(x,y+1.403,z+.074,.348,.438,.015,0xdfb579);
 for(const s of [-1,1]){
  const pt=(t,k)=>[x+t*.238*s,y+1.687-t*.069,z+.033+k*.117];
  face([pt(0,-1),pt(1,-1),pt(1,1),pt(0,1)],edge);
  const low=(t,k)=>[x+t*.238*s,y+1.652-t*.069,z+.033+k*.117];
  face([low(0,-1),low(1,-1),low(1,1),low(0,1)],timber);
  face([pt(0,1),pt(1,1),low(1,1),low(0,1)],timber);
  face([pt(1,-1),pt(1,1),low(1,1),low(1,-1)],bronze);
  box(x+s*.149,y+1.593,z+.082,.019,.018,.009,bronze);
 }
}

// Use the order visible in the uninterrupted 05:33–05:41 pan. The four
// headings are attested by the national register, not a transcription of
// the boards' smaller text. All four share one small opaque map.
function headings(group,boards){
 if(!boards.length||typeof document==='undefined')return 0;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const ctx=canvas.getContext('2d'),p=[],uv=[];
 ctx.fillStyle='#e7c590';ctx.fillRect(0,0,512,128);
 ctx.textAlign='center';ctx.textBaseline='middle';
 const titles=['長者社','荷田社','五社相殿','両宮社'];
 for(const [x,y,z,i] of boards){
  const title=titles[i];
  ctx.fillStyle='#372014';ctx.font='bold 27px serif';
  [...title].forEach((c,j)=>ctx.fillText(c,i*128+62,64+(j-(title.length-1)*.5)*26));
  ctx.fillStyle='#684726';ctx.font='16px serif';
  ctx.fillText('末',i*128+97,26);ctx.fillText('社',i*128+97,42);
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   p.push(x+(u-.5)*.324,y+1.4+(v-.5)*.409,z+.086);
   uv.push((i+.018+.964*u)/4,.018+v*.964);
  }
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map,roughness:.96}));
 mesh.name='North landing · shrine names';mesh.receiveShadow=true;group.add(mesh);
 return boards.length*2;
}

// iqK2tg-TxbY 05:20–05:28, a clipped evergreen hedge behind rough stones
// to the left of the climb. Keep the terminal and gate post clear.
function westHedge(face,ground,near){
 const z=-37.943;
 let stones=0,shrubs=0;
 for(let i=0;i<21;i++){
  const x=68.136+i*.507;
  if(near(x,z,.617))continue;
  const lo=Math.min(ground(x-.281,z+.26),ground(x+.281,z+.26))-.118;
  const hi=ground(x,z-.25)+.266+.084*Math.sin(3.498*i);
  if(!Number.isFinite(lo+hi))continue;
  const pts=[];
  for(const [u,h] of [[-.273,.177],[-.146,.017],[.157,0],[.268,.156],[.215,.819],[.139,.966],[-.143,1],[-.239,.723]]){
   pts.push([x+u,lo+(hi-lo)*h,z+.259+.066*Math.sin(h*5.37+i)]);
  }
  const center=[x-.013,(lo+hi)/2,z+.391+.077*Math.cos(i)];
  const color=[0x88806e,0x76715f,0x938b79,0x655e50][i%4];
  for(let j=0;j<8;j++){
   const a=pts[j],b=pts[(j+1)%8];
   face([a,b,center],color,j<=2?.61:.95);
   if(j>2)face([a,b,[b[0],b[1]-.077,z-.313],[a[0],a[1]-.077,z-.313]],j===5?0x70704e:shade);
  }
  stones++;
 }
 for(let i=0;i<9;i++){
  const x=68.58+i*1.131,v=z-.731+.073*Math.sin(i*1.42),y=ground(x,v);
  if(!Number.isFinite(y)||near(x,v,1.036))continue;
  const radius=.895+.139*Math.cos(i*2.23),h=.932+.136*Math.sin(i*2.51);
  const ring=(n,r,b)=>{
   const a=Math.PI*n/4,reach=radius*r*(1+.063*Math.cos(a*3+.7*i));
   return [x+Math.sin(a)*reach,y+h*b+.033*Math.cos(i+a*5),v+Math.cos(a)*reach*.817];
  };
  const tint=[0x677b31,0x798c36,0x506733][i%3];
  for(let n=0;n<8;n++){
   const a=ring(n,1,.265),b=ring(n+1,1,.265),c=ring(n,.698,.726),d=ring(n+1,.698,.726);
   face([ring(n,.9,-.38),ring(n+1,.9,-.38),b,a],tint,.56);
   face([a,b,d,c],tint,.84+.14*Math.sin(i*4.1+n));
   face([c,d,[x,y+h*.923,v]],tint,1.098);
  }
  shrubs++;
 }
 return {stones,shrubs};
}

// The line of broad crowns begins behind the white wall, with low shrubs
// pushing out between the west service lane and the stone stair.
const plants=[
 [68.86,-39.28,4.61],[72.364,-39.013,4.97],
 [78.82,-46.204,8.19],[82.108,-47.137,9.88],[84.61,-46.043,6.67],[86.91,-47.972,8.11],
 [92.238,-47.915,10.31],[95.396,-48.608,7.51],[97.11,-47.104,6.105],
 [78.191,-41.11,5.41],[76.105,-39.081,1.1],[75.213,-39.921,1.77],[76.404,-40.527,1.67],[74.226,-40.118,1.19],[79.01,-43.337,1.81],[80.218,-43.753,1.28],
 [77.592,-39.228,1.49],[78.93,-40.214,1.1],[79.64,-41.04,1.26],
 [80.676,-40.213,1.17],[79.71,-38.019,.882],[80.907,-38.75,1.34],
 [82.057,-38.095,.977],[83.15,-38.459,1.104],[84.19,-38.214,.914],
 [82.768,-37.349,.697],[81.091,-37.196,.63],[79.412,-37.277,.64],
 [98.476,-43.89,1.347],[98.15,-45.231,1.697]
];

export function rowBank(group,materials,surfaces,colliders){
 const ground=surfaces.renderedFloor;
 if(!ground||!surfaces.segments||!materials.gravelMat)return null;
 const panels=precinctPanels();
 const paths=surfaces.segments.filter(({a,b})=>Math.min(a[0],b[0])<109&&Math.max(a[0],b[0])>68&&Math.min(a[2],b[2])< -26&&Math.max(a[2],b[2])> -58)
  .map(({a,b,width})=>[[a[0],a[2]],[b[0],b[2]],(width??2)/2]);
 const near=(x,z,r)=>paths.some(([a,b,w])=>segmentDistance(x,z,a,b)<w+r);
 const seat=(x,z)=>Math.max(ground(x,z),surfaces.height(x,z))+.027;
 const paving=gravel(group,panels,materials.gravelMat,ground,seat);
 if(!paving)return null;
 const grove=hillsideLeaves(group,panels.face,ground,near,plants,'North landing · evergreen crowns');
 const boards=[];
 let lanterns=0;
 const fittings=[[84.388,-42.54],[88.259,-42.38],[94.191,-42.36],[98.16,-42.36]];
 for(const [i,[x,z]] of fittings.entries()){
  const y=seat(x,z),u=x-.234,v=z+.257,h=seat(u,v);
  if(near(x,z,.614)||!Number.isFinite(y)||!Number.isFinite(h))continue;
  if(i<3){
   toro(panels,x+.136,z,y);lanterns++;
   colliders.push({type:'box',args:[x+.136,z,.231,.231,0,y-.107,y+1.702,'north_landing_lantern_'+i]});
  }
  board(panels,u,v,h);boards.push([u,h,v,i]);
  colliders.push({type:'box',args:[u,v,.083,.076,0,h-.114,h+1.677,'north_landing_notice_'+i]});
 }
 const hedge=westHedge(panels.face,ground,near);
 const details=panels.finish(group,materials,'North landing · stone lanterns and trunks');
 const names=headings(group,boards);
 return {paving,hedge,lanterns,signs:boards.length,plants:grove.plants,foliage:grove.triangles,details,names};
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
