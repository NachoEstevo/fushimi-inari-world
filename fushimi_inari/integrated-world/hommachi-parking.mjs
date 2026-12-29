// Separate pay lot on the east side of Hommachi, north of the crossing.
// Distances inside way/1325613474 are inferred from the approach on foot.
const steel='#929a9d',casework='#ada296',cream='#dedacc',charcoal='#363f47',white='#fff';
const west=-Math.PI/2;

function pylon(p,y){
 const x=-152.457,z=-10.405;
 const at=(h,u=0,v=0)=>[x+u,y+h,z+v];
 p.box(...at(.037),.343,.16,.343,'#969488');
 p.beam(at(.09),at(4.226),.069,steel,8,true);
 for(const h of [.307,1.945,2.611,3.906]){
  p.beam(at(h),at(h+.053),.086,'#686e72',8,true);
  if(h>2)p.beam(at(h),at(h,-.187),.044,steel,6);
 }
 p.box(...at(3.285,-.531),.87,1.925,.184,steel);
 p.box(...at(3.285,-.531),.848,1.884,.217,'#d4d7d6');
 for(const s of [-1,1])p.panel(...at(3.285,-.531,.113*s),.844,1.842,'npc',white,s===1?0:Math.PI);
 p.beam(at(4.22),at(4.36,-.62),.027,steel,5,true);
 p.box(...at(4.324,-.528,.132),.089,.06,.365,charcoal);
 p.box(...at(4.322,-.528,.294),.114,.068,.09,steel);

 // Flared sandwich board, visible on the approach from the JR station.
 const a=-153.089,b=-9.686;
 p.box(a,y+.061,b,.827,.151,.53,'#284688');
 p.box(a,y+.153,b,.731,.082,.388,'#496cc2');
 for(const s of [-1,1]){
  const corner=(u,h)=>[a+s*u*(.32-.077*h),y+h,b+s*(.15-.093*h)];
  p.quad(corner(-1,.182),corner(1,.182),corner(1,1.107),corner(-1,1.107),white,s>0?'entry':'park',1,1);
  for(const d of [-1,1])p.beam(corner(d,.202),corner(d,1.088),.026,'#eccc66');
 }
 p.box(a,y+1.103,b,.506,.044,.125,'#f0cc67');
}

function payStation(p,x,y,z){
 // Local +u faces south along the cabinet. Its controls face the street.
 const point=(u,h,v)=>[x-v,y+h,z+u];
 const box=(u,h,v,w,t,d,color)=>p.box(...point(u,h,v),d,t,w,color);
 box(0,-.069,0,.761,.176,.734,'#bec1ba');
 box(0,.044,0,.614,.081,.572,'#726b61');
 box(0,.847,0,.594,1.585,.541,casework);
 box(0,1.642,0,.61,.048,.568,'#7c766f');
 box(0,1.655,.024,.559,.048,.537,'#bdb2a5');
 box(-.056,1.279,.304,.414,.537,.089,charcoal);
 p.panel(...point(-.056,1.268,.355),.403,.482,'keypad',white,west);
 box(-.058,1.567,.347,.443,.032,.163,'#6a645a');
 box(.208,1.175,.289,.111,.263,.083,steel);
 for(const h of [1.209,1.24,1.271])box(.21,h,.339,.077,.014,.022,charcoal);
 box(.2,1.106,.339,.062,.028,.018,'#c97061');
 box(-.041,.862,.317,.466,.115,.115,'#776e66');
 box(-.041,.853,.377,.399,.045,.017,'#141d25');
 p.panel(...point(.034,.558,.272),.441,.365,'instructions',white,west);
 p.panel(x,y+1.36,z+.301,.408,.337,'instructions');
 box(0,.337,.28,.493,.041,.037,'#666566');
 for(let j=0;j<5;j++)box(.296,.149+j*.025,-.08,.01,.01,.244,'#595454');
}

function shelter(p,y){
 const z=-11.337;
 // A bowed polycarbonate roof in short folds with aluminium returns,
 // braces on the rear post, and one strip along the front edge.
 const at=(k,v)=>[-152.599-.211*k,y+2.107+.106*Math.sin(.68*k)-.011*k,z+v];
 for(const d of [-1,1]){
  p.beam([-152.611,y-.11,z+d*.583],at(0,d*.583),.055,steel,6);
  p.beam([-152.629,y+1.596,z+d*.583],at(3,d*.583),.029,steel,5);
  for(let j=0;j<5;j++)p.beam(at(j,d*.647),at(j+1,d*.647),.035,steel,6);
 }
 for(let j=0;j<5;j++)p.quad(at(j,-.641),at(j,.641),at(j+1,.641),at(j+1,-.641),j%2?'#b8c6bb':'#bbcabf');
 for(const j of [0,5])p.beam(at(j,-.65),at(j,.65),.039,'#757f83',6,true);
 const [x,h]=at(4.13,0);
 p.box(x,h-.061,z,.124,.053,.963,charcoal);
 p.quad([x-.054,h-.094,z-.45],[x+.054,h-.094,z-.45],[x+.054,h-.094,z+.45],[x-.054,h-.094,z+.45],white,'lamp');
}

function backWall(p,ground,solids){
 const x=-153.373,z=-13.672,at=(u,dy,t=0)=>{
  const a=x+u,b=z-u*.01+t;
  return [a,ground(a,b)+dy,b];
 };
 for(let j=0;j<19;j++){
  const a=j*1.61,b=a+1.61;
  for(const d of [-1,1])p.quad(at(a,-.086,d*.065),at(b,-.086,d*.065),at(b,.563,d*.065),at(a,.563,d*.065),white,'blocks',.42,.85);
  p.beam(at(a,.564),at(b,.564),.109,'#898780',4);
  if(j%3===0){
   const [u,h,v]=at(a+.416,0,.16);
   p.beam([u,h-.036,v],[u,h+.78,v],.053,'#eab239',6,true);
   p.beam([u,h+.601,v],[u,h+.663,v],.054,cream,6);
  }
 }
 const [a,y,b]=at(15.29,0);
 solids.push({type:'box',args:[a,b,15.31,.099,.01,y-.81,y+1.27,'npc_back_wall']});
 const [u,h,v]=at(2.58,0,.081);
 for(const d of [-1,1])p.box(u+d*.978,h+1.204,v,.069,2.473,.067,steel);
 p.box(u,h+1.897,v,2.537,1.21,.088,'#686f74');
 p.panel(u,h+1.897,v+.049,2.518,1.194,'tariff');
 p.panel(u,h+1.897,v-.047,2.518,1.194,'metal','#e7e5df',Math.PI);
}

export function coinLot(p,paint,ground,solids){
 const x=-153.10,z=-12.646,y=ground(x,z)+.079;
 p.box(x,y-.068,z,.858,.136,1.144,'#e0dcca');
 const level=ground(x,-11.337)+.074;
 pylon(p,ground(x,-10.405));payStation(p,x,level,-11.337);shelter(p,level);
 solids.push({type:'box',args:[-152.887,-10.667,.58,1.195,0,level-.17,level+2.04,'npc_pay_station']});
 backWall(p,ground,solids);
 const left=-152.297,right=-152.19;
 for(let j=0;j<6;j++){
  const line=(u,k)=>[u,ground(u,-13.493+k)+.013,-13.493+k];
  paint.quad(line(left,j),line(right,j),line(right,j+1),line(left,j+1),'#eda55a');
  if(j===5)paint.quad(line(left,j+1),line(right,j+1),line(right-.561,j+1.539),line(left-.561,j+1.539),'#eda55a');
 }
 return {id:'hommachi-npc-vending',position:[x,y,z],yaw:west,existingCollider:false,color:'#14399c'};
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
