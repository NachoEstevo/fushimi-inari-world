import {roof,rail,slate,shadow,oak,granite,bronze} from './kyoto-honganji-timber.mjs';
import {terrace as y} from './kyoto-sanjusangendo-access.mjs';

// The name counts the 33 bays of the inner sanctuary. Outside there
// are 35 by 5 bays, with a seven-bay projecting portico facing east.
// https://kunishitei.bunka.go.jp/heritage/detail/102/1747
// https://www.sanjusangendo.jp/precincts/mainhall/
const span=120/35,deck=y+1.13,wood='#76513c',beam='#986d4d',soot='#44362e';
const porchPitch=3.82;
function pier(p,x,z,h,deep=false){
 const r=deep?.305:.234;
 p.box(x,deck-.02,z,r*2.52,.165,r*2.52,'#b9b0a1');
 p.beam([x,deck,z],[x,y+h,z],r,wood,deep?10:6);
 p.box(x,y+h-.5,z,r*2.59,.32,r*3.2,beam);
 p.box(x,y+h-.18,z,r*4.1,.22,r*4.8,oak);
 p.box(x,y+h+.02,z,r*5.9,.21,r*2.48,beam);
 if(deep){
  p.beam([x,deck+.1,z],[x,deck+.45,z],r*1.023,bronze,10);
  p.beam([x,deck+.41,z],[x,deck+.47,z],r*1.057,'#938061',10);
  for(const s of [-1,1]){
   p.box(x+.64,y+h-.1,z+s*.22,.9,.28,.18,soot);
   p.box(x+.85,y+h+.08,z+s*.22,.7,.119,.235,'#b28664');
  }
 }
}

function longSide(p,s,full){
 const face=9.47*s,yaw=s*Math.PI/2;
 for(const [h,v,r,tint] of [[1.38,.22,.47,oak],[3.99,.21,.44,wood],[4.94,.26,.57,shadow],
  [5.46,.21,.73,beam],[6.29,.33,1.09,wood],[6.82,.28,1.33,shadow]]){
  p.box(face,y+h,0,r,v,120.47,tint);
 }
 for(let i=0;i<=35;i++){
  const z=-60+i*span;
  if(full){
   pier(p,9.56*s,z,6.94);
   p.box(10.38*s,y+6.68,z,2.44,.156,.22,'#ab805d');
   p.box(10.72*s,y+.45,z,.32,.93,.325,shadow);
  }else p.beam([9.56*s,deck,z],[9.56*s,y+6.94,z],.268,wood);
  if(i===35)break;
  const mid=z+span/2,open=s>0&&Math.abs(mid)<12;
  const tint=i%5===0?'#eee5db':'#f9f3ea';
  p.panel(face,y+2.73,mid,span+.01,2.65,open?'door':'lattice',tint,yaw);
  p.panel(face,y+4.47,mid,span+.01,.76,'grain',i%3===0?'#96725b':'#81624b',yaw);
  p.panel(face,y+5.88,mid,span+.01,.81,'bracket','#dbcec2',yaw);
  // Individual end-grain rafter blocks and joinery, sheltered under eaves.
  if(full)for(let k=0;k<3;k++){
   const a=z+span*(k+.5)/3;
   p.beam([s*9.7,y+6.88,a],[s*12.89,y+7.17+1.58*Math.abs(a/64)**3,a],.104,beam);
  }
 }
 p.box(11.04*s,y+.64,0,.13,.14,120.7,wood);
 p.box(11.09*s,y+.92,0,.21,.11,121.5,oak);
 if(!full)p.box(11.02*s,deck+.69,0,.13,.22,120.7,oak);
 else if(s<0)rail(p,11.02*s,deck,0,120.7);
 else for(const dir of [-1,1])rail(p,11.02,deck,37.08*dir,46.59);
}

function endWall(p,s){
 const z=60*s;
 for(let i=0;i<5;i++){
  const x=(i-2)*3.788;
  p.panel(x,y+3.59,z,3.8,4.9,i===2?'door':'lattice','#ebdfcd',s>0?0:Math.PI);
  if(i!==4)p.beam([x+1.894,deck,z],[x+1.894,y+6.86,z],.26,wood,6);
 }
 for(const h of [1.45,4.74,5.74,6.18,6.67]){
  p.box(0,y+h,z,19.6,.22,h>6?.91:.57,oak);
 }
 rail(p,0,deck,61.04*s,22.1,true);
}

function portico(p,full){
 const half=porchPitch*3.5;
 p.box(13.72,y+.31,0,6.26,.65,half*2.03,'#847c70');
 p.box(13.8,y+.77,0,6.32,.37,2*half+.41,soot);
 p.box(13.78,deck-.092,0,6.57,.184,2*half+.57,'#a1795e');
 for(let i=0;i<=7;i++){
  const z=-half+i*porchPitch;
  if(full)pier(p,16.03,z,5.72,true);
  else p.beam([16.03,deck,z],[16.03,y+5.72,z],.35,oak);
  p.box(13,y+5.36,z,6.63,.41,.35,wood);
  p.box(13,y+5.68,z,7.74,.22,.46,beam);
  if(i===7)break;
  const center=z+porchPitch/2;
  p.panel(16.16,y+5.1,center,porchPitch,.65,'bracket','#e5ddd4',Math.PI/2);
  if(full)for(let j=0;j<8;j++){
   const t=z+(j+.5)*porchPitch/8;
   p.beam([12.02,y+7.11,t],[17.96,y+5.94,t],.106,'#b08966');
  }
 }
 for(const h of [4.82,5.52,5.8])p.box(16.03,y+h,0,h>5?.86:.44,.21,2*half+.91,wood);
 p.panel(16.53,y+5.18,0,2.65,.91,'seal','#fff',Math.PI/2);
 p.box(14.01,y+5.98,0,8.18,.17,2*half+.76,shadow);
 // The pent roof continues below the main tiled field.
 const at=(u,t,dy=0)=>[18.29-t*7.4,y+6.26+.57*t+1.62*t*t+.36*u**6+dy,u*14.94];
 for(let i=0;i<7;i++){
  const a=i/3.5-1,b=(i+1)/3.5-1;
  for(let j=0;j<2;j++){
   const r=j*.5,q=r+.5;
   p.quad(at(b,r),at(a,r),at(a,q),at(b,q),'#f8f5f0','kawara');
   p.quad(at(a,r,-.27),at(b,r,-.27),at(b,q,-.27),at(a,q,-.27),soot,'grain');
  }
  p.quad(at(b,0,-.27),at(a,0,-.27),at(a,0),at(b,0),'#eeeeeb','endTiles');
 }
 for(const s of [-1,1]){
  for(const r of [0,.5]){
   p.beam(at(s,r),at(s,r+.5),.23,slate,6,true);
   p.beam(at(s,r,-.22),at(s,r+.5,-.22),.19,soot,4);
  }
  rail(p,16.87,deck,s*9.57,7.62);
  rail(p,14,deck,13.54*s,5.79,true);
  p.box(18.04,y+.26,s*5.78,2.84,.55,.43,granite);
  for(const u of [-1,1]){
   const z=s*5.78+u*.198;
   p.quad([16.83,y+.36,z],[19.39,y+.36,z],[19.39,y+.61,z],[16.83,y+1.46,z],granite,'stone',.61,.96);
  }
  p.beam([16.89,deck+.32,s*5.78],[19.37,y+.59,s*5.78],.28,'#aea99e');
 }
 for(let i=0;i<7;i++){
  const h=1.124-i*.158;
  p.box(17.15+.354*i,y+h/2,0,.355,h,11.3,i%2?'#b1a895':'#beb6a5');
 }
}

export function mainHall(p,full=true){
 p.box(0,y+.24,0,21.69,.51,121.09,'#8a8478');
 p.box(0,y+.74,0,20.28,.59,120.45,soot);
 p.box(0,deck-.105,0,22.41,.21,121.86,'#a77956');
 p.box(0,y+3.89,0,18.88,5.62,119.89,shadow);
 p.box(0,y+6.89,0,19.11,.45,120.11,soot);
 for(const s of [-1,1]){longSide(p,s,full);endWall(p,s);}
 roof(p,0,y+7.65,0,127.3,26.1,7.65);
 portico(p,full);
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
