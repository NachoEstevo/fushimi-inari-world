import {portal,sheltered,lightBox,guideTiles,turningTile} from './kyoto-deck-stairs.mjs';
import {portals,axisAt} from './kyoto-passage.mjs';
import {concourseY as y} from './kyoto-station-stairs.mjs';
import {carryOn,flowers} from './kyoto-station-fittings.mjs';

const pi=Math.PI;
const zinc='#969c9d',ivory='#dedad0',bronze='#91745d',iron='#31383e',black='#202935',cream='#fff4d3';
const l=-1333.5,r=-1288.65,a=-1908.18,b=-1894.42;
const cx=(l+r)/2,cz=(a+b)/2;

function railing(p,glass,x,z,u,v){
 const length=Math.hypot(x-u,z-v),n=Math.ceil(length/1.72);
 for(const [h,tint,radius] of [[.124,zinc,.07],[1.06,iron,.05],[1.157,bronze,.046]]){
  p.beam([x,y+h,z],[u,y+h,v],radius,tint);
 }
 for(let j=0;j<=n;j++){
  const at=(k,h)=>[x+(u-x)*k/n,y+h,z+(v-z)*k/n];
  p.box(...at(j,.56),.068,1.15,.068,zinc);
  if(j<n){
   glass.quad(at(j,.18),at(j+1,.18),at(j+1,1.02),at(j,1.02),'#69908d','paper',.37,1);
   // Flat clamp plates on the inside and outside of the glass.
   const yaw=Math.atan2(z-v,u-x);
   for(const k of [j+.052,j+.948])for(const side of [-1,1]){
    const [a,h,b]=at(k,.279);
    p.panel(a+.032*side*Math.sin(yaw),h,b+.032*side*Math.cos(yaw),.086,.144,'paper',zinc,yaw);
   }
  }
 }
}

function deck(p,glass){
 p.box(cx,y-.39,cz,r-l,.77,b-a,iron);
 for(let j=0;j<7;j++)for(let k=0;k<2;k++){
  const at=(dx,dz)=>[l+(r-l)*(j+dx)/7,y,a+(b-a)*(k+dz)/2];
  p.quad(at(0,1),at(1,1),at(1,0),at(0,0),j%2?'#cec6ba':'#bfb8a9','granite',1);
 }
 const spine=axisAt(a)+2.725;
 guideTiles(p,spine,a,spine,portals[1].z,.37);
 for(const {x,z,dx} of portals.slice(1)){
  guideTiles(p,spine,z,x-dx*.47,z);
  turningTile(p,spine,z);
 }
 for(const {x,z,dx,width} of portals.slice(1)){
  for(let j=0;j<8;j++){
   const at=(u,v)=>[x-u*dx,y+.014,z+width*(v/8-.5)];
   p.quad(at(.18,j),at(.18,j+1),at(.62,j+1),at(.62,j),cream,'studs');
  }
 }
 railing(p,glass,l,b-.15,r,b-.15);
 railing(p,glass,l,a,l,-1906.65);railing(p,glass,l,-1900.55,l,b);
 railing(p,glass,r,a,r,-1900.8);railing(p,glass,r,-1895.6,r,b);
}

// Low eaves and a louvred, hip-roofed lantern like the municipal
// Miyako Yume Terrace. Leave the sightlines at both stairheads open.
function lanternRoof(p){
 const base=41.87;
 p.box(cx,base-.18,cz,46.68,.4,15.92,iron);
 for(let j=0;j<7;j++){
  const x=cx+(j-3)*6.56;
  for(const t of [-1,1]){
   const z=cz+3.83*t;
   p.quad([x-3.25,41.478,z-3.77],[x+3.25,41.478,z-3.77],
    [x+3.25,41.478,z+3.77],[x-3.25,41.478,z+3.77],'#b18d65','soffit');
   p.box(x,41.39,z,5.71,.13,.27,iron);
   p.quad([x-2.79,41.31,z-.083],[x+2.79,41.31,z-.083],[x+2.79,41.31,z+.083],[x-2.79,41.31,z+.083],cream,'lamp');
  }
 }
 for(const s of [-1,1]){
  const z=cz+s*7.9,x=cx+s*23.31;
  p.box(cx,41.87,z,46.78,.25,.29,zinc);
  p.box(x,41.87,cz,.24,.25,15.93,zinc);
  p.box(cx,41.48,z,46.78,.12,.29,bronze);
  p.box(x,41.48,cz,.24,.12,15.93,bronze);
 }
 // Each row follows the rake of the lantern. Draw the side returns too.
 function section(h,w,d){
  return [[cx-w,h,cz-d],[cx+w,h,cz-d],[cx+w,h,cz+d],[cx-w,h,cz+d]];
 }
 function skirt(from,to,tint,id='paper'){
  for(let j=0;j<4;j++)p.quad(from[j],from[(j+1)%4],to[(j+1)%4],to[j],tint,id,.68,.96);
 }
 const lower=section(base,21.04,6.63),upper=section(44.56,19.21,4.88);
 skirt(lower,upper,'#485566','glass');
 for(let i=0;i<10;i++){
  const row=section(42.08+i*.244,21.05-i*.162,6.65-i*.154);
  for(let j=0;j<4;j++)p.beam(row[j],row[(j+1)%4],.098,i%3?iron:'#4b525a');
 }
 for(const s of [-1,1])for(let j=0;j<=12;j++){
  p.beam([cx-20.89+j*3.482,42,cz+s*6.79],[cx-19.19+j*3.198,44.63,cz+s*5.11],.096,iron);
 }
 const edge=section(44.59,19.77,5.39),top=section(45.07,18.21,3.72);
 skirt(edge,top,'#737d8b');p.quad(...top,'#9a9ea4','soffit');
 for(let i=0;i<4;i++)p.beam(edge[i],edge[(i+1)%4],.118,black);
}

function overlook(p,ground,block){
 for(const x of [-1332.43,-1324.32,-1315.87,-1307.16,-1298.51,-1289.74]){
  const z=b-.5,base=ground(x,z);
  block(x,z,.48,.51);
  p.box(x,(base+41.56)/2,z,.388,41.56-base,.41,bronze);
  p.box(x,38.03,z,.56,1.08,.58,zinc);
  p.box(x,40.99,z,.67,1.11,.66,iron);
  for(const s of [-1,1])p.beam([x,40.16,z],[x+s*1.19,41.56,z],.119,bronze);
  p.box(x,30.49,z,.66,1.93,.66,'#9b9085');
 }
 for(const x of [-1328.29,-1320.44,-1302.48,-1294.11]){
  const z=-1895.89;
  block(x,z,3.12,.72);
  p.box(x,y+.04,z,3.14,.031,.78,'#756c5b');
  for(let j=0;j<5;j++)p.box(x,y+.452,z-.23+j*.114,3.05,.091,.099,j%2?'#906546':'#a97e5d');
  for(const d of [-1.27,0,1.27]){
   p.box(x+d,y+.226,z,.097,.408,.52,iron);
   p.box(x+d,y+.539,z,.091,.335,.064,iron);
   p.box(x+d,y+.692,z,.071,.052,.42,zinc);
  }
 }
}

// Keep a broad view over Hachijō between the two benches on each side.
// The compact flower boxes and luggage all sit in the recessed bays.
function terraceWaiting(p,block){
 const z=-1895.899;
 for(const [x,w,hue]of [[-1324.36,2.32,0],[-1298.51,2.458,1]]){
  flowers(p,x,y,z,w,hue);
  block(x,z,w+.051,.764);
 }
 carryOn(p,-1322.504,y,z,'#557878',-1);
 block(-1322.504,z,.457,.269);
 // Passenger information on the two glass returns. The two
 // stairheads on opposite sides of the deck stay completely open.
 for(const [x,key]of [[-1324.23,'railMap'],[-1296.92,'board']]){
  const v=-1907.648,w=3.202,h=key==='railMap'?2.164:1.063;
  p.box(x,y+1.735,v,w+.157,h+.162,.218,iron);
  p.panel(x,y+1.741,v+.117,w,h,key);
  p.panel(x,y+1.735+h*.5+.043,v+.12,w,.039,'lamp',cream);
  for(const s of [-1,1]){
   p.box(x+s*1.423,y+1.459,v,.076,2.501,.157,bronze);
   p.box(x+s*1.423,y+.167,v,.307,.34,.467,zinc);
  }
  block(x,v,w+.153,.486);
  const u=x+(key==='railMap'?2.743:-2.743);
  flowers(p,u,y,v,1.763,2);
  block(u,v,1.829,.753);
 }
}

// Lower terrace display cases share the upstairs passage prints. These
// sit in the inaccessible strip behind the walking surface, clear of the
// taxi outlet in the middle bay and the two stair landings to either side.
function display(p,x,z,base,key){
 const map=key==='railMap',width=map?2.682:1.288;
 const h=width*(map?200/296:380/244),y=base+1.862;
 for(const d of [-1,1]){
  const u=x+d*width*.387;
  p.box(u,base+.523,z,.101,1.139,.153,iron);
  p.box(u,base+.07,z,.217,.146,.247,zinc);
 }
 p.box(x,y,z,width+.246,h+.227,.227,iron);
 p.box(x,y-h*.5-.101,z+.012,width+.284,.067,.286,bronze);
 p.box(x,y+h*.5+.106,z+.025,width+.312,.091,.389,zinc);
 p.panel(x,y,z+.124,width,h,key,'#fffaf0');
 p.panel(x,y+h*.5+.036,z+.128,width,.03,'lamp',cream);
 p.panel(x,y,z-.124,width,h,'glass',zinc,pi);
}

function waitingGlass(p,glass,x,z,y){
 const at=(u,h,v)=>[x+u,y+h,z+v];
 for(let i=0;i<=3;i++){
  const l=(i-1.5)*1.23;
  p.box(...at(l,1.223,0),.067,2.434,.112,zinc);
  if(i===3)break;
  glass.quad(at(l,.191,0),at(l+1.23,.191,0),at(l+1.23,2.372,0),at(l,2.372,0),'#83a4a5','paper',.64,1);
  for(const h of [1.153,1.242])p.panel(...at(l+.615,h,.014),1.163,.046,'paper',ivory);
 }
 p.box(...at(0,2.386,0),3.839,.139,.164,iron);
 p.box(...at(0,.145,0),3.791,.132,.166,zinc);
}

function waitingArea(p,glass,ground){
 for(const [x,z,key]of [[-1330.69,-1894.799,'spring'],[-1301.798,-1894.84,'inari'],[-1294.837,-1894.882,'railMap']]){
  display(p,x,z,ground(x,z)+.112,key);
 }
 for(const [x,z]of [[-1321.97,-1894.721],[-1280.02,-1895.008]]){
  waitingGlass(p,glass,x,z,ground(x,z)+.122);
 }
 // Suspended navigation is at the pedestrian bays, never over the road.
 for(const [x,key]of [[-1328.521,'passage'],[-1302.811,'terrace']]){
  const w=4.481;
  lightBox(p,x,34.229,-1895.161,w,key,0,'station',36.374-34.229-w*.116);
 }
 // Downlights in the timber soffit, with dark joints at the ribs.
 for(const z of [-1904.58,-1898.55])for(let j=-3;j<=3;j++){
  const x=cx+6.36*j;
  p.quad([x-3.157,36.724,z-2.592],[x+3.157,36.724,z-2.592],
   [x+3.157,36.724,z+2.592],[x-3.157,36.724,z+2.592],'#9c7c63','soffit',.63,.91);
  p.quad([x-1.81,36.702,z-.148],[x+1.81,36.702,z-.148],
   [x+1.81,36.702,z+.148],[x-1.81,36.702,z+.148],iron);
  p.quad([x-1.76,36.688,z-.089],[x+1.76,36.688,z-.089],
   [x+1.76,36.688,z+.089],[x-1.76,36.688,z+.089],cream,'lamp');
 }
}

// Recessed street entrance on the axis below the free passage. The
// concourse above remains the walkable approach, at the existing level.
function foyer(p){
 const x=-1309.45;
 p.box(x,32.869,-1921.07,12.643,5.829,.395,black);
 p.box(x,34.361,-1920.562,12.631,1.306,.691,iron);
 for(const [u,w,id] of [[-4.271,3.327,'kintetsu'],[0,4.461,'station'],[4.271,3.327,'bullet']]){
  p.panel(x+u,34.359,-1920.205,w,w*116/500,id);
 }
 for(let j=-3;j<3;j++){
  const u=x+(j+.5)*2.043,door=j===-1||j===0,z=door?-1920.647:-1920.41;
  p.panel(u,31.536,z,1.962,2.962,'glass',door?'#bfdcda':'#b8b5ab');
  p.panel(u,33.314,z,1.953,.49,'glass');
  p.panel(u,31.119,z+.021,1.963,.08,'paper',door?'#e58541':ivory);
  p.panel(u,30.159,z+.024,1.963,.151,'paper',zinc);
  p.panel(u,33.534,z+.02,1.817,.062,'lamp',cream);
 }
 for(let i=-3;i<=3;i++)p.box(x+i*2.043,31.833,-1920.611,.075,3.645,.528,zinc);
 p.box(x,30.036,-1920.03,12.69,.102,1.924,bronze);
}

export function hachijoTerrace(p,ground,cover,block,glass){
 foyer(p);deck(p,glass);lanternRoof(p);overlook(p,ground,block);waitingArea(p,glass,ground);
 terraceWaiting(p,block);
 for(const st of portals.slice(1))portal(p,st,ground,cover,st.dx>0?'hachijo-east':'hachijo-west');
 lightBox(p,cx,41.36,b+.68,6.82,'station');
 lightBox(p,cx,40.37,b-.56,4.891,'terrace',pi,null,.514);
 for(const x of [cx-8.78,cx+8.78])lightBox(p,x,40.49,-1907.9,3.83,'terrace',0,null,.57);
 lightBox(p,-1292.37,40.34,-1898.2,3.79,'bus',-pi/2,null,.88);
 lightBox(p,-1329.31,40.34,-1903.6,3.84,'bus',pi/2,null,.88);
 // The lower soffit is visible between the bays from across the street.
 for(const z of [-1907.5,-1901.62,-1895.44]){
  p.box(cx,36.68,z,r-l,.68,.62,'#514b48');
  for(let i=0;i<7;i++){
   const x=cx+6.2*(i-3);
   p.panel(x,36.47,z+.318,4.45,.104,'lamp',cream);
  }
 }
 sheltered(cover,'miyako-yume',l,r,a,b,29.38,41.48);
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
