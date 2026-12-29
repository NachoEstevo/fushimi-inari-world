import * as THREE from 'three';
import {shrinePanels,shrineFinish} from './azumamaro-finishes.mjs';
import {offeringBox,shimenawa,shrineGable} from './azumamaro-carpentry.mjs';

const red='#db4c26',light='#ec6a39',dark='#722719',black='#342722';

// Inishie Japan 00:33–00:41. Two round columns, a projecting gable,
// wooden offering box and screens flanked by six rows of votive tablets.
function reception(d){
 for(const s of [-1,1]){
  const cx=s*1.222;
  const p=(t,y)=>[cx+.127*Math.sin(t),y,.14+.127*Math.cos(t)];
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,b=a+Math.PI/6;
   d.quad(p(a,-.04),p(b,-.04),p(b,.26),p(a,.26),black);
   d.quad(p(a,.26),p(b,.26),p(b,2.755),p(a,2.755),light,'timber');
  }
  d.block(cx,2.668,.11,.274,.117,.482,red);
  d.block(s*.415,2.365,-.633,.825,.617,.067,'#ffede1','paper');
  d.panel(s*.415,2.36,-.591,.425,.425,'plum');
  d.triangle([s*.832,2.062,-.603],[s*.117,2.062,-.603],[s*.593,1.982,-.56],'#fff3e7');
 }
 d.block(0,2.733,.128,3.24,.173,.242,red,'timber');
 d.block(0,2.293,.158,3.51,.118,.175,red,'timber');
 d.block(0,2.99,.355,.416,.721,.094,'#b97d3c');
 d.panel(0,2.99,.407,.358,.69,'title');
 d.block(0,1.58,-.75,1.958,1.746,.107,'#4f241a');
 for(let i=-8;i<=8;i++)d.block(i*.111,1.284,-.66,.026,1.15,.047,red,'timber','post');
 for(let i=0;i<11;i++)d.block(0,.735+i*.111,-.65,1.826,.025,.061,light,'timber','rail');
 for(let j=0;j<4;j++){
  const h=.165*(j+1);
  d.block(0,h*.5,-.45-j*.206,2.19,h,.96,'#b9b3a9','paper');
  d.block(0,h-.016,.028-j*.206,2.20,.036,.039,'#d0c9ba');
 }
 offeringBox(d,1.08,.66,-.424,1);
 shimenawa(d,3.44,2.278,.292,1);
 d.block(0,1.566,-.164,.037,1.762,.041,'#eee7d9');
 d.block(.021,1.566,-.153,.017,1.759,.046,'#c42619');
 d.block(0,.721,-.164,.062,.099,.058,'#aa7b42');
}

function sideBays(d){
 for(const s of [-1,1]){
  // Return the railing around both outer corners and set the ema rows
  // forward of the pickets, below the lower copper wings.
  const x=s*2.502;
  d.block(x,.24,-1.99,1.905,1.17,.173,'#b5b2ac','ashlar');
  d.block(x,.825,-1.914,1.969,.128,.226,'#4e3731');
  d.block(x,1.72,-2.011,1.941,1.709,.112,'#57291d');
  for(let j=-4;j<=4;j++)d.block(x+j*.208,1.699,-1.858,.086,1.716,.127,red,'timber','post');
  for(let j=0;j<6;j++){
   d.block(x,1.046+j*.219,-1.734,1.741,.192,.035,'#ffede1',j%2?'ema':'prayers','post');
  }
  d.block(x,2.538,-1.918,2.044,.134,.194,red,'timber');
  const outer=s*3.486;
  for(let j=0;j<19;j++){
   const z=-2.013-.26*j;
   d.block(outer,1.691,z,.129,1.621,.072,red,'timber','post');
  }
  for(const y of [.857,2.446])d.block(outer,y,-4.471,.167,.116,4.982,red);
  for(let j=0;j<4;j++){
   const x=s*(.997+j*.226);
   d.block(x,1.629,-.784,.088,1.804,.168,red,'timber');
  }
  d.block(s*1.294,1.089,-.691,.804,.079,.111,light);
 }
}

export function azumamaroHall(root,feature,floor,colliders,low){
 const [a,b]=feature.points.slice(4,6);
 const w=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=(b[2]-a[2])/w,nz=(a[0]-b[0])/w;
 const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
 const local=([u,,v])=>[(u-x)*nz-(v-z)*nx,(u-x)*nx+(v-z)*nz];
 const d=shrinePanels([x,z],[nx,nz],floor),ring=feature.points.map(local);
 for(let i=1;i<ring.length;i++){
  const [ax,az]=ring[i-1],[bx,bz]=ring[i];
  const panel=(lo,hi,tint,id)=>d.quad([ax,lo,az],[bx,lo,bz],[bx,hi,bz],[ax,hi,az],tint,id,.62,1);
  if(i===5)continue;
  panel(low-floor-.26,.74,'#beb6a7','ashlar');
  panel(.74,.87,black);panel(.87,2.52,dark,'timber');
  panel(2.52,2.76,red,'timber');
 }
 for(const s of [-1,1])d.block(s*1.53,.22,-.884,.882,.916,.245,'#b8b3aa','ashlar');
 reception(d);
 sideBays(d);
 shrineGable(d,7.72,-1.405,-7.395,2.811,.984,1);
 shrineGable(d,4.134,.658,-2.883,2.87,.766,1.07);
 const mesh=new THREE.Mesh(d.finish(),shrineFinish(root));
 mesh.name='Azumamaro mapped rear worship hall';mesh.userData.sourceFeature=feature.id;
 mesh.castShadow=mesh.receiveShadow=true;
 root.add(mesh);
 colliders.push({type:'box',args:[x-nx*4.42,z-nz*4.42,3.43,2.56,Math.atan2(nx,nz),low,floor+3.97,'azumamaro_305214824']});
 colliders.push({type:'box',args:[x-nx*.976,z-nz*.976,w/2,.982,Math.atan2(nx,nz),low,floor+3.77,'azumamaro_haiden_porch']});
 return mesh;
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
