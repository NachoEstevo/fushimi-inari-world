import * as THREE from 'three';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {oak,cedar,bronze,shadow,slate,granite,rail,roof,column} from './kyoto-honganji-timber.mjs';
import {gable} from './kyoto-sanjusangendo-reception.mjs';
import {compoundWall} from './kyoto-nishi-gates.mjs';

const lacquer='#262322',gilt='#d4b050',green='#417569',milk='#e3d6bd';
// The four-pillar Karamon faces Kitakōji. Its closed doors and the
// cypress bark canopy are accessible from the street side only.
export function karamon(p,{plots},ground,full){
 const {x,z,d,w}=plots.get(372432518),y=ground(x,z)+.112;
 compoundWall(p,-2012.41,-2579.11,x-d*.419,-2582.86,y,2.31,full);
 compoundWall(p,x+d*.419,-2582.9,-1959.68,-2584.81,y,2.31,full);
 compoundWall(p,-1959.68,-2584.81,-1820.67,-2593.91,y,2.31,false);
 for(const s of [-1,1]){
  const u=x+d*.417*s;
  compoundWall(p,u,z,u,-2582.74,y,2.31,full);
  p.box(u,y+1.147,z+1.4,.51,2.74,2.79,'#beaa8a');
 }
 p.box(x,y+.097,z,d-.2,.531,w-.86,granite);
 p.box(x,y+1.846,z,d-.944,3.043,1.08,lacquer);
 p.box(x,y+.501,z+.35,d-.568,.18,2.141,shadow);
 p.panel(x,y+2.14,z+.586,4.079,3.333,'door');
 for(const s of [-1,1]){
  const u=x+2.241*s;
  p.panel(x+3.414*s,y+2.151,z+.561,1.768,3.154,'lattice','#ede1d6');
  p.box(u,y+2.35,z+.378,.479,4.42,.578,lacquer);
  for(const k of [-1,1]){
   const a=z+2.275*k;
   p.box(u,y+2.44,a,.458,4.317,.456,lacquer);
   p.box(u,y+.41,a,.824,.318,.826,granite);
   for(const h of [.694,1.21,3.382,3.814])p.box(u,y+h,a,.484,.152,.482,gilt);
   if(!full)continue;
   p.box(u,y+4.132,a,1.412,.38,.721,green);
   p.box(u,y+4.399,a,1.864,.161,.863,lacquer);
   p.panel(u,y+4.168,a+k*.371,1.372,.291,'frieze','#fff',k>0?0:Math.PI);
   for(const r of [-1,1])p.beam([u,y+3.386,a],[u+r*.79,y+4.023,a],.089,gilt);
  }
  p.box(u,y+4.115,z,.521,.409,5.044,green);
  p.box(u,y+3.889,z,.441,.095,5.3,gilt);
 }
 p.box(x,y+3.964,z,7.114,.912,1.391,lacquer);
 p.panel(x,y+3.995,z+.717,4.147,.712,'frieze');
 p.box(x,y+4.261,z+2.258,d-.849,.392,.76,lacquer);
 p.panel(x,y+4.256,z+2.658,4.12,.298,'frieze');
 const n=full?32:12;
 const wave=(t,u,h)=>[x+t*d*.5,y+4.778+1.808*Math.exp(-9.42*t*t)+.604*t**8+1.09*u+h,z+(1-u)*w*.5-.45*t*t];
 for(let i=0;i<n;i++){
  const a=2*i/n-1,b=2*(i+1)/n-1;
  for(const [v,q,c] of [[-.516,.253,lacquer],[-.264,.071,gilt],[-.193,.193,'#493932'],[0,.067,'#384344']]){
   p.quad(wave(a,0,v),wave(b,0,v),wave(b,0,v+q),wave(a,0,v+q),c,'grain');
  }
  p.quad(wave(a,0,0),wave(b,0,0),wave(b,1,0),wave(a,1,0),'#61483b','grain');
  p.quad(wave(a,0,-.494),wave(b,0,-.494),wave(b,1,-.494),wave(a,1,-.494),shadow,'soffit');
  p.quad([x+a*d/2,y+4.294,z+2.491],[x+b*d/2,y+4.294,z+2.491],wave(b,.412,-.43),wave(a,.412,-.43),green);
  if(full){
   p.beam(wave(a,0,-.496),wave(a,.431,-.496),.063,gilt);
   p.beam(wave(a,.02,-.491),wave(b,.02,-.491),.095,'#c15f33');
  }
 }
 for(const s of [-1,1])p.quad([x,y+7.69,z],[x+s*d/2,y+5.21,z],[x+s*d/2,y+4.591,z-w/2],[x,y+6.151,z-w/2],'#61483b','grain');
 p.box(x,y+5.126,z+2.569,2.43,.749,.281,green);
 p.panel(x,y+5.121,z+2.719,2.315,.666,'frieze');
 if(full){
  p.box(x-4.2,y+.814,z+3.564,.152,1.613,.161,bronze);
  p.box(x-4.2,y+1.46,z+3.564,1.481,.523,.152,oak);
  p.panel(x-4.2,y+1.46,z+3.648,1.404,.46,'square');
 }
}

// The precinct guide places Hiunkaku and the Shoin beyond the public
// court. Keep their perimeter closed, with views of the high roofs.
// https://www.hongwanji.kyoto/en/precinct/
const surface=30.087;
function flyingCloud(p,{x,z,d},full){
 const b=x+4.73,a=z-.891,y=surface+.527;
 if(!full){
  for(const [u,h,w,l,r] of [[b,3.978,16.62,25.72,2.178],[b-3.24,9.92,12.096,13.194,2.421],
   [b-3.98,14.33,8.78,10.132,2.329]]){
   p.box(u,y+h-2.339,a,l-3.01,4.677,w-2.97,h>12?oak:milk);
   roof(p,u,y+h,a,w,l,r,false);
  }
  return;
 }
 p.box(x,y+1.614,z+6.62,d-1.77,4.927,6.096,milk);
 gable(p,x,y+4.19,z+6.62,d,7.94,2.043);
 p.box(b,y+.12,a,23.462,.457,16.263,oak);
 p.box(b,y+2.104,a+.714,19.167,3.92,11.77,milk);
 gable(p,b,y+4.113,a,25.41,16.759,2.14);
 for(let j=-3;j<=3;j++){
  p.panel(b+j*2.612,y+2.126,a-5.187,2.51,3.232,'window','#fff',Math.PI);
  column(p,b+j*3.321,y-.776,a-6.849,4.94,.179);
 }
 rail(p,b,y+.292,a-7.45,21.46,true);
 p.box(b-3.24,y+7.422,a-.575,9.411,4.76,8.824,milk);
 roof(p,b-3.24,y+9.92,a-.574,12.096,13.194,2.421,true);
 p.box(b-3.98,y+12.42,a,6.99,3.489,5.51,oak);
 roof(p,b-3.98,y+14.33,a,8.78,10.132,2.329,true);
 for(const s of [-1,1]){
  p.box(b-3.24,y+6.44,a+s*4.974,11.313,.341,1.952,shadow);
  p.panel(b-3.98,y+12.92,a+s*2.784,6.542,2.165,'lattice','#d8c4a6',s>0?0:Math.PI);
  for(let j=-1;j<=1;j++){
   const u=b-3.24+j*2.819;
   p.panel(u,y+8.06,a-.575+s*4.438,2.619,2.822,'window','#ccbc9e',s>0?0:Math.PI);
   if(full)p.box(u+1.39,y+8.191,a-.575+s*4.573,.212,3.851,.231,oak);
  }
  if(full)rail(p,b-3.24,y+6.567,a+s*5.633,10.672,true);
 }
}

function bellTower(p,{x,z,w,d},full){
 const y=30.56;
 p.box(x,y+.35,z,d-.46,2.45,w-.423,granite);
 p.box(x,y+1.691,z,d-.791,.44,w-.824,oak);
 for(const s of [-1,1])for(const k of [-1,1]){
  column(p,x+s*2.721,y+1.894,z+k*2.72,4.126,.291,full);
 }
 roof(p,x,y+6.44,z,w+.73,d+.88,2.586,full);
 p.beam([x,y+2.725,z],[x,y+5.551,z],.922,'#3d564b',10,true);
 p.beam([x,y+2.695,z],[x,y+2.921,z],1.069,'#556d5c',10,true);
 p.beam([x-2.22,y+3.162,z+.736],[x+2.222,y+3.162,z+.736],.232,oak,8,true);
}

export function pondGrove(){
 const tall=[[-1876.08,-2636.54,5.31],[-1873.11,-2628.54,4.14],[-1876.26,-2619.34,4.66],
  [-1876.33,-2607.14,3.63],[-1846.71,-2636.86,4.473],[-1834.78,-2616.62,4.24]];
 const low=[[-1867.19,-2636.34,1.64],[-1871.11,-2633.716,1.58],[-1873.09,-2622.82,1.076],
  [-1859.65,-2635.72,1.037],[-1856.281,-2629.62,1.21],[-1848.41,-2633.68,2.072],[-1843.9,-2618.33,1.349]];
 const gardens=[tall,low].flatMap((list,k)=>list.map(([x,z,r],i)=>({x,z,r,kind:k?'shrub':'tree',s:5727+12783*i})));
 const grove=buildNorthGardens({gardens,ground:()=>surface+terrainSkinDepth-.051});
 const mesh=grove.group.children[0];
 mesh.name='Kyoto · Hiunkaku maples';mesh.receiveShadow=false;
 const {color,position}=mesh.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),h=position.getY(i)-surface,z=position.getZ(i);
  if(h>1.014&&color.getY(i)>color.getX(i)&&(x< -1872&&z< -2631.2||x> -1852&&z< -2630)){
   const k=color.getY(i);
   color.setXYZ(i,k*1.276,k*(.162+.058*Math.cos(x+z*.6)),.062*k);
  }
 }
 return grove;
}

function pondEdge(p,x,z,i){
 const r=.51+.166*Math.sin(i),h=.21+.171*Math.sin(i*.782),a=1.16*i;
 const v=(j,t)=>[x+r*(1-.41*t)*Math.cos(a+j*Math.PI/3),surface-.083+t*(h+.18),z+r*(1-.39*t)*Math.sin(a+j*Math.PI/3)];
 for(let j=0;j<6;j++){
  p.quad(v(j,0),v(j+1,0),v(j+1,1),v(j,1),j%2?'#868374':'#928a7a','stone',.53,.98);
  p.tri(v(j,1),v(j+1,1),[x,surface+h+.173,z],i%3?'#968b74':'#747f4b');
 }
}

export function southernGrounds(p,plan,waterMaterial,full){
 const {plots,pond}=plan;
 flyingCloud(p,plots.get(1244556444),full);bellTower(p,plots.get(99182270),full);
 const hall=plots.get(372433070),y=30.63;
 p.box(hall.x,y+2.752,hall.z,hall.d-3.1,6.411,hall.w-3.6,milk);
 roof(p,hall.x,y+6.091,hall.z,hall.w,hall.d,5.443,false);
 for(let i=-4;i<=4;i++)p.panel(hall.x+hall.d/2-1.516,y+3.122,hall.z+i*3.212,3.166,4.103,'lattice','#eee3ce',Math.PI/2);
 compoundWall(p,-1906.42,-2640.59,-1868.34,-2640.59,30.69,2.37,full);
 compoundWall(p,-1847.6,-2640.59,-1823.07,-2640.59,30.69,2.37,full);
 // Closed timber paling above a low sill gives a glimpse of the pond.
 p.box(-1857.97,30.476,-2640.59,20.76,1.576,.79,granite);
 for(const h of [31.263,32.788])p.box(-1857.97,h,-2640.59,21.087,.17,.141,shadow);
 if(!full){
  p.box(-1857.971,31.971,-2640.59,20.723,1.49,.088,shadow);
  return;
 }
 for(let i=0;i<53;i++)p.box(-1868.341+i*.399,31.971,-2640.59,.088,1.49,.088,cedar);
 const lx=-1865.791,lz=-2635.898;
 p.box(lx,surface+.24,lz,.866,.576,.816,granite);
 p.beam([lx,surface+.416,lz],[lx,surface+1.428,lz],.187,'#88836f',6);
 p.box(lx,surface+1.366,lz,.658,.141,.67,granite);
 p.box(lx,surface+1.716,lz,.548,.631,.548,bronze);
 p.panel(lx,surface+1.699,lz-.285,.371,.394,'lantern','#f7d68d',Math.PI);
 p.panel(lx+.285,surface+1.699,lz,.371,.394,'lantern','#f7d68d',Math.PI/2);
 p.box(lx,surface+2.043,lz,1.114,.199,1.112,'#757b54');
 p.box(lx,surface+2.236,lz,.733,.187,.723,'#8d9165');
 p.beam([lx,surface+2.292,lz],[lx,surface+2.53,lz],.173,'#888679',6,true);
 const ring=pond.map(([x,z])=>new THREE.Vector2(x,z));
 const geo=new THREE.BufferGeometry();
 const indices=THREE.ShapeUtils.triangulateShape(ring,[]).flatMap(([a,b,c])=>[c,b,a]);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pond.flatMap(([x,z])=>[x,surface,z]),3));
 geo.setIndex(indices);geo.computeVertexNormals();
 for(let i=0;i<pond.length;i++){
  const [x,z]=pond[i], [u,v]=pond[(i+1)%pond.length];
  p.quad([x,surface-.736,z],[u,surface-.736,v],[u,surface+.116,v],[x,surface+.116,z],'#928674','stone');
  p.beam([x,surface+.092,z],[u,surface+.092,v],.193,i%3?'#888571':'#8b895f');
  if(i%2===1)pondEdge(p,x,z,i);
 }
 p.box(-1855,surface-.418,-2618.27,55.51,.584,45.012,'#778649');
 for(let j=0;j<11;j++){
  const x=-1858.157+Math.sin(1.56*j)*.467+j*.487,z=-2639.64+j*1.356;
  const pt=i=>[x+.58*Math.cos(i*Math.PI*.3333+j*.273),surface-.043,z+.53*Math.sin(i*Math.PI*.3333+j*.273)];
  for(let i=0;i<6;i++)p.tri(pt(i),pt(i+1),[x,surface-.019,z],j%2?'#9c9578':'#a19682');
 }
 const water=new THREE.Mesh(geo,waterMaterial);
 water.name='Kyoto · Hiunkaku pond';water.matrixAutoUpdate=false;return water;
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
