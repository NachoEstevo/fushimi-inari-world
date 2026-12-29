import {merchantDisplay} from './keihan-merchant-display.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';
import {hedgeTop} from './inari-jizo.mjs';
import {cable,streetLines} from './inari-utility-lines.mjs';

const iron='#4e4c48',zinc='#8c8d88',porcelain='#ece9db';

function tree(d,x,y,z,r,h){
 const limb=(a,b,radius)=>streetBeam(d.quad,d.triangle,a,b,radius,'#564532',4);
 const fork=[x+.071,y+h*.312,z];
 limb([x,y-.17,z],fork,.106);
 for(const side of [-1,1])limb(fork,[x+side*r*.452,y+h*.669,z+.128*side],.057);
 hedgeTop(d,x,y+h*.507,z,r,h*.482);
}

// The old ochre screen ends on the first house. Its rear neighbour has
// a taller, pale block wall along the curve, visible in HBC's rail view.
function gardenWall(ground){
 // Set the wall back along the rear face, clear of the v132 portal plinth.
 const x=-134.971,z=155.881,dx=-126.501-x,dz=173.525-z;
 const w=Math.hypot(dx,dz),y=ground(x,z);
 const d=merchantDisplay([x,z],[-dz/w,dx/w],y);
 d.block(w/2,.174,0,w+.079,.899,.229,'#766e66','paper','post');
 d.block(w/2,1.224,0,w+.095,1.359,.175,'#ada99c','wall','post');
 d.block(w/2,1.922,0,w+.129,.096,.247,'#83817b');
 for(let j=0;j<13;j++)d.panel((j+.5)*w/13,1.193,.113,.021,1.278,'paper','#837e74');
 for(const h of [.587,1.207,1.807])d.panel(w/2,h,.117,w,.026,'paper','#8d857c');
 tree(d,2.32,0,-1.016,1.43,3.822);
 tree(d,9.86,0,-1.242,1.324,3.275);
 tree(d,12.653,0,-.929,1.107,4.184);
 hedgeTop(d,6.504,1.644,-.916,1.847,.886);
 return d.finish();
}

// Restriction plate on the public road, outside the green railway fence.
// Neither railway mast nor crossing signal belongs to this display.
function trafficPlate(x,z,y){
 const d=merchantDisplay([x,z],[-.119,-.992894],y);
 streetBeam(d.quad,d.triangle,[0,-.179,0],[0,3.692,0],.059,porcelain,6);
 streetBeam(d.quad,d.triangle,[0,-.171,0],[0,.25,0],.121,zinc,6);
 const rim=(j,r,f)=>[r*Math.cos(j*Math.PI/9),3.547+r*Math.sin(j*Math.PI/9),f];
 for(let j=0;j<18;j++){
  d.triangle([0,3.547,.117],rim(j,.292,.117),rim(j+1,.292,.117),'#cc281a');
  d.quad(rim(j,.292,.117),rim(j+1,.292,.117),rim(j+1,.314,.103),rim(j,.314,.103),porcelain);
  d.quad(rim(j,.314,.103),rim(j+1,.314,.103),rim(j+1,.314,.043),rim(j,.314,.043),zinc);
 }
 d.panel(0,3.547,.128,.461,.099,'paper',porcelain);
 d.block(0,3.068,.073,.473,.224,.065,porcelain);
 d.panel(0,2.778,.113,.302,.286,'paper','#215485');
 d.panel(0,2.759,.125,.043,.173,'paper',porcelain);
 d.triangle([-.083,2.781,.13],[.083,2.781,.13],[0,2.886,.13],porcelain);
 return d.finish();
}

function sevenPole(x,z,y){
 const d=merchantDisplay([x,z],[.262,-.965069],y);
 streetBeam(d.quad,d.triangle,[0,-.221,0],[0,3.646,0],.119,zinc,7);
 streetBeam(d.quad,d.triangle,[0,-.182,0],[0,.222,0],.184,iron,7);
 d.block(0,4.249,0,1.247,1.327,.297,porcelain);
 d.panel(0,4.249,.168,1.207,1.269,'seven');
 d.quad([.623,3.586,-.149],[-.623,3.586,-.149],[-.623,4.912,-.149],[.623,4.912,-.149],porcelain,'seven');
 return d.finish();
}

function planting(d,ground){
 // The small stand of deciduous trees sits ahead of the angled metal
 // frontage. Fit the estimated low bed inside the two surveyed edges.
 const edge=[[-144.565,166.103],[-142.727,166.101],[-139.825,173.874],[-144.428,173.876]];
 const rim=edge.map(([x,z])=>[x,ground(x,z)+.193,z]);
 d.quad(...rim,'#484132','wall');
 for(let j=0;j<4;j++){
  const a=rim[j],b=rim[(j+1)%4],drop=p=>[p[0],p[1]-.414,p[2]];
  d.quad(drop(a),drop(b),b,a,'#77736b','tile',.43,.93);
  streetBeam(d.quad,d.triangle,a,b,.054,'#908a81');
 }
 for(const [x,z,r,h]of [[-143.4,168.8,1.268,3.408],[-142.9,170.9,1.624,4.57],[-141.4,172.77,1.405,3.816]]){
  tree(d,x,ground(x,z),z,r,h);
 }
 hedgeTop(d,-143.51,ground(-143.51,167.23)+.142,167.23,.914,.811);
 hedgeTop(d,-142.723,ground(-142.723,172.651)+.151,172.651,1.516,1.131);
}

const east=[[-144.4,164,-1.19],[-144.4,192,-1.24],[-144,214,-1.217],[-142,240,-1.224]];
const west=[[-154.228,153.448,1.19],[-153.31,176.8,1.136],[-151.178,214.034,1.21],[-149.824,253.812,1.192]];

export function southStreetVerges(parts,ground,colliders,seen){
 if(seen.has('house')&&seen.has('timber'))parts.push(gardenWall(ground));
 if(!seen.has('cerema')||!seen.has('store')||!seen.has('corner'))return;
 const collider=(x,z,r,h)=>{
  const y=ground(x,z);
  colliders.push({type:'cylinder',args:[x,z,r,y-.29,y+h,'jr_south_utility']});
  return y;
 };
 for(const [make,x,z,r,h]of [[trafficPlate,-145.34,157.2,.121,3.862],[sevenPole,-153.7,163.5,.184,4.912]]){
  parts.push(make(x,z,collider(x,z,r,h)));
 }
 const d=merchantDisplay([0,0],[0,1],0);
 for(const row of [east,west]){
  streetLines(d,row,ground,false,-Infinity,Infinity);
  for(const [x,z]of row)collider(x,z,.181,9.162);
 }
 const low=([x,z])=>[x,ground(x,z)+6.392,z];
 for(const j of [1,2,3])cable(d,low(east[j]),low(west[j]),.022,.342,4);
 const [x,z]=east[0],y=ground(x,z);
 streetBeam(d.quad,d.triangle,[x,y+7.113,z-.415],[x,y+7.931,z-.415],.296,iron,7,true);
 for(const v of [7.123,7.878])d.block(x,y+v,z-.238,.36,.081,.692,'#303131');
 planting(d,ground);
 parts.push(d.finish());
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
