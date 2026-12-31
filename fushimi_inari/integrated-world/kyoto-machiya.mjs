import {railParts} from './keihan-rail-parts.mjs';
import {machiyaUV,shopLighting} from './kyoto-machiya-prints.mjs';

const warm=[0xb28154,0x9b7456,0x865739,0x633f2a,0x764c38,0x584031];
const tones=[0xe0cab1,0xffeed0,0xeae1cc,0xd4beb0,0xf5eedb,0xecdfcb];
const slate=[0xaaaeb5,0xafada2,0xd2d0cf,0xbbc6d2,0x8e959c];
const dark=0x402f26;
const display=[0,2,1,3,1,3,2,2,1,0,3,0,3,1,3,2];
const crest=[0,2,1,4,1,5,2,2,3,5,4,0,3,1,4,5];
const key=(n,a)=>a[n%a.length];

// Origin on the sill. Local u follows the frontage, d points into the
// street. Ridge tiles and the ground floor stay level across each bay.
export function shopFrame({x,y,z,tx,tz}){
 return (u,h,d=0)=>[x+tx*u-tz*d,y+h,z+tz*u+tx*d];
}
function chouchin(p,at,u){
 const x=.211;
 const ring=(i,t)=>at(u+Math.sin(i*Math.PI/4)*t[1],t[0],.644+Math.cos(i*Math.PI/4)*t[1]);
 const a=[1.77,x],b=[2.38,x];
 for(let i=-3;i<3;i++){
  const l=ring(i,a),r=ring(i+1,a),s=ring(i+1,b),v=ring(i,b);
  if(i===-1||i===0)p.quad(l,r,s,v,0xffc692,'lamp');
  else p.quad(l,r,s,v,0xe88752,'basket');
 }
 for(const y of [1.765,2.394])p.beam(at(u,y-.038,.644),at(u,y+.042,.644),.191,dark,8,true);
 p.beam(at(u,2.4,.644),at(u,2.76,.644),.018,dark);
}

function house(p,lot,full){
 const {w,depth,seed,high,shop,type,eaves}=lot;
 const at=shopFrame(lot);
 const left=-w/2,right=w/2;
 const tile=key(seed>>>14,slate),plaster=lot.plaster??key(seed>>>7,tones),wood=key(seed>>>3,warm);
 const cut=!lot.plaster&&(seed>>>8)%3===1;
 function panel(a,b,base,top,d,tint,print,bottom=.84,upper=1){
  p.quad(at(a,base,d),at(b,base,d),at(b,top,d),at(a,top,d),tint,print,bottom,upper);
 }
 function eave(top,drop,reach){
  const l=left-.066,r=right+.066;
  const f=top-drop;
  p.quad(at(l,f,reach),at(r,f,reach),at(r,top,-.075),at(l,top,-.075),tile,'kawara',1,.93);
  p.quad(at(l,f-.146,reach),at(r,f-.146,reach),at(r,f-.16),at(l,f-.16),0xb49171,'under',.63,.45);
  panel(l,r,f-.155,f,reach,0xbbbed0,'tile');
  for(const u of [l,r])p.tri(at(u,top,-.075),at(u,f-.139,-.075),at(u,f-.139,reach),wood);
 }
 if(lot.frontOnly)return lot.draw(p,lot,full,at,panel,eave);
 const pitch=.29+(seed%7)*.017;
 const middle=-depth*.49,crestY=eaves+depth*.5*pitch;
 const rear=-depth-.49;
 const lip=eaves-.94*pitch;
 const ridge=(h,a,b,d,tint)=>p.quad(at(left,h,a),at(right,h,a),at(right,b,d),at(left,b,d),tint,'kawara');
 ridge(lip,.95,crestY,middle,tile);
 ridge(crestY,middle,lip,rear,tile);
 panel(left,right,lip-.13,lip,.95,0xa7a7a7,'tile');
 p.quad(at(left,lip-.13,.95),at(right,lip-.13,.95),at(right,eaves-.14),at(left,eaves-.14),wood,'under');
 p.beam(at(left-.073,crestY+.074,middle),at(right+.073,crestY+.074,middle),.149,0x424344,4,full);
 // Blank gable ends are lime plaster over board skirting.
 for(const u of [left+.007,right-.007]){
  const a=at(u,eaves),b=at(u,eaves,-depth);
  p.quad(at(u,1.464,-depth),at(u,1.464),a,b,cut?0xad9b87:plaster,cut?'boards':'stucco',.48,.9);
  p.tri(a,b,at(u,crestY,middle),plaster);
  p.quad(at(u,-4,-depth),at(u,-4),at(u,1.48),at(u,1.48,-depth),0xb99885,'boards');
  if(full){
   p.beam(at(u,lip,.94),at(u,crestY,middle),.118,dark);
   p.beam(at(u,lip,rear),at(u,crestY,middle),.118,dark);
  }
 }
 panel(left,right,-4,eaves,-depth,plaster,'stucco');
 panel(left,right,-4,.145,0,0x86807a,'masonry');
 panel(left,right,.14,eaves+.013,0,cut?0x866e5e:plaster,cut?'boards':'stucco',.65,.78);
 if(lot.draw)return lot.draw(p,lot,full,at,panel,eave);
 const entrance=Math.min(w*.43,2.9),side=(seed>>>8)&1;
 const a=side?right-entrance:left+.112,b=a+entrance-.12;
 panel(a,b,.16,2.58,.031,0xffffff,'entry'+(seed%6));
 const l=side?left+.114:b+.12,r=side?a-.113:right-.114;
 const count=Math.max(1,Math.round((r-l)/3.25));
 for(let i=0;i<count;i++){
  const v=l+i*(r-l)/count,u=l+(i+1)*(r-l)/count;
  panel(v,u,.326,2.53,.042,0xfff1df,shop?'display'+display[type]:'entry'+((seed+i)%6),.85,.84);
 }
 panel(left,right,2.46,2.73,.078,wood,'beam');
 panel(left,right,0,.226,.088,0x939091,'masonry');
 panel(left,right,.21,.326,.074,0xb9936f,'beam');
 if(high){
  const tie=eaves-.37;
  const cols=Math.max(1,Math.round(w/4.1));
  for(let j=0;j<cols;j++){
   const v=left+.14+j*(w-.28)/cols;
   panel(v,v+(w-.28)/cols,3.23,tie,.061,0xf3e8d7,'upper'+((seed>>>7)%4),.82,.58);
  }
  panel(left,right,3.08,3.23,.101,wood,'beam');
  panel(left,right,tie,eaves,.093,wood,'beam');
  if(full&&(seed>>>8)%2){
   panel(left,right,3.09,3.23,.44,wood,'beam');
   p.beam(at(left,3.82,.4),at(right,3.82,.4),.061,wood);
   for(let i=1;i<9;i++){
    const t=left+w*i/9;
    panel(t-.027,t+.027,3.19,3.82,.395,wood,'paper');
   }
  }
 }
 eave(3.07,.34,shop?1.064:.884);
 if(!full)return;
 for(const t of [left+.088,side?a-.04:b+.04,right-.086]){
  const top=t>left+.09&&t<right-.09?2.67:eaves;
  panel(t-.074,t+.074,0,top,.116,wood,'paper');
  p.quad(at(t-.074,0,0),at(t-.074,0,.116),at(t-.074,top,.116),at(t-.074,top,0),dark);
 }
 const height=.16;
 p.quad(at(a,height,.018),at(b,height,.018),at(b,height,.51),at(a,height,.51),0xaaa39b,'pavers');
 panel(a,b,-.85,height,.51,0x807a75,'masonry');
 if(!shop)return;
 const curtain=crest[type];
 if(seed%4){
  panel(a-.1,b+.1,1.69,2.5,.23,0xfff9e9,'curtain'+curtain);
  p.beam(at(a-.163,2.533,.24),at(b+.163,2.533,.24),.029,wood);
 }
 const u=side?left+.48:right-.48;
 if(seed%3!==1){
  // Blade signs can be read from both directions along the lane.
  const d0=.19,d1=.754,y0=1.257,y1=2.92;
  for(const step of [.049,-.049]){
   const t=u+step;
   p.quad(at(t,y0,step>0?d1:d0),at(t,y0,step>0?d0:d1),at(t,y1,step>0?d0:d1),at(t,y1,step>0?d1:d0),0xfff6e3,'sign'+type);
  }
  panel(u-.05,u+.05,y0,y1,d1,wood,'paper');
 }else panel(u-.242,u+.242,.58,2.385,.197,0xffffff,'sign'+type);
 if(seed%3===0)chouchin(p,at,side?a-.354:b+.375);
 if(seed%2===0){
  // Hand-woven blind, rolled above the counter.
  panel(l,r,2.19,2.58,.43,0xf5e1c1,'mat');
  p.beam(at(l,2.203,.428),at(r,2.203,.428),.048,wood,5,true);
 }
}

export function buildMachiya(group,material,section,full){
 const p=railParts(machiyaUV);
 for(const lot of section.lots)house(p,lot,full);
 const mesh=p.flush(group,material,'Kyoto · machiya row '+section.x+' '+section.z);
 shopLighting(mesh.geometry);
 mesh.castShadow=full;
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
