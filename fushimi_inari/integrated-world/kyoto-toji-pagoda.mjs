import {tiledRoof,elevation,plane} from './kyoto-toji-roofs.mjs';

// Height to eaves, radius, and rise. The cap and nine rings carry the
// profile up to 55 m. Shared with the optical silhouette in Hyōtan Pond.
export const storeys=[
 [8.26,10.23,2.96],[15.43,9.8,2.79],[22.08,9.31,2.61],[28.55,8.83,2.46],[34.77,8.33,4.57]
];

function finial(p,x,y,z,full){
 const at=h=>[x,y+h,z],metal=0x75684c,patina=0x665f4c;
 const tube=(a,b,r,tint,n=6)=>p.beam(at(a),at(b),r,tint,n,true);
 p.box(x,y+39.42,z,2.04,.78,2.04,0x494842);
 p.box(x,y+39.94,z,1.78,.28,1.78,0x606054);
 tube(40.01,41.08,.74,patina,8);
 tube(40.3,40.9,.91,metal,8);
 tube(40.81,51.41,.26,patina);
 for(let i=0;i<9;i++){
  const h=41.71+i*.966,r=.84-i*.035;
  tube(h,h+.25,r,metal,full?12:6);
  if(full)tube(h+.25,h+.33,r*.88,0x988664,10);
 }
 if(full)for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const a=at(50.21+i*.38),b=at(50.56+i*.38);
   b[0]+=s*(.74-.062*i);a[0]+=s*.15;
   p.beam(a,b,.096,metal,4);p.beam(b,at(b[1]-y+.18),.11,patina,4);
   b[2]+=s*(.57-.04*i);b[0]=x;p.beam(at(50.22+i*.38),b,.125,patina,4);
  }
 }
 tube(50.24,54.7,.123,patina);
 tube(52.55,52.88,.48,metal,8);
 tube(53.1,53.65,.34,0xb29354,8);
 tube(53.69,54.1,.22,patina);
 tube(54.85,55,.09,0xb49a5e);
}
function balcony(p,at,r,h,full){
 plane(p,at,0,h,r,2*r,.32,'wood',0xb5a598);
 plane(p,at,0,h+.57,r-.08,2*r-.18,.92,'balcony',0xd0b488);
 p.beam(at(-r-.2,h+1.03,r),at(r+.2,h+1.03,r),.086,0x745441);
 if(!full)return;
 for(let i=-3;i<3;i++){
  const a=i*r/3;
  p.beam(at(a,h,r),at(a,h+1.18,r),.088,0x70503a,4,true);
  p.beam(at(a,h+1.18,r),at(a,h+1.31,r),.088,0x534f43,6,true);
 }
}

function stories(p,x,y,z,full){
 for(const [i,[eave,r,depth]]of storeys.entries()){
  const start=y+(i?storeys[i-1][0]+storeys[i-1][2]:1.21),y0=y+eave;
  const half=r-4.69,base=half+1.18;
  const faceHeight=y0-start-1.44;
  p.box(x,start+.1,z,base*2,.3,base*2,0x312925);
  p.box(x,y0-1.41,z,(half+.84)*2,.71,(half+.84)*2,0x49372e);
  for(let side=0;side<4;side++){
   const at=elevation(x,z,side);
   if(i)balcony(p,at,base,start+.17,full);
   for(let j=-1;j<=1;j++){
    const a=half*j*2/3;
    plane(p,at,a,start+faceHeight/2,half,half*2/3+.04,faceHeight+.08,
     i?'bay':j?'lattice':'door',i?0xad9583:0xe5d2bc,.83,.61);
   }
   // Counterweights, bearing blocks and the small beam ends form
   // stepped shadows above the upper-storey balconies.
   for(let j=0;j<4;j++){
    const a=half*(j*2/3-1);
    if(!i||full){
     p.beam(at(a,start,half),at(a,y0-1.55,half),i?.179:.287,0x634837,i?5:9);
     if(!i)p.beam(at(a,start,half),at(a,start+.24,half),.34,0x908981,8);
    }
    if(!full)continue;
    for(let k=0;k<3;k++){
     const h=y0-1.93+k*.54,b=half+.41+k*.81;
     p.beam(at(a,h,b-.91),at(a,h+.12,b+.69),.22,0x695043,4,true);
     p.beam(at(a-.5-k*.12,h+.19,b),at(a+.5+k*.12,h+.19,b),.17,0x855e44,4,true);
    }
   }
   plane(p,at,0,y0-1.32,base+.23,base*2+.4,1.09,'trim',0xac8668);
   plane(p,at,0,y0-1.03,base+1.29,base*2+2.55,.71,'trim',0xd4ae8d);
   if(!i)plane(p,at,0,y0-2.26,half+.11,half*2,.64,'wood',0xd3ad84);
  }
  tiledRoof(p,x,y0,z,r*2,r*2,depth,i===4?r-.95:r-base+.33,full,
   {sweep:1.02-i*.055,bell:true});
 }
}

export function pagoda(p,site,ground,full){
 const {x,z}=site,y=ground(x,z);
 p.box(x,y+.27,z,15.34,.94,15.34,0xa9a399);
 p.box(x,y+.95,z,14.97,.52,14.97,0xc7beb1);
 const granite=0xaaa59a;
 for(let side=0;side<4;side++){
  const at=elevation(x,z,side);
  for(let i=-1;i<=1;i++)plane(p,at,i*5.12,y+.38,7.68,5.12,.8,'stone');
  for(let i=0;i<6;i++){
   const h=y+.14+i*.186;
   p.box(...at(0,h,9.67-i*.358),4.15,.22,.42,granite,side*Math.PI/2);
  }
  for(const s of [-1,1])p.beam(at(s*2.22,y+.26,9.88),at(s*2.22,y+1.3,7.35),.23,0xa7a198);
  if(!full)continue;
  for(let i=-4;i<4;i++){
   const u=i*2.65;
   p.beam(at(u,y-.05,10.59),at(u,y+1.05,10.59),.08,0x6c5140,5,true);
   if(i!==0&&i!==-1)p.beam(at(u,y+.82,10.59),at(u+2.65,y+.82,10.59),.033,0xb1a070);
  }
 }
 stories(p,x,y,z,full);
 finial(p,x,y,z,full);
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
