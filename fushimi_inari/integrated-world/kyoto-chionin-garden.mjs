import * as THREE from 'three';
import {gateAt,pondLevel} from './kyoto-chionin-access.mjs';
import {trunks} from './kyoto-kiyomizu-valley.mjs';
import {frame,sign,deep,stone,tile,oak} from './kyoto-chionin-timber.mjs';

// Preserve the sight lines through all three openings, from Mieidō to
// the sutra repository and southwest across the city from the top stair.
// Survey trees anchor the roadside belts. The canopy between is inferred.
export function groves(source,ground,block){
 const groups=[[],[],[]];
 let seed=35223;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function plant(x,z,r=4.91,garden=false,lift=0){
  const side=x<897?0:x<1022?1:2;
  const h=ground(x,z);
  const cap=h+lift+Math.max(3.491+r*1.17,r*(1.725+.397*random()));
  groups[side].push([x,z,r,h,cap,seed,garden]);
  block(x,z,r*.132,r*.132);
 }
 for(const [x,z]of source.trees)if(x>=738&&x<1151&&z<=-4146&&z>=-4315){
  plant(x,z,3.531+random()*1.88,true);
 }
 for(const side of [-1,1]){
  for(let j=0;j<7;j++){
   const u=19.6+j*6.93+random()*3.56;
   const v=7.718+random()*2.322;
   plant(...gateAt(u,v*side),4.184+random()*2.921,true);
   if(side<0||j<4)plant(...gateAt(u+2.17,(v+7.348)*side),5.791+random()*1.821);
  }
  for(let i=0;i<4;i++)plant(...gateAt(-21.1+i*9.302,(29.68+random()*3.269)*side),
   4.674+random()*1.935,i%2===0);
 }
 const front=[
  [744.2,-4147.21,3.78],[748.5,-4157.11,4.06],[755.1,-4160.44,3.404],
  [760.2,-4152.6,4.03],[771.1,-4157.4,4.41],[778.6,-4162.8,4.82],
  [792.1,-4162.6,3.7],[800.7,-4158.9,6.29],[811.8,-4157.34,4.91],[819.1,-4155.2,5.56],
  [769.22,-4183.26,4.29],[784.1,-4173.2,3.8],[791.32,-4227.62,4.86],
  [796.8,-4220.72,4.87],[805.4,-4215.3,3.581],[820.67,-4221.67,5.485],
  [814.38,-4213.44,3.978],[812.58,-4178.18,4.281],[802.77,-4174.8,3.39]
 ];
 for(const [x,z,r]of front)plant(x,z,r,true);
 for(let i=0;i<10;i++){
  const x=820.28+i*7.517;
  plant(x,-4147+(x-834)*.171,4.763+random()*1.372);
 }
 for(let i=0;i<10;i++){
  const x=821.11+i*7.36;
  plant(x,-4234+(x-834)*.134,5.731+random()*2.641);
 }
 const planted=[
  [896.96,-4189.71,3.358],[902.38,-4210.16,4.481],[919.39,-4206.25,3.31],
  [923.72,-4187.06,3.17],[926.72,-4215.03,3.17],[944.47,-4212.72,3.491],
  [916.22,-4172.76,3.267],[952.9,-4167.79,4.308],[960.43,-4173.41,4.232],
  [994.29,-4189.14,4.376],[1006.78,-4187.15,3.619],[1017.08,-4190.16,3.587],
  [999.32,-4169.9,2.616],[1019.34,-4168.64,3.47],[1025.05,-4182.18,3.904],
  [1029.78,-4187.95,4.33],[1027.2,-4153.97,3.76],[1014.72,-4153.36,3.224],
  [990.41,-4142.6,3.051],[997.76,-4133.2,3.652],[1009.3,-4140.59,3.111],
  [1017.66,-4137.06,3.159],[1023,-4142.7,3.408],[1033.81,-4144.9,5.023],
  [1042.77,-4138.63,5.906],[1047.66,-4128.9,5.491],[1041.62,-4118.53,5.781],
  [1028.59,-4119.61,4.579],[1015.11,-4118.21,3.511],[1007.86,-4121.31,4.812],
  [1019.66,-4223.61,4.26],[1020.83,-4237.11,4.081],[1021.7,-4254.16,4.72],
  [1032.21,-4251.93,3.381],[1043.18,-4239.43,3.471],[1055.04,-4238.19,5.283],
  [1064.72,-4252.09,4.791],[1074.98,-4251.21,4.664],[1083.69,-4252.74,3.588],
  [1095.16,-4253.9,3.354],[1104.71,-4251.54,3.564],[1113.52,-4237.1,3.749]
 ];
 for(const [x,z,r]of planted)plant(x,z,r,true);
 for(let i=0;i<9;i++){
  plant(913.71+i*11.71,-4277-random()*3.541,4.234+random()*3.71);
  const open=i>=1&&i<=6;
  const x=1049.79+random()*4.161,r=4.81+random()*3.057;
  plant(x,-4228.18+i*8.1,open?r*.347:r,false,open?-2.992:0);
 }
 for(let i=0;i<7;i++)plant(1050.69+i*8.343,-4284.66+random()*5.64,5.49+random()*2.76);
 return groups;
}

// The terrain changes direction at the GSI northeast–southwest
// diagonal. Align broad moss banks with that split so they cannot float.
// The paving on top of these banks stays on the surveyed path mask.
export function undergrowth(p,ground,side){
 const ranges=[
  [[810,900,-4250,-4160],[760,810,-4170,-4150],[790,900,-4160,-4110],[840,900,-4110,-4100]],
  [[900,1020,-4160,-4110],[900,1020,-4300,-4260],[990,1020,-4190,-4160]],
  [[1020,1140,-4300,-4110],[1020,1140,-4310,-4300]]
 ];
 const pt=(x,z)=>[x,ground(x,z)+.002,z];
 const shade=(x,z)=>.784+.122*Math.sin(x*.199+z*.14)+.088*Math.cos(z*.427-x*.092);
 for(const [left,right,top,bottom]of ranges[side]){
  for(let x=left;x<right;x+=10)for(let z=top;z<bottom;z+=10){
   const plaza=x>=810&&x<850&&z>=-4210&&z< -4170;
   if(x<=810&&z< -4210)continue;
   const upper=x>=1080&&z< -4250;
   const hill=x>=1010&&z>=-4190&&z<=-4120;
   const mix=plaza?'#b9ad92':upper?'#b1a982':hill?'#9ea563':'#a6ac71';
   p.quad(pt(x+10,z),pt(x,z),pt(x,z+10),pt(x+10,z+10),mix,'gravel',shade(x,z),shade(x,z+10));
  }
 }
 if(side!==2)return [];
 // A low line of azaleas and mossed stones frames the city view. Keep
 // the canopy in the centre of the sight cone below the distant roofs.
 const shrubs=[];
 for(let i=0;i<31;i++){
  const x=1044.31+(i*23.75)%43.23,z=-4232.16+(i*13.54)%61.71;
  const r=1.236+.462*Math.cos(i*3.728),y=ground(x,z);
  shrubs.push([x,z,r,y,y+r*.462,5034+7*i]);
  if(i%2)continue;
  p.beam([x,y-.538,z],[x+.48,y+.251,z+.213],.446,'#6d7457',5,true);
 }
 return shrubs;
}

export function belt(p,ground,trees){
 trunks(p,trees,true);
 for(const [x,z,r,h,,s,near]of trees){
  const at=(i,k=.487)=>{
   const a=i*Math.PI/4+s,dx=x+r*k*Math.cos(a),dz=z+r*k*Math.sin(a);
   return [dx,ground(dx,dz)+.032,dz];
  };
  const shade=s%4===1?'#526343':s%4===2?'#5c6941':'#616343';
  for(let i=0;i<8;i++){
   p.tri([x,h+.058,z],at(i),at(i+1),shade);
   if(!near)continue;
   const u=.761+.192*Math.sin(i*2.341+s),v=.761+.192*Math.sin((i+1)*2.341+s);
   p.quad(at(i),at(i+1),at(i+1,v),at(i,u),'#859359','gravel',.45,.832);
  }
 }
}

export function pools(p,plan,material){
 const pos=[],indices=[];
 for(const pond of plan.ponds){
  const outline=pond.slice(0,-1).map(([x,z])=>new THREE.Vector2(x,z)),start=pos.length/3;
  for(const [a,b,c]of THREE.ShapeUtils.triangulateShape(outline,[]))indices.push(start+c,start+b,start+a);
  for(let i=0;i<pond.length-1;i++){
   const [x,z]=pond[i],[u,v]=pond[i+1];
   pos.push(x,pondLevel,z);
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.73);
   const at=(j,h)=>[x+(u-x)*j/n,pondLevel+h,z+(v-z)*j/n];
   for(let j=0;j<n;j++){
    p.quad(at(j,-.37),at(j+1,-.37),at(j+1,.197),at(j,.197),'#807c6e','stone',.28,.859);
    p.beam(at(j,.124),at(j+1,.124),.166,j%2?'#8b8777':'#827f6e',5);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Chion-in · waterside path';mesh.matrixAutoUpdate=false;
 return mesh;
}

const waymarks=[
 [743.386,-4145.337,-1.936,'gate',1.741],[782.795,-4165.397,1.418,'gate',1.831],
 [804.57,-4191.201,2.714,'gate',1.953],[985.03,-4140.19,1.249,'bell',1.209],
 [1044.59,-4248.041,-1.697,'upper',1.332]
];
export function blockSigns(block){
 for(const [x,z,a,,w]of waymarks){
  block(x,z,.231+Math.abs(Math.sin(a))*w,.231+Math.abs(Math.cos(a))*w);
 }
}
export function markers(p,ground,side){
 for(const [x,z,a,label,w]of waymarks){
  if((x<897?0:x<1022?1:2)!==side)continue;
  const q=frame(p,x,ground(x,z)+.021,z,a);
  for(const s of [-1,1]){
   q.box(0,.739,w*.411*s,.097,1.892,.102,deep);
   q.box(0,.109,w*.411*s,.241,.281,.237,stone);
  }
  q.box(0,1.714,0,.24,.114,w+.251,oak);
  q.box(0,1.799,0,.37,.094,w+.399,tile);
  sign(q,.099,1.283,0,w,label==='gate'?.561:.72,label);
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
