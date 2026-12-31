import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {terrace as y,lanterns,seats} from './kyoto-nishi-access.mjs';
import {oak,bronze,granite,shadow,roof} from './kyoto-honganji-timber.mjs';

const tau=2*Math.PI;
// The old "upside-down" ginkgo in front of Goeidō has long and almost
// horizontal primary branches. The tree by Amidadō grows more upright.
// https://www.hongwanji.or.jp/850800houyou/news/002051.html
function branch(x,z,i,amida){
 const a=i*2.39996,c=Math.cos(a),s=Math.sin(a),t=i/13;
 const d=(amida?6.67:9.21)*(1-.36*t**3)+.723*Math.cos(5*a);
 const h=4.13+t*(amida?11.83:7.28)+.778*Math.sin(11*a);
 const at=(f,k,r,side=0)=>[x+c*f*d-s*side,y+k,z+s*f*d+c*side,r];
 return [at(.021,1.35+t*3.14,.563),at(.247,h*.72,.461,.437),
  at(.684,h-.741,.274,-.651),at(.96,h+.131,.109),at(.794,h+.468,.088,1.691)];
}

function bark(p,rings,n){
 const at=(j,i)=>{
  const [x,h,z,r]=rings[j],a=tau*i/n;
  const q=r*(1+.189*Math.sin(5*a+j*.61)+.083*Math.cos(9*a+z));
  return [x+q*Math.cos(a),h,z+q*Math.sin(a)];
 };
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
  p.quad(at(j-1,i),at(j,i),at(j,i+1),at(j-1,i+1),i%3?'#78644c':'#584937','grain',.76,.92);
 }
}

function mound(p,x,z,full){
 const n=full?28:14;
 const at=(i,r,h)=>[x+r*Math.cos(i*tau/n),y+h,z+r*Math.sin(i*tau/n)];
 for(let j=0;j<n;j++){
  const top=.16+.068*Math.sin(j*37.14);
  p.tri([x,y+.634,z],at(j,5.695,.19),at(j+1,5.695,.19),j%3?'#817047':'#8d7952');
  p.quad(at(j,5.717,-.06),at(j+1,5.717,-.06),at(j+1,5.717,.26),at(j,5.717,.26),'#918673','stone');
  p.quad(at(j,5.703,.258),at(j+1,5.703,.258),at(j+1,5.475,.258),at(j,5.475,.258),'#aea58e','stone');
  if(j%2===0)p.beam(at(j,5.608,top-.041),at(j,5.608,.837),.11,oak,5);
  p.beam(at(j,5.604,.697),at(j+1,5.604,.697),.061,'#927447');
 }
 if(!full)return;
 // Windblown fans collect around the foot of the old trees.
 for(let j=0;j<114;j++){
  const a=1.962*j,d=5.76+3.33*Math.abs(Math.cos(8.884*j))**3;
  const u=x+d*Math.cos(a),v=z+d*Math.sin(a);
  const at=(w,h,k)=>[u+Math.cos(w)*k,y+h,v+Math.sin(w)*k];
  const tint=['#c2942f','#d59d32','#c6a947','#eab94c'][j%4];
  p.tri(at(a,.039,-.073),at(a-.59,.043,.109),at(a,.056,.122),tint);
  p.tri(at(a,.039,-.073),at(a,.056,.122),at(a+.592,.045,.11),tint);
 }
}

export function ginkgoTrunks(p,{ginkgo},full){
 for(const [k,[x,z]] of ginkgo.entries()){
  const h=k?12.8:8.74,r=k?1.07:1.37;
  bark(p,[[x,y+.121,z,1.42*r],[x-.29,y+1.4,z,r],[x+.132,y+3.48,z,.823*r],
   [x-.596,y+h*.64,z-.47,.538*r],[x+.53,y+h,z,.211]],full?15:8);
  for(let i=0;i<13;i++){
   const [root,a,b,c,d]=branch(x,z,i,k);
   bark(p,[root,a],full?6:4);
   p.beam(a,b,.331,'#6d5643',full?6:4);
   p.beam(b,c,.173,'#6e5741',full?5:4);
   if(!full)continue;
   p.beam(b,d,.162,'#6e5642',5);
   if(i%3===1){
    const [u,h,v]=b;
    p.beam([u,y+.317,v],[u,h,v],.091,oak,5);
    p.beam([u,y+.213,v],[u,y+.46,v],.141,granite,5);
   }
   const f=tau*i/13;
   p.beam([x,y+1.006,z],[x+3.68*Math.cos(f),y+.255,z+3.68*Math.sin(f)],.285,'#6f563c',5);
  }
  mound(p,x,z,full);
 }
}

// Use the same cutout spray material as the city trees. Each envelope
// shares its supporting branch position and a deterministic autumn tint.
export function ginkgoFoliage(plan,full){
 const gardens=plan.ginkgo.map(([x,z],k)=>{
  const clusters=[];
  for(let i=0;i<13;i++){
   const [,,b,c,d]=branch(x,z,i,k);
   clusters.push([c[0],c[1]+1.68,c[2],4.69,3.005],[b[0],b[1]+1.87,b[2],4.27,2.87]);
   if(full){
    clusters.push([d[0],d[1]+.691,d[2],3.285,2.073]);
    clusters.push([c[0]*1.157-x*.157,c[1]+.263,c[2]*1.157-z*.157,2.267,1.66]);
   }
  }
  clusters.push([x+.36,y+(k?15.1:11.43),z-.38,6.37,3.62]);
  return {x,z,clusters,kind:'verge',s:2914+k*531};
 });
 const grove=buildNorthGardens({gardens,ground:()=>y+terrainSkinDepth});
 const mesh=grove.group.children[0];
 mesh.name='Kyoto · Golden ginkgos';mesh.receiveShadow=false;
 const {color,position}=mesh.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const h=position.getY(i)-y,x=position.getX(i),z=position.getZ(i);
  const t=Math.min(1,Math.max(.21,.2+h*.061+.136*Math.cos(x+z*.417)));
  const k=Math.min(1,color.getY(i)*2.32);
  color.setXYZ(i,k*(.86+.45*t),k*(.57+.345*t),k*(.074-.06*t));
 }
 return grove;
}

export function courtyardTrees({trees,ginkgo}){
 const gardens=trees.filter(t=>!ginkgo.includes(t)&&t[1]< -2641)
  .map(([x,z],i)=>({x,z,r:3.652+i%3*.54,kind:'tree',s:853*i+237}));
 return buildNorthGardens({gardens,ground:()=>y+terrainSkinDepth});
}

const blue='#487169',copper='#36564e';
function lamp(p,x,z,full){
 const post=(a,b,r,color)=>p.beam([x,y+a,z],[x,y+b,z],r,color,6,r>.311||b>3.6);
 post(-.04,.23,.782,granite);post(.23,.38,.567,blue);post(.38,2.082,.213,blue);
 if(full)for(const h of [.52,.72,1.462,1.91])post(h,h+.127,.31,copper);
 post(2.061,2.261,.612,blue);
 const ring=(j,r,h)=>[x+r*Math.cos(j*tau/6),y+h,z+r*Math.sin(j*tau/6)];
 for(let j=0;j<6;j++){
  p.quad(ring(j,.439,2.247),ring(j+1,.439,2.247),ring(j+1,.439,3.06),ring(j,.439,3.06),'#ffefca','lantern');
  p.quad(ring(j,.77,3.123),ring(j+1,.77,3.123),ring(j+1,.237,3.41),ring(j,.237,3.41),blue);
  if(full){
   p.beam(ring(j,.47,2.2),ring(j,.47,3.147),.062,copper);
   p.beam(ring(j,.776,3.012),ring(j+1,.776,3.012),.087,copper);
  }
 }
 post(3.395,3.619,.273,blue);post(3.61,3.865,.118,copper);
}

export function courtObjects(p,full){
 for(const [x,z] of lanterns)lamp(p,x,z,full);
 for(const [x,z] of seats){
  const along=z> -2657,l=along?6.624:13.52;
  for(let j=0;j<5;j++){
   const u=x+(along?0:j*.166-.332),v=z+(along?j*.166-.332:0);
   p.box(u,y+.496,v,along?l:.15,.124,along?.15:l,oak);
  }
  for(let j=-2;j<=2;j++){
   const u=x+(along?j*l*.211:0),v=z+(along?0:j*l*.211);
   p.box(u,y+.248,v,along?.171:.692,.488,along?.692:.171,shadow);
   if(j===0)continue;
   if(full)p.box(u,y+.08,v,.86,.121,.87,granite);
   if(along)continue;
   p.box(u,y+1.421,v,.174,2.881,.173,bronze);
  }
  if(!along)roof(p,x,y+3.063,z,l+.533,2.691,.612,false);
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
