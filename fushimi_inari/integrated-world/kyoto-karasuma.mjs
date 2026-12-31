import {taxi} from './kyoto-cab.mjs';
import {porta} from './kyoto-porta.mjs';
export {taxi};

// Karasuma forecourt. Station paving, taxi ranks, and bus shelters are
// independent of the roof parcels above them. All sizes in metres.
const green='#405e52',pale='#b7c6b1',dark='#243238',metal='#717977',ivory='#dbdad1';

export function cityBus(p,x,y,z,angle=0){
 const sin=Math.sin(angle),cos=Math.cos(angle);
 const pt=(u,h,v)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u];
 const box=(u,h,v,a,b,d,c)=>p.box(...pt(u,h,v),a,b,d,c,angle);
 for(const [h,w,d,c]of [[.035,9.74,2.29,'#454642'],[.128,9.38,2.3,'#353636']])box(0,h,0,w,.02,d,c);
 box(0,1.23,0,10.42,1.62,2.45,pale);
 box(0,2.13,0,10.32,1.13,2.41,dark);
 box(0,2.82,0,10.25,.32,2.41,pale);
 box(.15,3.12,.04,4.33,.36,1.99,ivory);
 box(1.52,3.32,.05,1.13,.06,1.74,metal);
 for(const s of [-1,1]){
  for(const u of [-3.21,2.97]){
   const a=pt(u,.505,s*.985),b=pt(u,.505,s*1.256);
   p.beam(a,b,.52,'#232424',12,true);
   p.beam(b,pt(u,.505,s*1.27),.307,metal,10,true);
   p.beam(pt(u,.505,s*1.279),pt(u,.505,s*1.31),.161,'#394443',8,true);
  }
  box(0,.93,1.238*s,10.42,.16,.028,green);
  box(0,1.38,1.237*s,10.42,.052,.025,green);
  for(let i=0;i<8;i++){
   const a=-4.51+i*1.277;
   box(a,2.09,1.228*s,1.15,.99,.04,i%3?'#34464e':'#41555d');
   box(a,2.33,1.254*s,1.13,.025,.022,'#1b2629');
   if(s>0||i!==3&&i!==4&&i!==7){
    const yaw=angle+(s<0?Math.PI:0);
    p.panel(...pt(a,2.44,1.256*s),1.079,.153,'beacon','#958e6c',yaw);
    p.panel(...pt(a,1.94,1.257*s),1.038,.68,'beacon',i%3?'#514f41':'#565c53',yaw);
   }
  }
  box(s*5.22,1.98,0,.052,1.31,2.29,'#2b3f47');
  box(s*5.22,.68,0,.077,.36,2.34,green);
  for(const side of [-1,1]){
   box(s*5.28,.78,.83*side,.048,.23,.41,'#33352f');
   p.panel(...pt(s*5.309,.78,.83*side),.362,.183,'beacon',s>0?'#fff1ca':'#ff3622',angle+s*Math.PI/2);
  }
  box(s*5.275,.71,0,.04,.194,.37,'#204939');
 }
 for(const u of [4.4,.1]){
  box(u,1.55,-1.249,1.29,2.3,.09,dark);
  for(const v of [-.315,.315])box(u+v,1.62,-1.298,.54,1.85,.025,'#395058');
 }
 box(4.92,2.49,1.42,.16,.44,.17,'#232629');
 box(4.92,2.74,1.32,.08,.07,.48,metal);
 for(const s of [-1,1])p.panel(...pt(s*5.26,2.73,0),1.09,.36,'bus','#fff',angle+s*Math.PI/2);
 p.panel(...pt(-1.22,1.15,1.251),1.01,.33,'kyoto','#fff',angle);
 p.panel(...pt(-4.34,.92,-1.262),1.09,.77,'vent','#fff',angle+Math.PI);
}

// Open cantilevered canopy. The central zebra crossings and tactile strip
// are kept free of posts, timetables, waiting vehicles and planters.
export function shelter(p,x,z,length,ground,block,cover,sign='bus',district='karasuma',print=sign){
 const n=Math.floor(length/6.5),y=ground(x,z);
 cover.push({id:district+'-'+sign+'-'+Math.abs(x),floor:y,roofY:y+3.35,points:
  [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*length/2,0,z+b*2.14])});
 p.box(x,y+3.45,z,length,.19,4.28,ivory);
 p.box(x,y+3.58,z,length+.18,.11,4.35,'#657172');
 p.box(x,y+3.29,z-1.97,length,.18,.21,green);
 p.box(x,y+3.29,z+1.97,length,.18,.21,green);
 for(let j=0;j<=n;j++){
  const u=x+(j/n-.5)*(length-1.33);
  block(u,z,.26,.39);
  p.box(u,y+1.57,z,.2,3.64,.29,metal);
  p.box(u,y+3.2,z,.17,.18,4.16,metal);
  for(const s of [-1,1])p.beam([u,y+2.27,z],[u,y+3.31,z+s*1.29],.061,green);
  if(j%3===0){
   p.box(u+.51,y+1.48,z,.89,1.34,.19,'#484e47');
   const schedule=sign==='taxi'?'directory':'timetable';
   // Hang Hachijō signs from the street fascia, out of the diagonal braces.
   const at=district==='hachijo'?z+(z< -1880?1.97:-1.97):z;
   p.box(u,y+2.88,at,2.27,.74,.322,green);
   for(const s of [-1,1]){
    const a=s>0?0:Math.PI;
    p.panel(u+.51,y+1.48,z+s*.102,.82,sign==='taxi'?1.178:1.241,schedule,'#fff',a);
    if(print==='coach'||print==='itami'){
     const pt=(dx,h)=>[u+s*dx,y+2.88+h,at+s*.17];
     p.quad(pt(1.065,-.34),pt(1.065,.34),pt(-1.065,.34),pt(-1.065,-.34),'#fff',print,1);
    }else p.panel(u,y+2.88,at+s*.17,sign==='bus'?2.13:1.38,.68,print,'#fff',a);
   }
   block(u+.51,z,.89,.22);
  }
 }
}

// The covered way and the strip beside it form a pedestrian plaza, wider
// than the centerlines in the routing data. Intersecting bollards, signs
// and tree wells keep their own solid footprints.
const west=-1236.9,east=-1217.2,north=-2212.8,south=-2140.99;
export function onForecourt(x,z){
 return x>west+.22&&x<east-.22&&z>north+.21&&z<south+1.12;
}

export function forecourtPaving(paint){
 const rect=(x,z,u,v,y,tint)=>paint([[x,z],[u,z],[u,v],[x,v]],y,tint);
 rect(west,north,east,south,.113,0xc9c1b3);
 for(let x=west+1.63;x<east;x+=1.63)rect(x,north,x+.021,south,.12,0x817d75);
 for(let z=north+1.63;z<south;z+=1.63)rect(west,z,east,z+.024,.12,0x817d75);
 for(const x of [west+.18,-1229.73,east-.33]){
  rect(x,north,x+.145,south,.127,0x69675f);
  rect(x+.028,north,x+.106,south,.133,0x484b49);
 }
 // A guide path from the Shiokōji crossing to the central ticket hall.
 // Short spurs lead to the covered stop and the information board.
 rect(-1226.53,north+1.36,-1226.11,south,.126,0xe4ac33);
 for(let i=0;i<4;i++){
  const x=-1226.495+i*.108;
  rect(x,north+1.42,x+.039,south,.133,0xfbd568);
 }
 for(const [start,end,z] of [[-1226.59,-1208.52,-2211.23],[-1226.55,-1222.11,-2188.3],[-1234.41,-1226.11,-2156.59]]){
  rect(start,z-.217,end,z+.217,.134,0xe9b641);
  for(const x of [start+.11,end-.11]){
   rect(x-.313,z-.32,x+.313,z+.32,.141,0xf1be3a);
   for(let i=-2;i<=2;i++)rect(x-.246,z+i*.112-.024,x+.246,z+i*.112+.024,.149,0xffda75);
  }
 }
}

function wayfinding(p,ground,block){
 const x=-1222.09,z=-2187.33,y=ground(x,z)+.12;
 p.box(x,y+1.14,z,1.79,2.28,.27,dark);
 p.box(x,y+.16,z,1.91,.32,.46,metal);
 p.box(x,y+2.34,z,1.94,.15,.53,ivory);
 for(const s of [-1,1]){
  const a=s>0?0:Math.PI;
  p.panel(x,y+1.18,z+s*.141,1.082,1.54,'directory','#fff',a);
  p.panel(x,y+2.09,z+s*.141,1.19,.303,'entrance','#fff',a);
 }
 block(x,z,1.91,.46);
}

export function karasumaSquare(p,ground,block,gardens,cover){
 porta(p,block,cover);
 wayfinding(p,ground,block);
 for(const [x,z,l]of [[-1277.79,-2160.28,59],[-1277.86,-2174.69,59],[-1288.7,-2214,101]]){
  shelter(p,x,z,l,ground,block,cover);
 }
 shelter(p,-1162.4,-2146,39,ground,block,cover,'taxi');
 for(const [x,z,a]of [[-1297,-2168,0],[-1272,-2168,0],[-1283,-2180,Math.PI],[-1261,-2153,.016],[-1302,-2203,0]]){
  cityBus(p,x,ground(x,z)+.078,z,a);block(x,z,10.34,2.48);
 }
 for(let i=0;i<5;i++){
  const x=-1179.1+i*6.7,z=-2150.6;
  taxi(p,x,ground(x,z)+.057,z,i%2?1:-1);block(x,z,4.57,1.68);
 }
 for(const [x,z] of [[-1282,-2137],[-1214,-2136],[-1196,-2157],[-1197,-2184],[-1239,-2198],[-1239,-2187],
  [-1239,-2163],[-1244,-2155],[-1219.2,-2181],[-1219.1,-2163],[-1193,-2191],[-1216,-2150]]){
  const y=ground(x,z);
  p.box(x,y+.15,z,2.17,.6,2.18,'#808077');block(x,z,2.17,2.18);
  gardens.push({x,z,r:2.2+Math.abs(x%1),kind:'tree',s:Math.round(x*457+z)});
 }
 // Plaza profile, with dark inlay bands and a continuous guidance line.
 for(let x=-1295;x<=-1210;x+=2.4){
  p.box(x,30.146,-2127.4,.021,.01,27.2,'#706e66');
 }
 for(let z=-2141;z< -2114;z+=2.4)p.box(-1252.5,30.146,z,85,.011,.021,'#7d7b73');
 p.box(-1252.5,30.036,-2127.4,85,.202,27.42,'#c2b9a6');
 for(const [x,z,w,d] of [[-1226.32,-2132.1,.43,17.78],[-1240.9,-2123.41,29.6,.45],[-1255.64,-2106.1,.43,35.1]]){
  p.box(x,30.168,z,w,.025,d,'#d7a53c');
 }
 for(const x of [-1240,-1235,-1230,-1221,-1216]){
  p.beam([x,30.12,-2140.31],[x,30.91,-2140.31],.088,'#585d59',7,true);
  p.beam([x,30.76,-2140.31],[x,30.82,-2140.31],.091,ivory,7);
  block(x,-2140.31,.2,.2);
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
