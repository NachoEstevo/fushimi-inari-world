import {elevation,plane,tiledRoof} from './kyoto-toji-roofs.mjs';
import {lanterns} from './kyoto-toji-garden.mjs';

// The east wall steps around Keigamon and the closed Higashi Daimon.
// Leave the centre of each surveyed public passage entirely clear.
const walls=[
 [-2152.9,-1661,-1645,1],[-2152.9,-1634.31,-1513.52,1],[-2152.9,-1502.29,-1381.5,1],
 [-1381.5,-2269.12,-2152.9,0],[-1381.5,-2388.36,-2286.4,0],
 [-2304.8,-1571.62,-1441.62,1],[-1571.62,-2304.8,-2280.62,0],
 [-1571.62,-2275.82,-2272.41,0],[-1571.62,-2252.74,-2152.9,0]
];
const signs=[
 [-2163.54,-1636.39,2.86,1.38,'gate',1],[-2245.41,-1637.42,2.86,1.06,'direction',1],
 [-2257.21,-1576.04,1.98,.75,'tickets',2],[-2251.89,-1575.33,1.15,.65,'admission',2],
 [-2244.05,-1559.18,2.48,.49,'arrow',2],[-2192.13,-1430.91,.52,1.33,'pagoda',2],
 [-2252.39,-1512.15,.56,1.41,'kodo',1],[-2252.12,-1474,.54,1.44,'kondo',1]
];

export function tojiBoundary(block){
 for(const [axis,start,end,turn]of walls){
  const c=(start+end)*.5,l=end-start;
  block(turn?axis:c,turn?c:axis,turn?.82:l,turn?l:.82);
 }
 for(const [x,z,w,,,side]of signs)block(x,z,side%2?.21:w,side%2?w:.21);
 block(-2265.17,-1572.42,11.69,7.56);
 block(-2210.73,-1476.11,5.4,5.4);
}

function enclosure(p,ground,axis,start,end,side){
 const n=Math.ceil((end-start)/8.51),length=(end-start)/n;
 for(let i=0;i<n;i++){
  const along=start+(i+.5)*length,x=side?axis:along,z=side?along:axis;
  const base=ground(x,z),at=elevation(x,z,side);
  const top=base+2.57,w=length+.036;
  for(const s of [-1,1]){
   const a=at(-w*.5,top,s*.42),b=at(w*.5,top,s*.42);
   p.quad(at(-w*.5,base-.41,s*.42),at(w*.5,base-.41,s*.42),at(w*.5,base+.57,s*.42),at(-w*.5,base+.57,s*.42),0xccc8c0,'stone');
   p.quad(at(-w*.5,base+.57,s*.42),at(w*.5,base+.57,s*.42),b,a,0xe2c594,'wall',.76,.97);
   p.quad(at(-w*.5,top,s*.89),at(w*.5,top,s*.89),at(w*.5,top+.49,0),at(-w*.5,top+.49,0),0x686e76,'roof');
   plane(p,at,0,top-.07,s*.89,w,.18,'edge');
   p.quad(a,b,at(w*.5,top-.16,s*.89),at(-w*.5,top-.16,s*.89),0x5e4937);
  }
  p.beam(at(-w*.5,top+.5,0),at(w*.5,top+.5,0),.122,0x4e525b);
  p.box(...at(-w*.5,base+1.43,0),.23,2.57,.97,0x907350,side*Math.PI/2);
 }
}

export function wallsAndOffice(p,ground){
 for(const wall of walls)enclosure(p,ground,...wall);
 const x=-2265.17,z=-1572.42,y=ground(x,z);
 p.box(x,y+1.37,z,11.54,3.07,7.48,0x755034);
 for(const side of [0,2]){
  const at=elevation(x,z,side);
  for(let j=-2;j<=2;j++){
   const u=j*2.3;
   plane(p,at,u,y+1.5,3.76,2.29,2.76,j===2?'door':'bay');
   if(j!==2){
    plane(p,at,u,y+1.8,3.79,2.05,1.29,'paper',0x2c2521);
    p.box(...at(u,y+1.16,4.1),2.22,.16,.81,0x996642);
    for(const s of [-1,1])p.box(...at(u+s*.76,y+1.28,4),.46,.12,.31,0xefdfbf);
    if(j%2===0)plane(p,at,u,y+1.68,3.91,.81,.75,'admission');
   }
  }
  plane(p,at,0,y+2.67,3.82,2.36,.7,'tickets');
  for(let j=-3;j<=3;j++){
   const u=1.77*j;
   p.beam(at(u,y+.06,4.88),at(u,y+3.23,4.88),.124,0x503424);
  }
 }
 for(let j=-1;j<=1;j++)p.panel(x+5.82,y+1.51,z+j*2.41,2.4,2.62,'lattice',0xffffff,Math.PI/2);
 tiledRoof(p,x,y+3.31,z,14.49,11.19,2.63,5.595,false,{sweep:.29});
}

function stoneLight(p,x,y,z){
 p.box(x,y+.18,z,.89,.51,.89,0xa7a199);
 p.box(x,y+.46,z,.65,.16,.65,0x807e70);
 p.beam([x,y+.49,z],[x,y+1.18,z],.177,0x969286,6);
 p.box(x,y+1.21,z,.68,.19,.68,0xa29e91);
 p.box(x,y+1.56,z,.54,.58,.54,0x695b49);
 for(let side=0;side<4;side++){
  const at=elevation(x,z,side);
  plane(p,at,0,y+1.55,.276,.39,.43,'lantern');
  p.quad(at(-.51,y+1.87,.51),at(.51,y+1.87,.51),at(.142,y+2.18,.142),at(-.142,y+2.18,.142),0x838579);
 }
 p.box(x,y+1.83,z,1.025,.15,1.025,0x938f81);
 p.beam([x,y+2.1,z],[x,y+2.4,z],.142,0x999886,6,true);
}
export function wayfinding(p,ground){
 for(const [x,z]of lanterns)stoneLight(p,x,ground(x,z),z);
 for(const [x,z,w,h,key,side] of signs){
  const at=elevation(x,z,side),y=ground(x,z);
  const angle=side*Math.PI/2;
  for(const sign of [-1,1])p.box(...at(sign*w*.42,y+.91,0),.112,2.03,.134,0x493121,angle);
  p.box(x,y+1.4,z,w+.08,h+.09,.17,0x553322,angle);
  plane(p,at,0,y+1.4,.091,w,h,key);
  if(w>1)p.box(...at(0,y+1.47+h*.5,0),w+.33,.09,.43,0x473325,angle);
 }
 // Small octagonal pavilion on the island, seen through the pines.
 const x=-2210.73,z=-1476.11,y=ground(x,z);
 const ring=(j,h,r)=>[x+Math.sin(Math.PI*j*.25)*r,y+h,z+Math.cos(Math.PI*j*.25)*r];
 p.beam(ring(0,-.2,0),ring(0,.72,0),3.4,0x999387,8,true);
 for(let j=0;j<8;j++){
  p.quad(ring(j,.72,2.5),ring(j+1,.72,2.5),ring(j+1,3.62,2.5),ring(j,3.62,2.5),0xf1d9b8,'lattice');
  p.beam(ring(j,.72,2.5),ring(j,3.62,2.5),.154,0x79452e,5);
  p.quad(ring(j,3.42,4.21),ring(j+1,3.42,4.21),ring(j+1,5.71,.14),ring(j,5.71,.14),0x657678,'roof');
  p.beam(ring(j,3.42,4.21),ring(j+1,3.42,4.21),.14,0x533829);
 }
 p.beam(ring(0,5.55,0),ring(0,6.71,0),.123,0x796740,6,true);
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
