import * as THREE from 'three';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {frame,lamp,oak,ink,white} from './kyoto-kiyomizu-timber.mjs';
import {shopRoof} from './kyoto-seiryuen-shops.mjs';

export const pondLevel=77.937;
const pond=[[793.33,-3341.24],[793.42,-3343.04],[794.74,-3344.83],[795.36,-3346.94],[795.55,-3350.74],
 [796.72,-3352.07],[798.63,-3351.22],[800.69,-3352.79],[802.46,-3353.39],[804.42,-3351.83],
 [805.22,-3350.838],[805.12,-3347.38],[806.67,-3345.71],[806.79,-3343.05],[806.24,-3341.87],
 [804.07,-3341.22],[803.03,-3340.08],[801.82,-3338.68],[799.62,-3338.93],[798.13,-3339.55],
 [796.69,-3341.28],[794.44,-3340.91]];
export const trees=[
 [793.29,-3346.06,2.95,4.62],[793.75,-3354.16,4.31,5.28],[798.97,-3356.56,4.32,6.84],
 [803.82,-3356.97,3.85,6.22],[810.21,-3353.17,4.33,7.87],[813.69,-3349.08,4.57,6.75],
 [809.16,-3346.38,2.85,5.52],[807.42,-3338.81,3.69,6.13],[802.39,-3334.89,2.86,4.11],
 [807.46,-3330.65,4.26,5.76],[815.57,-3359.19,5.16,8.32],[786.49,-3359.83,4.1,5.36],
 [813.32,-3345.14,3.86,6.241],[810.97,-3341.26,3.24,5.1],[807.01,-3351.36,3.07,3.79],
 [814.27,-3325.31,2.62,3.98],[790.24,-3334.11,1.85,3.91],[798.03,-3326.4,4.13,6.53]
];
function canopy(x,z,r,h,i){
 const clusters=[[x,h,z,r*.84,r*.567]];
 for(let j=0;j<6;j++){
  const a=2.39996*j+i,d=r*(.63-.043*j);
  clusters.push([x+d*Math.cos(a),h-r*(.731-.131*j),z+d*Math.sin(a),r*.611,r*.363]);
 }
 return clusters;
}
export function pondTrees(ground){
 const gardens=trees.map(([x,z,r,h],i)=>({
  x,z,s:7401+171*i,kind:'verge',clusters:canopy(x,z,r,Math.max(ground(x,z),77.6)+h,i)
 }));
 for(let i=1;i<pond.length-2;i++){
  const [x,z]=pond[i],u=800+(x-800)*1.19,v=-3346+(z+3346)*1.214;
  if(x<794||x<801&&z> -3343)continue;
  gardens.push({x:u,z:v,s:842+i,kind:'verge',clusters:[
   [u,78.46,v,1.65,.88],[u+.571,78.11,v-.248,.99,.51],[u-.39,78.22,v+.304,1.15,.65]
  ]});
 }
 gardens.push({x:803,z:-3346,s:81373,kind:'verge',clusters:[
  [803.93,80.203,-3346.72,2.39,.938],[802.36,80.41,-3347.27,1.621,.833],
  [804.83,80.82,-3346.65,2.18,.798],[806.086,81.83,-3346.39,2.351,.89],
  [806.672,81.909,-3345.619,1.349,.717],[802.98,80.41,-3346.52,1.412,.629]
 ]});
 for(let i=0;i<8;i++){
  const z=-3342.14-i*1.65;
  gardens.push({x:811,z,s:1265+i,kind:'verge',clusters:[
   [810.78,79.53,z,2.17,1.351],[811.13,80.451,z-.319,1.871,1.191]
  ]});
 }
 const grove=buildNorthGardens({gardens,ground});
 const mesh=grove.group.children[0];
 mesh.name='Kyoto · Seiryūen maple, pine and clipped azalea';
 const {position,color}=mesh.geometry.attributes;
 for(let j=0;j<position.count;j++){
  const x=position.getX(j),y=position.getY(j),z=position.getZ(j);
  if(y>80.92&&Math.cos(x*.33+z*.212)>.72){
   const k=color.getY(j);
   color.setXYZ(j,1.273*k,k*.274,.083*k);
  }
 }
 return grove;
}
function rock(p,x,h,z,r,s,i){
 const pt=(j,y,k=1)=>{
  const a=j*Math.PI/3+i;
  return [x+r*k*Math.cos(a),y,z+.713*r*k*Math.sin(a)];
 };
 const c=['#675f4e','#817e65','#676955','#747a5a'][i%4];
 for(let j=0;j<6;j++){
  p.quad(pt(j,h-.72),pt(j+1,h-.72),pt(j+1,h+s,.59),pt(j,h+s,.59),c,'stone',.49,.937);
  p.tri(pt(j,h+s,.59),pt(j+1,h+s,.59),[x,h+s+.053,z],i%3?c:'#7b8a46');
 }
}
function cove(p,ground,full){
 for(const [i,[x,z]] of pond.entries()){
  const [u,v]=pond[(i+1)%pond.length];
  const low=(x,z)=>[x,Math.min(77.11,ground(x,z)-.22),z];
  const bank=(x,z)=>[800+(x-800)*1.267,78.21,-3346+(z+3346)*1.319];
  const a=bank(x,z),b=bank(u,v);
  p.quad(low(x,z),low(u,v),[u,78.01,v],[x,78.01,z],'#665e44','stone',.64,.77);
  p.quad([x,78.01,z],[u,78.01,v],b,a,'#738340','stone',.65,.91);
  p.quad(low(a[0],a[2]),low(b[0],b[2]),b,a,'#645a4b','stone',.56,.77);
  rock(p,x,77.93,z,.731+.28*Math.sin(i*2.51),.19+(i%4)*.107,i);
  if(full)rock(p,(x+u)/2,77.84,(z+v)/2,.684,.162+(i%3)*.089,i+1);
 }
 for(let i=0;i<6;i++)rock(p,795.48+i*.716,77.962,-3343+.211*Math.sin(i*1.78),.576,.118,i);
 for(const [x,z,r] of [[802.96,-3349.42,.94],[802.37,-3348.74,.541],[803.79,-3349.66,.419]]){
  rock(p,x,77.88,z,r,r*.826,3);
 }
}

function eastBank(p,full){
 // A stone wall and a clipped pine enclose the water garden below
 // the upper tea room, screening the service entrance behind it.
 for(let j=0;j<7;j++){
  const z=-3359.2+j*3.33;
  p.quad([810.86,76.82,z],[810.86,76.82,z+3.35],[811.66,80.72,z+3.35],[811.66,80.72,z],'#817c65','stone',.53,1);
  p.box(811.79,81.24,z+1.66,.438,1.12,3.35,'#ad956c');
  p.box(811.79,81.89,z+1.66,.792,.256,3.4,'#4e5554');
  p.box(811.52,81.2,z,.18,1.15,.174,oak);
 }
 const line=[[807.53,77.81,-3346.6],[807.31,79.07,-3346.78],[805.89,79.91,-3346.3],[804.62,79.33,-3346.82],[802.43,80.3,-3347]];
 for(let i=1;i<line.length;i++)p.beam(line[i-1],line[i],.279-.038*i,'#594837',6);
 p.beam(line[2],[806.37,81.992,-3346.41],.121,ink,5);
 p.beam(line[3],[805.1,80.78,-3346.62],.129,oak,5);
 if(!full)return;
 for(const x of [802.84,804.09]){
  p.beam([x,77.843,-3347.01],[x,79.97,-3347.01],.064,'#918168');
 }
 for(let i=0;i<6;i++)rock(p,806.71+.365*Math.cos(i),77.89,-3343.09-i*1.51,1.15+i%2*.493,.443+.194*(5*i%4),i+3);
 for(let i=0;i<26;i++){
  const u=799.926+2.73*Math.sin(i*2.36),z=-3347.61+1.97*Math.cos(i*.791),w=.12+.13*Math.sin(i*2.45);
  p.tri([u-w,77.942,z],[u+.17,77.943,z+.061],[u+w+.345,77.944,z+.027],i%2?'#90a998':'#bbccc4');
 }
}

function pavilion(p,w,d,full){
 p.box(0,-1.42,0,w,2.87,d,'#7b7361');
 p.box(0,1.42,-.37,w,2.75,d-.74,'#ceb991');
 p.box(0,.192,d/2-.22,w+.384,.292,1.63,oak);
 for(let i=-1;i<=1;i++){
  p.panel(i*w*.333,1.45,d/2-.725,w/3-.108,2.233,'lattice',white);
  p.box(i*w*.333+w/6,1.48,d/2-.675,.169,2.91,.16,oak);
 }
 for(const s of [-1,1]){
  p.box(s*w*.466,1.44,d/2+.055,.163,2.93,.201,ink);
  p.panel(s*(w*.5+.019),1.56,-.29,d*.56,1.518,'lattice',white,s*Math.PI/2);
  if(full)lamp(p,s*w*.416,2.21,d/2+.11,.193);
 }
 p.box(0,2.57,d/2+.04,w+.39,.279,.23,oak);
 shopRoof(p,w+1.56,d+2.27,3.217);
}

export function pondGarden(p,ground,full,material){
 cove(p,ground,full);eastBank(p,full);
 for(const [i,[x,z,r,height]] of trees.entries()){
  const root=ground(x,z),h=Math.max(root,77.6)+height;
  p.beam([x,root-.536,z],[x-.256,h-.34,z],r*.069,'#594433',6);
  if(!full)continue;
  for(const [u,y,v] of canopy(x,z,r,h,i).slice(1))p.beam([x-.115,root+.391*height,z],[u,y,v],r*.032,'#6d4d35');
 }
 // Seiryō at the water's edge, Chōshō-an halfway up and Sangen above.
 pavilion(frame(p,796.81,78.32,-3333.24,-2.901),6.36,6.51,full);
 pavilion(frame(p,815.1,79.17,-3334.62,-1.844),8.81,8.05,full);
 pavilion(frame(p,818.46,79.59,-3324.87,-1.439),6.42,5.19,full);
 const ring=pond.map(([x,z])=>new THREE.Vector2(x,z)),geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pond.flatMap(([x,z])=>[x,pondLevel,z]),3));
 geo.setIndex(THREE.ShapeUtils.triangulateShape(ring,[]).flatMap(([a,b,c])=>[c,b,a]));
 geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,material);mesh.matrixAutoUpdate=false;
 mesh.name='Kyoto · Seiryūen pond';return mesh;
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
