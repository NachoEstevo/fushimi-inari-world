import {turnedBands} from './peak-worship.mjs';

// Local sections are [height, fore/aft centre, width radius, depth
// radius]. The muzzle, jaw, shoulder and haunches have different axes.
function sections(face,x,z,rows,n){
 const point=([y,v,w,d],i)=>[x+Math.sin(i*2*Math.PI/n)*w,y,z+v-Math.cos(i*2*Math.PI/n)*d];
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  for(let i=0;i<n;i++){
   const vertices=[point(a,i),point(b,i)];
   if(b[2])vertices.push(point(b,i+1));
   if(a[2])vertices.push(point(a,i+1));
   face(vertices,a[4],.975+.024*Math.sin(i*7+j));
  }
 }
}

export function roundedStone(face,x,y,z,w,h,d,tint,n=6){
 sections(face,x,z,[[y-h,0,0,0,tint],[y-h*.46,0,w*.86,d*.86,tint],[y+h*.28,0,w,d,tint],
  [y+h*.78,0,w*.636,d*.636,tint],[y+h,0,0,0]],n);
}

function frog(out,u,y,v,size,ceramic=false,small=false){
 const face=(points,t,shade)=>out(points.map(([x,h,z])=>[u+x*size,y+h*size,v+z*size]),t,shade);
 const stone=ceramic?0xa7653e:0x706958,light=ceramic?0xd6996d:0x8d856f;
 const chest=ceramic?0xdbbc95:0x948b73,dark=ceramic?0x513328:0x514c40;
 const n=small?7:17;
 sections(face,0,0,[[0,.077,.232,.238,dark],[.093,.089,.307,.294,stone],[.283,.075,.342,.328,stone],
  [.487,.022,.307,.31,light],[.612,-.012,.273,.25,stone],[.714,-.019,.139,.194,stone],[.736,-.064,0,0]],n);
 sections(face,0,0,[[.261,-.154,.131,.13,chest],[.417,-.178,.228,.169,chest],
  [.53,-.213,.306,.263,0x261e19],[.547,-.213,.312,.269,light],
  [.61,-.201,.286,.239,stone],[.669,-.166,.272,.208,stone],[.729,-.126,.226,.163,light],[.76,-.129,.12,.104,stone],[.771,-.109,0,0]],n);
 for(const s of [-1,1]){
  const k=s*.218;
  if(!small){
   // Folded thigh, broad ankle, splayed toes and a braced foreleg.
   roundedStone(face,.291*s,.198,.201,.149,.185,.222,stone,8);
   roundedStone(face,.301*s,.059,.121,.117,.076,.244,dark);
   roundedStone(face,k,.056,-.26,.102,.068,.13,stone);
   for(let i=-1;i<=1;i++)roundedStone(face,k+.038*i,.034,-.364+.021*i*s,.022,.03,.054,light,4);
   sections(face,s*.25,0,[[.044,-.231,.049,.071,dark],[.21,-.158,.08,.085,stone],
    [.311,-.151,.074,.084,light],[.386,-.106,.054,.074,stone],[.445,-.121,0,0]],7);
  }else roundedStone(face,.29*s,.136,.16,.165,.157,.201,stone,5);
  roundedStone(face,k,.682,-.213,.103,.119,.117,light,small?5:9);
  roundedStone(face,s*.245,.707,-.283,.063,.069,.048,ceramic?0x291b16:dark,small?5:8);
  if(!small){
   roundedStone(face,s*.249,.722,-.318,.046,.049,.022,ceramic?0x271914:stone,8);
   roundedStone(face,s*.067,.59,-.444,.013,.011,.014,dark,5);
  }
 }
 // Both stone guardians have folded red cloths in the summer photos.
 const point=(i,t)=>[(i-3)*(.048+.018*t),.443-t*(.388+.009*Math.cos(i)),-.361-t*.027+(i%2?.013:0)+.007*(i-3)**2];
 for(let i=0;i<6;i++)face([point(i,1),point(i+1,1),point(i+1,0),point(i,0)],i%2?0xb62e24:0xe34831);
 for(const s of [-1,1]){
  const k=s<0?0:6;
  face([point(k,0),point(k,.11),[s*.308,.455,-.013],[s*.306,.494,-.013]],0xbd3020);
 }
}

function guardian(d,u,v){
 const y=d.ground(u,v);
 const {face,box}=d;
 d.barrierBox(u,v,.926,.515,y-.192,y+1.796);
 box(u,y-.118,v,.985,.493,1.079,0xaca896);
 box(u,y+.46,v,.71,.709,.799,0x70685a);
 box(u,y+.164,v,.804,.106,.887,0x575345);
 box(u,y+.748,v,.829,.14,.93,0x514c42);
 box(u,y+.812,v,.788,.058,.885,0x7c7664);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const x=u+s*.27,z=v+t*.33;
   roundedStone(face,x,y+.31,z,.134,.133,.124,0x6e6755);
   roundedStone(face,x,y+.354,z,.087,.099,.1,0x837860);
  }
  box(u+s*.273,y+.456,v-.409,.104,.421,.054,0x756d57);
  for(let j=0;j<4;j++)roundedStone(face,u+s*(.053+j*.058),y+.54+.096*Math.sin(j*.97),v-.396,.059,.067,.063,0x948974);
 }
 for(const h of [.207,.659])box(u,y+h,v,.774,.037,.855,0x94866d);
 roundedStone(face,u,y+.449,v-.429,.113,.137,.053,0x534f40);
 roundedStone(face,u,y+.459,v-.445,.081,.093,.049,0x8d8067);
 const foot=y+.836;
 frog(face,u,foot,v,.974);
 for(const s of [-1,1])frog(face,u+s*.126,foot+.556,v+.124,.293,false,true);
}

function offering(d){
 const u=-.052,v=-2.308,y=d.ground(u,v);
 const {face,box}=d;
 box(u,y+.182,v-.103,.314,.843,.517,0x938a78);
 box(u,y+.567,v-.138,.401,.059,.613,0xc5bda8);
 box(u,y+.725,v,.401,.263,.339,0xbab5a3);
 const lip=v-.174;
 d.letter('frog',[[u-.195,y+.609,lip],[u+.195,y+.609,lip],[u+.195,y+.835,lip],[u-.195,y+.835,lip]]);
 frog(face,u,y+.854,v,.378,true);
 turnedBands(face,u,v-.309,[[y+.594,.058,0x6c5334],[y+.68,.073,0xe4b773],
  [y+.684,.062,0x271c13],[y+.649,.059,0x342317],[y+.649,0]],12);
 d.barrierBox(u,v-.138,.403,.307,y-.243,y+1.206);
 return [u,y+.806,v];
}

function basin(d){
 const {face,box}=d,u=-4.57,v=-2.61,y=d.ground(u,v);
 box(u,y+.063,v,1.29,.684,1.071,0x837e6d);
 box(u,y+.42,v,1.536,.238,1.223,0x736e5f);
 for(const s of [-1,1]){
  box(u+s*.69,y+.571,v,.163,.249,1.223,0x8f8976);
  box(u,y+.574,v+s*.534,1.224,.248,.153,0x988f79);
 }
 box(u,y+.602,v,1.244,.08,.911,0x396450);
 box(u,y+.716,v+.503,.601,.124,.412,0x777162);
 frog(face,u,y+.774,v+.437,.559,true);
 box(u,y+.709,v-.256,1.743,.071,.081,0x8d9556);
 for(const s of [-1,1]){
  const x=u+.249*s;
  box(x,y+.721,v-.419,.031,.029,.536,0xd8ba76);
  turnedBands(face,x,v-.173,[[y+.716,.071,0xdcc384],[y+.797,.073,0xf6df9f],[y+.799,.056,0x95734e],[y+.748,0]],8);
  for(let i=0;i<6;i++){
   const a=i*2.399,x=u+s*.38+Math.sin(a)*.104,z=v+.134+Math.cos(a)*.119;
   roundedStone(face,x,y+.687,z,.078,.061,.077,i%2?0xa082b8:0x858ac0,5);
  }
 }
}

export function suehiroFrogs(d){
 // Keep the paired bases a half-step down from the gate sleeves.
 guardian(d,-1.63,-1.164);guardian(d,1.74,-1.057);
 basin(d);
 return offering(d);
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
