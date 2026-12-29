import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildParkedVehicles,parkingVehicleSizes} from './jr-parked-vehicles.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {gardenPot} from './hommachi-stock.mjs';
import {workshopCourt} from './hommachi-workshop.mjs';

const stone='#a7a39a',dark='#4d4942',stripe='#e2dfcf';

// Make the supports part of the same low roof batch. These are private
// forecourts beyond the drainage channel, outside the walking domain.
function bay(d,axis,a,b,back,tone){
 const dir=back<-155?-1:1;
 const front=z=>axis(z)[0]+dir*3.071;
 const grade=(axis(b)[1]-axis(a)[1])/(b-a),level=axis(a)[1]+.062;
 // The east lots climb over 30 cm from the gutter. Keep the painted
 // lines, contact shadows and all four wheels on one plane per forecourt.
 const x0=front(a),cross=dir>0?.036:.017;
 const ground=(x,z)=>level+grade*(z-a)+cross*(x-x0);
 const pt=(x,z,h=0)=>[x,ground(x,z)+h,z];
 const l=pt(front(a),a),r=pt(front(b),b),u=pt(back,a),v=pt(back,b);
 d.quad(l,r,v,u,tone,'limewash',.953,.638);
 for(const [p,q]of [[l,r],[l,u],[r,v],[v,u]]){
  d.quad(pt(p[0],p[2],-.621),pt(q[0],q[2],-.621),q,p,dark);
 }
 for(let i=0;i<=3;i++){
  const z=a+i*(b-a)/3,s=front(z)+dir*.19,t=back-dir*.36;
  const line=(x,u)=>pt(x,z+u,.008);
  d.quad(line(s,-.035),line(t,-.035),line(t,.035),line(s,.035),stripe);
 }
 return ground;
}

function courtWall(d,x,z,y,span,h){
 d.block(x,y+h*.5-.27,z,.149,h+.54,span,stone,'brickField');
 d.block(x,y+h+.044,z,.221,.09,span+.055,dark,'board');
 for(const k of [-1,1]){
  d.block(x,y+h*.5-.116,z+k*span*.486,.233,h+.42,.246,stone,'tile');
  d.block(x,y+h+.152,z+k*span*.486,.289,.114,.301,dark,'tile');
 }
}

function climbingLeaves(d,x,z,y){
 for(let i=0;i<5;i++){
  const u=x+.327*i,v=z+.12*Math.cos(i*2.41);
  d.block(u,y+.29,v,.312,.395,.36,i%2?'#905948':'#695042','brickField');
  const reach=.998+i%4*.347;
  d.block(u,y+.408+reach/2,v,.029,reach,.035,'#565034');
  for(let j=0;j<38;j++){
   const h=.391+j*reach/37,a=i*1.572+j*2.33;
   const l=(r,s,t)=>[u+Math.cos(a)*r-Math.sin(a)*s,y+h+t,v+Math.sin(a)*r+Math.cos(a)*s];
   const r=.77+.23*Math.cos(j*37.83);
   const color=['#536433','#81984a','#617635','#405d29'][j%4];
   d.quad(l(0,0,-.091),l(.103*r,.074,.079),l(.291*r,0,.031),l(.213*r,-.031,.099),color,'linen',.48,.911);
   d.quad(l(0,0,-.091),l(.213*r,-.031,.099),l(.291*r,0,.031),l(.127*r,-.103,.074),color,'linen',.53,1.06);
  }
 }
}

export function boundaryYards(group,trace,parking,colliders,ids,near,hasAnnex){
 const {axis}=trace,far=merchantDisplay([0,0],[0,1],0),places=[];
 const own=n=>ids.includes('way/'+n);
 const park=(kind,seed,x,z,yaw,ground)=>{
  places.push({kind,seed,x,z,yaw,ground});
 };
 if(own(829085535)&&own(829085539)){
  const ground=bay(near,axis,-308.992,-298.889,-143.93,'#908f89');
  park('kei',6,-147.26,-303.84,-Math.PI/2,ground);
  courtWall(near,-144.213,-304.103,ground(-144.213,-304.103),9.78,1.701);
  for(const z of [-307.616,-301.317])near.block(-144.995,ground(-144.995,z)+.063,z,.178,.126,1.678,stone);
 }
 if(own(829085539)&&own(718055802)){
  const ground=bay(near,axis,-326.661,-316.012,-145.654,'#a69f90');
  park('sedan',3,-149.16,-321.31,-Math.PI/2,ground);
  courtWall(near,-145.731,-321.164,ground(-145.731,-321.164),10.294,1.824);
  const y=ground(-150.403,-316.345);
  near.block(-150.403,y+.625,-316.345,3.493,1.321,.251,stone,'brickField');
  near.block(-150.403,y+1.301,-316.345,3.584,.109,.319,dark,'board');
  gardenPot(near,-151.791,ground(-151.791,-316.746),-316.746,.323,'#746453');
 }
 if(own(776271273)){
  const y=axis(-322.441)[1];
  near.block(-161.287,y-.218,-322.628,4.511,.498,1.101,stone,'brickField');
  near.quad([-163.543,y+.032,-322.075],[-159.029,y+.032,-322.075],[-159.029,y+.032,-323.18],[-163.543,y+.032,-323.18],dark,'paving');
  climbingLeaves(near,-162.025,-322.373,y);
  for(let j=0;j<3;j++)gardenPot(near,-160.51+j*.411,y+.048,-322.317,.231-.032*j,'#a96552');
 }
 if(own(829085577)&&own(829085571)){
  const ground=bay(far,axis,-346.477,-334.15,-165.917,'#8a8783');
  courtWall(far,-165.973,-340.093,ground(-165.973,-340.093),11.746,1.554);
  park('kei',2,-162.682,-340.3,Math.PI/2,ground);
 }
 if(own(829085577)&&hasAnnex){
  const ground=bay(far,axis,-359.457,-353.372,-172.591,'#797a78');
  park('van',1,-169.177,-358.279,Math.PI/2,ground);
 }
 const map=parking.group?.getObjectByName('JR Inari · parked cars')?.material.map;
 if(map){
  buildParkedVehicles(group,places,map);
  for(const {kind,x,z,yaw,ground}of places){
   const [w,l]=parkingVehicleSizes[kind],y=ground(x,z);
   colliders.push({type:'box',args:[x,z,w/2,l/2,yaw,y-.16,y+1.9,'hommachi_car']});
  }
 }
 if(!own(718055812)||!own(626177627))return far.finish();
 const level=axis(-367.848)[1]+.095;
 const gate=merchantDisplay([-151.913,-367.848],[-1,0],level);
 workshopCourt(gate);
 far.block(-151.479,level-.341,-367.86,6.781,.682,9.981,'#a9a092','paving');
 const ground=(x,z)=>[x,level,z];
 far.quad(ground(-154.869,-372.85),ground(-154.869,-362.87),ground(-148.088,-362.87),ground(-148.088,-372.85),'#aaa397','paving');
 const corners=[[-151.913,-365.96,.134,2.764],[-151.913,-371.727,.152,.577],[-149.103,-367.95,.134,4.297]];
 for(const [x,z,w,h]of corners)colliders.push({type:'box',args:[x,z,w,h,0,level-.28,level+3.18,'hommachi_yard']});
 const parts=[far.finish(),gate.finish()],merged=mergeGeometries(parts);
 parts.forEach(p=>p.dispose());
 return merged;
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
