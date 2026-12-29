import {merchantDisplay} from './keihan-merchant-display.mjs';

const white='#f5f4ec',metal='#a1a197',frame='#464244',ink='#27282a';

// The 2021 photographs put the Daily fascia between two pairs of white
// strips and the double sliding door in the southern half of its window run.
function bakery(d,lit,bay){
 const w=bay.u1-bay.u0,c=-(bay.u0+bay.u1)/2,front=-bay.recess;
 for(const s of [-1,1]){
  for(const y of [3.237,3.578])lit.block(c+s*(w*.25+.568),y,.141,w*.5-1.001,.126,.067,white);
  d.block(c+s*1.03,3.43,.127,.045,.792,.042,'#272833');
 }
 d.block(c,3.426,.153,1.97,.769,.068,'#373947');
 lit.panel(c,3.435,.19,1.957,.754,'daily');
 const step=w/9;
 for(let j=0;j<9;j++){
  const x=c+(j-4)*step;
  // The opaque panes keep reflections and a suggestion of shelving without
  // opening unmodelled interiors or adding a second translucent render pass.
  const door=j===2||j===3;
  d.panel(x,1.394,front+.045,step,2.54,door?'window':'glass',door?'#bebaaf':'#f2efe2');
  d.panel(x,2.806,front+.048,step,.337,'window','#b6b8a7');
  lit.block(x,2.829,front+.077,step-.146,.023,.036,'#f6f1d8','paper','rail');
  lit.panel(x,2.403,front+.068,step*.71,.036,'paper','#fffbd9');
  lit.panel(x-.155,2.319,front+.069,step*.46,.018,'paper','#f8f0c6');
  if(!door){
   const id=j===0?'bottles':j===8?'cabinet':j===4?'shelf':'groceries';
   lit.panel(x,1.514,front+.079,step-.037,1.25,id,j===5?'#f8f8f5':'#bdc2c1');
   d.panel(x,.662,front+.092,step,1.02,'blinds','#819495');
   d.block(x,1.149,front+.096,step,.038,.032,metal,'paper','rail');
  }else{
   d.block(x,.162,front+.106,step,.071,.061,metal,'paper','rail');
   d.block(x,1.245,front+.097,step,.052,.055,white,'paper','rail');
   d.block(x+(j===2?.38:-.38),1.29,front+.143,.04,.47,.058,metal,'paper','post');
   d.panel(x,1.667,front+.071,.59,.178,j===2?'daily':'blinds','#f8f8f3');
  }
  if(j===0){
   d.panel(x,1.74,front+.135,step*.854,.689,'pastry');
   d.panel(x,.767,front+.139,step*.811,.48,'deli');
  }
  if(j===4||j===1){
   d.panel(x,1.617,front+.128,.46,.30,j===4?'daily':'deli');
   d.panel(x+.16,1.93,front+.128,.317,.254,j===4?'blinds':'pastry');
  }
 }
 for(let i=0;i<=9;i++)d.block(c+(i-4.5)*step,1.57,front+.119,.056,2.94,.11,white,'paper','post');
 for(const y of [.135,2.61,3.013])d.block(c,y,front+.12,w,.066,.125,white,'paper','rail');
 // Suspended seasonal banner, generic bakery goods, no promotion or prices.
 d.block(c-1.81,2.79,front+.186,3.57,.313,.018,'#c74d58','linen','rail');
 d.panel(c-1.613,2.79,front+.207,.846,.255,'pastry');
 d.panel(c-2.678,2.79,front+.207,.718,.232,'daily');
 d.panel(c+2.423,1.836,front+.183,1.13,.735,'pastry');
 d.panel(c+3.501,1.836,front+.183,.94,.735,'deli');
}

function capsules(d,x,y){
 d.panel(x,y+.15,.013,.414,.332,'capsule',x< -2.5?'#f4d6ca':'#ebdffa');
 d.block(x,y-.163,.016,.44,.296,.031,white,'paper','rail');
 d.block(x+.143,y-.098,.039,.039,.10,.022,ink,'paper','post');
 d.block(x-.11,y-.258,.05,.138,.056,.048,ink);
 // Coin dial, metal recess and sloping paddle, at both child and adult height.
 const point=(i,r,z)=>[x-.023+r*Math.cos(i*Math.PI/5),y-.083+r*Math.sin(i*Math.PI/5),z];
 for(let i=0;i<10;i++){
  d.quad(point(i,.103,.034),point(i+1,.103,.034),point(i+1,.076,.065),point(i,.076,.065),'#2d4a77');
  d.triangle([x-.023,y-.083,.069],point(i,.076,.065),point(i+1,.076,.065),'#d8dada');
 }
 d.block(x-.018,y-.082,.080,.121,.033,.037,white);
}

function passage(d,lit,bay){
 const x=-(bay.u0+bay.u1)/2;
 d.block(x,2.852,.033,1.11,.328,.10,white);
 lit.panel(x,2.852,.085,1.07,.309,'mio');
 d.block(x,.087,-bay.recess,2.96,.18,.198,frame,'paper','rail');
 d.panel(x,1.55,-bay.recess+.045,2.83,2.81,'lattice','#736456');
 for(const s of [-1,1]){
  d.block(x+s*.478,1.44,-.73,.069,2.88,.148,frame,'paper','post');
  d.panel(x+s*.866,1.216,-.943,.436,.606,'capsule','#947c72');
 }
 d.panel(x,1.89,-.964,.68,.456,'capsule','#76585d');
 d.panel(x,1.135,-.964,.68,.456,'capsule','#6e7477');
 lit.block(x,2.773,-.405,.963,.033,.213,'#dfddd1','paper','rail');
 // Narrow tiled mullion, a photographed kimono poster and exposed drain.
 for(const p of [-3.55,-11.84]){
  d.block(p,1.48,.054,.083,2.964,.097,'#c8c7b9','paper','post');
  for(const y of [.23,1.39,2.69])d.block(p,y,.057,.101,.044,.111,metal);
 }
 d.panel(-3.355,2.228,.023,.276,.151,'kimono');
 d.panel(-3.355,1.964,.023,.275,.35,'floral','#edcb97');
}

function galleries(d,length){
 for(const y of [3.95,6.5]){
  for(let k=0;k<6;k++){
   const x=-(k+.5)*length/6;
   d.panel(x,y+1.56,-.648,1.81,1.28,k%3===1?'blinds':'window','#b9c3cc');
   d.block(x,y+1.56,-.628,.05,1.36,.077,frame,'paper','post');
   d.block(x,y+2.16,-.541,1.89,.067,.288,frame,'paper','rail');
  }
  for(const x of [-.601,-4.381,-7.26,-10.88]){
   d.block(x,y+1.173,-.343,.566,.571,.341,metal);
   d.panel(x,y+1.173,-.169,.468,.469,'blinds');
  }
  d.block(-length/2,y+.917,-.062,length+.096,.078,.27,'#4a4445','paper','rail');
  d.block(-length/2+.198,y+1.586,-.268,.089,1.464,.114,metal,'paper','post');
 }
 d.block(-length/2,8.856,-.216,length+.12,.293,.814,'#aba396','tile','rail');
}

// The MIO entrance retains the photographed 2021 equipment program. The
// active drink panel is supplied by commerce at the registered shell.
export function mioDisplays(a,n,floor,daily,mio,length){
 const d=merchantDisplay([a[0],a[2]],n,floor),lit=merchantDisplay([a[0],a[2]],n,floor);
 bakery(d,lit,daily);
 passage(d,lit,mio);
 for(const u of [2.15,2.76])for(const y of [.39,1.11])capsules(d,-u,y);
 galleries(d,length);
 return [d.finish(),lit.finish()];
}

// Concealed elevations retain the source footprint and a conservative
// service finish. No new entrance is assumed to be visible from the south.
export function mioReturn(p,q,floor,north){
 const dx=q[0]-p[0],dz=q[2]-p[2],w=Math.hypot(dx,dz);
 const d=merchantDisplay([(p[0]+q[0])/2,(p[2]+q[2])/2],[dz/w,-dx/w],floor);
 d.block(0,.09,.074,w,.563,.141,'#827e73','tile','rail');
 d.block(0,8.825,.065,w+.18,.293,.236,'#aba396','tile','rail');
 for(const side of [-1,1]){
  const x=side*(w/2-.33);
  d.block(x,4.301,.141,.118,8.949,.139,metal,'paper','post');
  for(let i=0;i<5;i++)d.block(x,i*1.94+.57,.141,.164,.061,.159,frame);
 }
 for(const y of [3.406,5.973,8.378]){
  d.block(0,y,.084,w,.089,.098,frame,'paper','rail');
  for(let j=0;j<3;j++){
   const x=(j-1)*w*.32;
   d.block(x,y-.538,.119,1.31,.706,.105,ink);
   d.panel(x,y-.538,.176,1.194,.596,north?'window':'blinds','#98a5a3');
  }
 }
 return d.finish();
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
