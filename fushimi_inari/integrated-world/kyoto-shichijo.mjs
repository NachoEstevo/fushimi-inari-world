import {bridgeZ,deckElevation} from './kyoto-central.mjs';

const bronze='#354a43',stone='#a49c8d',soot='#635e54',copper='#6a8071';
const start=-539.46,span=16.4;
const surface=(x,d=0,h=0)=>[x,deckElevation(x,bridgeZ(x))+h,bridgeZ(x)+d];

// Chamfer the upstream and downstream faces. The tide mark follows the
// river, independent of the road crown nearly five metres above it.
function cutwater(p,x,y,z,s){
 const water=28.2-(z+s*9.3+2466)*.0034;
 const section=(u,h,r)=>[x+u*r,h,z+s*(9.17+(.84-Math.abs(u))*.56*r)];
 const top=y-1.76;
 for(const d of [-1,1]){
  const a=.83*d;
  p.quad(section(0,water-.12,1.2),section(a,water-.12,1.2),
   section(a,water+.22,1.2),section(0,water+.22,1.2),'#585b50','grit',.52);
  p.quad(section(0,water+.22,1.2),section(a,water+.22,1.2),
   section(a,water+.34,1),section(0,water+.34,1),'#918b78');
  p.quad(section(0,water+.34,1),section(a,water+.34,1),
   section(a,top,1),section(0,top,1),'#b4ad9a','masonry',.58,.89);
  p.tri(section(0,top,1),section(a,top,1),[x,top,z+s*9.17],'#9f9789');
 }
}

function abutment(p,x,y,z,walk){
 // The outer arch sits over a footpath. Bleach its lining and pick out
 // the conduit, caged lights and a narrow damp course at the pier foot.
 for(const side of [-1,1]){
  const at=(d,h)=>[x+.0061*d+side*.608,h,z+d];
  for(let j=0;j<8;j++){
   const a=-8.48+j*2.12,b=a+2.12;
   const base=walk?29.14:28.2;
   p.quad(at(a,base-.11),at(b,base-.11),at(b,base+.22),at(a,base+.22),'#646757','grit',.57);
   p.quad(at(a,base+.22),at(b,base+.22),at(b,y-2.24),at(a,y-2.24),
    walk?'#dfd9c8':'#8b8c82',walk?'masonry':'grit',.73);
  }
 }
 if(!walk)return;
 const u=x-.706;
 p.beam([u,30.62,z-8.53],[u,30.62,z+8.52],.028,bronze,5);
 for(const d of [-6.32,0,6.32]){
  const v=z+d;
  p.box(u,30.42,v,.146,.266,.758,'#637165');
  p.panel(u-.079,30.42,v,.64,.161,'lamp','#fff',-Math.PI/2);
  for(const t of [-.24,0,.24])p.box(u-.084,30.42,v+t,.019,.212,.018,bronze);
  p.beam([u,30.51,v],[u,30.65,v],.062,bronze);
 }
}

// Five 15.2 m openings with a rise of 1.5 m. Sweep the concrete soffits
// under the deck, then carry the spandrel faces up to the cornice.
function arches(p){
 for(let i=0;i<=5;i++){
  const x=start+span*i,[,y,z]=surface(x);
  p.box(x,y-3.37,z,1.2,5.39,17.64,stone,.0061);
  abutment(p,x,y,z,i===5);
  for(const s of [-1,1]){
   p.box(x,y-3.81,z+s*8.78,1.61,4.49,.86,'#8c8373');
   p.box(x,y-1.64,z+s*8.74,1.83,.26,1.14,'#b6b0a1');
   cutwater(p,x,y,z,s);
  }
  if(i===5)break;
  for(let j=0;j<16;j++){
   const at=(k,d,h)=>surface(x+.6+k*15.2/16,d,h??(-.82-1.5*((k-8)/8)**2));
   const bays=i===4?7:1;
   for(let k=0;k<bays;k++){
    const a=-8.71+k*17.42/bays,b=a+17.42/bays;
    const tone=i===4?(k%2?'#b2b3a6':'#bdbfb3'):'#77766e';
    p.quad(at(j,a),at(j+1,a),at(j+1,b),at(j,b),tone,'grit',.81);
    if(i===4&&k>0){
     const pt=(s,d)=>{const q=at(s,d);q[1]-=.009;return q;};
     p.quad(pt(j,a),pt(j+1,a),pt(j+1,a+.024),pt(j,a+.024),soot);
    }
   }
   for(const s of [-1,1]){
    const d=8.71*s,b=8.74*s;
    const h=t=>-.82-1.5*((t-8)/8)**2+.34;
    p.quad(at(j,d),at(j+1,d),at(j+1,d,-.23),at(j,d,-.23),stone,'grit',.91,.72);
    p.quad(at(j,b),at(j+1,b),at(j+1,b,h(j+1)),at(j,b,h(j)),j%3?'#d5c9b6':'#c9c0b2','grit');
    const shadow=8.724*s;
    p.quad(at(j,shadow,-.48),at(j+1,shadow,-.48),at(j+1,shadow,-.36),at(j,shadow,-.36),soot,'paper',1,.5);
   }
  }
 }
}

// The cast panels carry a radial arrow-wheel motif. Flat arrowheads and
// fletching keep all 60 panels, both faces and the lanterns in a single mesh.
function railing(p,s){
 const d=s*8.72;
 for(let i=0;i<=30;i++){
  const x=start+82*i/30,[,y,z]=surface(x,d);
  const end=i===0||i===30,main=i%6===0;
  const w=end?.72:main?.42:.16,h=end?1.67:main?1.29:1.13;
  p.box(x,y+h*.5,z,w,h,w,main?stone:bronze);
  p.box(x,y+h,z,w+.115,.13,w+.115,main?'#c5b9a3':copper);
  if(end){
   p.box(x,y+h+.13,z,w-.11,.15,w-.11,'#b4a58d');
   p.box(x,y+h+.26,z,w-.28,.14,w-.28,'#9c917e');
   p.panel(x,y+.91,z-s*(w*.5+.01),.59,.19,s>0?'stone':'name','#fff',s>0?Math.PI:0);
  }
  if(main){
   p.box(x,y+h+.39,z,.24,.56,.24,bronze);
   p.box(x,y+h+1.37,z,.146,1.66,.146,copper);
   p.box(x,y+h+2.14,z,.47,.114,.47,bronze);
   for(let j=0;j<4;j++){
    const a=j*Math.PI*.5;
    p.panel(x+Math.sin(a)*.163,y+h+2.48,z+Math.cos(a)*.163,.30,.58,'lamp','#fff',a);
    p.box(x+Math.sign(Math.sin(a+.6))*.17,y+h+2.48,z+Math.sign(Math.cos(a+.6))*.17,.028,.64,.028,bronze);
   }
   p.box(x,y+h+2.82,z,.51,.11,.51,bronze);
   p.box(x,y+h+2.91,z,.35,.095,.35,copper);
   p.box(x,y+h+3.01,z,.13,.13,.13,bronze);
  }
  if(i===30)break;
  const u=x+82/30;
  for(const h of [.29,1.13])p.beam(surface(x,d,h),surface(u,d,h),.063,bronze,6);
  const cx=(x+u)/2;
  for(const side of [-1,1]){
   for(let j=1;j<5;j++){
    const v=cx+side*(.32+.18*j);
    p.quad(surface(v-.013,d,.28),surface(v+.013,d,.28),surface(v+.013,d,1.12),surface(v-.013,d,1.12),bronze);
   }
  }
  for(let j=0;j<12;j++){
   const q=(a,r,b=0)=>surface(cx+Math.cos(a)*r+Math.sin(a)*b,d,.71+Math.sin(a)*r-Math.cos(a)*b);
   const a=j*Math.PI/6,b=a+Math.PI/6;
   p.quad(q(a,.39),q(b,.39),q(b,.43),q(a,.43),copper);
   p.quad(q(a,0,-.022),q(a,.38,-.018),q(a,.38,.018),q(a,0,.022),bronze);
   p.tri(q(a,.37),q(a,.21,.065),q(a,.21,-.064),bronze);
  }
 }
}

export function shichijoBridge(p,cover){
 // The rain mask ends below the road crown. A walker on either upper
 // pavement is exposed even when directly above a sheltered walker.
 cover?.push({id:'shichijo-bridge',floor:27.7,roofY:31.91,points:[
  surface(-540.43,-8.71),surface(-456.49,-8.71),surface(-456.49,8.71),surface(-540.43,8.71)
 ]});
 arches(p);
 for(let j=0;j<42;j++){
  const x=-540.43+83.94*j/42,u=-540.43+83.94*(j+1)/42;
  function strip(a,b,h,tint,h2=h,end=u){
   p.quad(surface(x,a,h),surface(end,a,h),surface(end,b,h2),surface(x,b,h2),tint);
  }
  strip(-6.42,6.42,-.045,'#71787b');
  strip(-.065,.065,-.022,'#ecc261');
  for(const s of [-1,1]){
   strip(s*6.32,s*8.99,.086,j%2?'#c3b9a6':'#c5bbaa');
   strip(s*6.32,s*6.32,-.14,'#968f85',.086);
   strip(s*6.32,s*6.53,.098,'#e0d9c9');
   strip(s*8.63,s*9.12,.17,'#c8bfaf');
   strip(s*9.04,s*9.04,-.39,stone,.17);
   strip(s*9.12,s*9.12,.063,'#ccc0ad',.17);
   strip(s*9.04,s*9.12,.063,soot);
   strip(s*9.055,s*9.055,-.36,'#867f71',-.31);
   strip(s*8.70,s*9.04,-.39,soot);
   strip(s*5.94,s*6.08,-.02,'#ede8df');
   if(j%3===1)strip(s*3.05,s*3.18,-.02,'#efeee2');
  }
 }
 for(const s of [-1,1])railing(p,s);
}

const portals=[
 // PLATEAU envelopes at the four corners of Kawabata and Shichijō.
 // Exit numbers run around the crossing clockwise from the river stairs.
 [-442.88,-2437.11,-1,4.08,12.58,1],[-417.92,-2439.88,-1,3.77,13.7,4],
 [-447.12,-2491.03,1,4.38,11.96,2],[-424.45,-2493.7,1,4.69,14.1,3]
];

// Opaque glazing, with the sky lightening toward the crown. Each seam of
// the bent metal ribs follows the same section as the glass beneath it.
function canopy(p,at,w,l){
 const steps=12,bays=Math.round(l/1.68),r=w*.5-.19;
 function point(j,v,h=0){
  const a=(j/steps-.5)*Math.PI;
  return at(Math.sin(a)*(r+h),1.03+Math.cos(a)*(2.39+h),v);
 }
 const light=['#5d817c','#8eb0a7','#c4d3c5','#d4e0d5','#deece8','#bfd2cf'];
 for(let j=0;j<steps;j++){
  const i=Math.min(j,steps-j-1),tint=light[i];
  p.quad(point(j,.18),point(j,l-.18),point(j+1,l-.18),point(j+1,.18),tint,'paper',i===j?.82:1,i===j?1:.82);
  if(!(j%2))p.quad(point(j,.18,.017),point(j,l-.18,.017),point(j+.095,l-.18,.017),point(j+.095,.18,.017),copper);
  for(let k=0;k<=bays;k++){
   const v=.18+(l-.36)*k/bays,edge=k===0||k===bays,rise=edge?.059:.024;
   p.quad(point(j,v-.042,rise),point(j+1,v-.042,rise),point(j+1,v+.042,rise),point(j,v+.042,rise),edge?bronze:'#627973');
   if(edge){
    const a=v+(k===0?-.042:.042);
    p.quad(point(j,a,-.08),point(j+1,a,-.08),point(j+1,a,rise),point(j,a,rise),bronze);
   }
  }
  p.tri(point(j,l-.17),point(j+1,l-.17),at(0,1,l-.17),'#50655f');
 }
}

function exitNumber(p,at,n){
 if(n===1){
  p.quad(at(-1.579,3.756,-.248),at(-1.489,3.687,-.248),at(-1.489,3.644,-.248),at(-1.579,3.714,-.248),'#fff','lamp');
  p.quad(at(-1.565,3.396,-.248),at(-1.385,3.396,-.248),at(-1.385,3.43,-.248),at(-1.565,3.43,-.248),'#fff','lamp');
 }
 const lines=[[-1,1,1,1],[1,1,1,0],[1,0,1,-1],[-1,-1,1,-1],[-1,0,-1,-1],[-1,1,-1,0],[-1,0,1,0]];
 for(const key of ['','12','01643','01623','5612'][n]){
  const [a,b,c,d]=lines[key];
  const x=-1.49+(n===1?-.072:0),y=3.57;
  const pt=(u,v)=>at(x+(u<0?a:c)*.085+u*.019,y+(v<0?d:b)*.154+v*.019,-.247);
  p.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),'#fff','lamp');
 }
}

export function shichijoEntrances(p,ground,block){
 for(const [x,z,s,w,l,n] of portals){
  const y=ground(x,z)+.08,front=z+s*l*.5,angle=s===1?0:Math.PI;
  const at=(u,h,v)=>[x+s*u,y+h,front-s*v];
  const box=(u,h,v,a,b,d,tint)=>p.box(...at(u,h,v),a,b,d,tint);
  const panel=(u,h,v,a,b,id)=>p.panel(...at(u,h,v),a,b,id,'#fff',angle);
  block(x,z,w-.32,l-.2);
  // A dark stairwell with converging handrails. The portals occupy the
  // surveyed footprint and stay closed below the sidewalk.
  box(0,.061,l*.5,w-.4,.124,l-.21,'#171e20');
  canopy(p,at,w,l);
  for(const sign of [-1,1]){
   const u=sign*(w*.5-.19);
   box(u,.37,l/2,.3,1.12,l-.15,'#b5aea0');
   box(u,.99,l/2,.35,.128,l-.1,'#dfd7bf');
   box(u,.17,l/2,.33,.31,l-.14,'#756e60');
   for(let i=0;i<6;i++){
    const v=.14+(l-.28)*i/6;
    const a=u+.153*sign;
    p.quad(at(a,.33,v),at(a,.33,v+(l-.28)/6-.018),at(a,.92,v+(l-.28)/6-.018),at(a,.92,v),'#d8d0bc','grit',.75);
   }
   p.beam(at(u*.8,1.03,.16),at(u*.8,.16,3.97),.043,'#d9d1bb',6);
   p.beam(at(u*.8,.16,.17),at(u*.8,1.035,.17),.039,copper,5);
   box(sign*1.4,1.68,.19,.13,3.27,.19,bronze);
   box(sign*1.4,1.05,.12,.176,.56,.133,'#978f7b');
   panel(sign*1.4,1.14,.047,.124,.149,'lamp');
   const board=sign*(w*.5-.61);
   box(board,1.43,2.84,.097,1.29,.868,bronze);
   p.panel(...at(board-sign*.053,1.43,2.84),.785,1.11,'directory','#fff',-sign*s*Math.PI/2);
  }
  for(const v of [2.11,5.67,9.23]){
   box(0,2.79,v,1.39,.074,.169,bronze);
   for(const u of [-.491,.491])box(u,3.03,v,.025,.55,.028,copper);
   p.quad(at(-.66,2.747,v-.071),at(.66,2.747,v-.071),at(.66,2.747,v+.071),at(-.66,2.747,v+.071),'#fff','lamp');
  }
  for(let k=0;k<10;k++){
   const v=.36+k*.348;
   p.quad(at(-1.22,.145,v),at(1.22,.145,v),at(1.22,.145,v+.045),at(-1.22,.145,v+.045),k%3?'#6f736e':'#aeaa8e');
  }
  const h=ground(x,front+s*1.33)-y+.126;
  for(let j=-3;j<=3;j++){
   const a=j*.326;
   p.quad(at(a-.161,h,-1.49),at(a+.161,h,-1.49),at(a+.161,h,-1.17),at(a-.161,h,-1.17),'#fff','tactile');
  }
  box(0,.56,l-.18,w-.36,1.14,.18,'#263332');
  box(0,2.85,.061,3.05,.858,.27,bronze);
  panel(0,2.855,-.082,2.89,.744,'shichijo');
  box(0,3.31,.04,3.27,.08,.43,'#90a095');
  box(0,2.397,.046,2.93,.054,.32,'#52655c');
  p.quad(at(-1.29,2.36,-.04),at(1.29,2.36,-.04),at(1.29,2.36,.135),at(-1.29,2.36,.135),'#fff','lamp');
  box(-1.49,3.915,-.096,.75,1.236,.284,'#273432');
  panel(-1.49,4.14,-.246,.693,.693,'kh');
  exitNumber(p,at,n);
  panel(.27,1.57,l-.25,1.04,1.478,'directory');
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
