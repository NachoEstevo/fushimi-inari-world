// The palace faces west. The front limit of the central entrance lines
// up with way/576731410. OSM ways 457378522…457378534, 100610898 and
// 100610936 describe the symmetric galleries around the two courtyards.
// https://www.kyohaku.go.jp/jp/about/facilities/
export const meiji={x:18.765,z:-2542.582,y:42.81,yaw:-Math.PI/2-.049};
const limestone='#e3d3b8',edge='#b8a88f',shallow='#f3e2c5',plinth='#b2a394';
const brick='#a1503c',slate='#5e6772',black='#2b2826',shadow='#744033';

function gallery(p,x,z,w,d,h,full,face=true,ends=false){
 p.box(x,h/2-.73,z,w,h+1.46,d,brick);
 const front=z+d/2;
 if(full&&face){
  const n=Math.ceil(w/3.72),l=w/n,k=3;
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
   p.panel(x+(i-(n-1)/2)*l,h*(j+.5)/k,front+.018,l,h/k,'brick');
  }
 }
 if(full&&ends){
  const n=Math.ceil(d/3.72),l=d/n;
  for(const s of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   p.panel(x+s*(w*.5+.018),h*(j+.5)/3,z+(i-(n-1)/2)*l,l,h/3,'brick','#eee8de',s*Math.PI/2);
  }
 }
 p.box(x,.22,z,w+.29,3.06,d+.29,plinth);
 p.box(x,1.68,z,w+.51,.42,d+.51,limestone);
 p.box(x,h-.25,z,w+.1,.67,d+.1,shadow);
 p.box(x,h,z,w+.6,.36,d+.6,limestone);
 if(full&&face){
  for(const [y,r,t,c] of [[1.97,.29,.13,edge],[h-.78,.14,.15,edge],[h-.27,.24,.31,edge],[h+.24,.48,.13,shallow]]){
   p.box(x,y,front+r/2,w+.19,t,r,c);
  }
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const l=j%2?.44:.74;
   p.box(x+s*(w/2-l/2),2.16+j*.61,front+.09,l,.56,.18,'#decbb2');
  }
 }
}

// Real recessed spandrels, springers and projecting keystones. The
// miniature capitals under a distant roof are the first detail to drop.
function arch(p,x,z,r,b,y,frame,full,door=false){
 const n=full?12:6,face=z+.224,outer=r+frame;
 const at=(i,a,v=face)=>[x+a*Math.cos(i*Math.PI/n),y+a*Math.sin(i*Math.PI/n),v];
 const opening=door?'#323230':'#713525';
 p.panel(x,(b+y)/2,z+.067,r*2,y-b,door?'bronze':'brick',door?'#eee6db':'#c4b2a4');
 for(let i=0;i<n;i++){
  p.tri([x,y,z+.067],at(i,r,z+.067),at(i+1,r,z+.067),opening);
  p.quad(at(i+1,r),at(i,r),at(i,outer),at(i+1,outer),i%2?limestone:shallow);
  if(full){
   p.quad(at(i+1,r,z+.067),at(i,r,z+.067),at(i,r),at(i+1,r),edge);
   p.quad(at(i+1,outer),at(i,outer),at(i,outer+.08),at(i+1,outer+.08),edge);
  }
 }
 for(const s of [-1,1]){
  const a=x+s*(r+.5*frame);
  p.box(a,(b+y)/2,z+.141,frame,y-b,.171,limestone);
  if(full){
   p.box(a,y,z+.18,frame+.18,.18,.281,shallow);
   p.box(a,b+.1,z+.18,frame+.14,.22,.25,edge);
  }
 }
 if(!full)return;
 p.box(x,y+outer-.102,z+.241,.32,frame+.24,.19,shallow);
 if(door){
  p.box(x,y,z+.118,r*2,.126,.106,black);
  p.box(x,(b+y)/2,z+.124,.112,y-b,.093,black);
  for(let j=1;j<6;j++)p.beam([x,y,z+.11],at(j*2,r,z+.11),.038,'#a78752');
 }
}

function wings(p,full){
 for(const s of [-1,1]){
  const x=s*17.34;
  gallery(p,x,-12.63,16.91,10.92,8.47,full);
  p.box(x,8.94,-7.33,17,.92,.52,limestone);
  p.box(x,9.43,-7.33,17.09,.15,.73,edge);
  p.box(x,9.41,-12.6,16.8,1.42,9.96,'#75818a');
  for(let j=-2;j<=2;j++){
   const a=x+j*3.17;
   arch(p,a,-7.17,1.04,2.01,5.44,.22,full);
   if(full){
    p.panel(a,3.26,-7.07,1.28,1.72,'louvre');
    p.panel(a,8.98,-6.985,2.73,.71,'paper',edge);
    p.panel(a,9.01,-6.973,2.61,.53,'paper',limestone);
    p.box(a,6.97,-7.06,.91,.53,.16,limestone);
    p.panel(a,1.22,-6.972,1.76,.23,'paper',edge);
   }
  }
  const corner=s*31.6;
  gallery(p,corner,-12.25,11.86,13.19,10.63,full,true,true);
  for(let j=-1;j<=1;j++){
   arch(p,corner+j*3.4,-5.655,1.09,2.02,6.56,.31,full,true);
   if(full)p.box(corner+j*3.4,8.62,-5.42,1.27,.47,.38,shallow);
  }
  for(let j=-1;j<=1;j++){
   const a=corner+j*3.1;
   p.box(a,11.09,-5.96,3.04,.83,.71,limestone);
   if(full)p.panel(a,11.12,-5.58,2.73,.54,'limestone');
  }
  mansard(p,corner,-12.35,11.27,12.22,10.87,5.91,full);
  gallery(p,corner,-26.32,10.39,14.91,8.41,full,false,true);
  gallery(p,corner,-39.48,11.71,11.41,10.25,false);
  mansard(p,corner,-39.48,11.44,11.07,10.45,4.7,false);
  gallery(p,17.35*s,-39.25,16.91,9.72,8.56,false);
  gallery(p,12.65*s,-52.31,9.94,14.81,8.37,false);
  gallery(p,12.65*s,-65.25,11.72,11.43,9.41,false);
 }
 gallery(p,0,-65.39,13.8,10.1,8.47,false);
 gallery(p,0,-52.9,13.05,13,8.52,false);
}

function mansard(p,x,z,w,d,y,h,full){
 const section=full?[[0,1],[.13,.94],[.49,.825],[.75,.73],[.92,.636],[1,.57]]:[[0,1],[.75,.76],[1,.57]];
 const point=(i,u,v)=>[x+u*w*.5*section[i][1],y+h*section[i][0],z+v*d*.5*section[i][1]];
 for(let i=1;i<section.length;i++){
  const n=full?5:1;
  for(let j=0;j<n;j++){
   const a=-1+j*2/n,b=a+2/n;
   p.quad(point(i-1,a,1),point(i-1,b,1),point(i,b,1),point(i,a,1),'#fff','slate');
   if(full)p.beam(point(i-1,a,1),point(i,a,1),.074,'#84929a');
  }
  for(const s of [-1,1]){
   p.quad(point(i-1,s,s),point(i-1,s,-s),point(i,s,-s),point(i,s,s),slate);
   if(full)p.beam(point(i-1,s,1),point(i,s,1),.093,'#91938e');
  }
  p.quad(point(i-1,1,-1),point(i-1,-1,-1),point(i,-1,-1),point(i,1,-1),slate);
 }
 p.box(x,y+h,z,w*.6,.34,d*.6,slate);
 if(!full)return;
 p.box(x,y+h+.21,z,w*.56,.12,d*.56,'#8b948d');
 for(let j=0;j<5;j++)p.box(x+w*(j-2)*.117,y+h+.49,z+d*.258,.084,.63,.095,'#32383b');
 p.box(x,y+h+.71,z+d*.258,w*.5,.083,.078,'#353a3c');
}

function portico(p,full){
 gallery(p,0,-2.87,15.26,5.74,10.22,full,true,true);
 p.box(0,.27,1.71,15.33,1.85,3.65,plinth);
 for(let j=0;j<7;j++)p.box(0,.77-j*.148,3.78+j*.365,14.04,.64,.379,j%2?limestone:'#d6c9b4');
 for(const s of [-1,1])p.box(7.25*s,1.06,3.58,.76,1.25,5.84,edge);
 for(let j=-1;j<=1;j++)arch(p,j*4.17,.027,1.52,1.17,6.22,.36,full,true);
 for(let j=0;j<4;j++)for(const offset of (j===0||j===3?[-.4,.4]:[0])){
  const x=4.17*(j-1.5)+offset;
  p.box(x,1.75,.43,.75,1.23,.8,limestone);
  p.beam([x,2.18,.46],[x,8.74,.46],.359,shallow,full?10:5);
  for(const y of [2.39,8.66])p.box(x,y,.47,.876,.3,.85,limestone);
  if(full)for(const y of [2.69,8.27,8.46])p.box(x,y,.46,.786,.118,.82,edge);
 }
 for(const [y,w,d,c] of [[8.91,14.69,1.02,limestone],[9.22,14.89,1.14,shallow],
  [9.62,14.83,.97,edge],[9.98,15.26,1.14,limestone],[10.23,15.58,1.27,shallow]]){
  p.box(0,y,.39,w,.38,d,c);
 }
 p.box(0,9.62,.94,3.32,.57,.13,'#343637');
 p.panel(0,9.62,1.015,2.31,.57,'museum');
 p.tri([-7.64,10.4,.84],[7.64,10.4,.84],[0,13.35,.84],edge);
 for(const s of [-1,1]){
  p.tri([s*7.64,10.4,.84],[0,13.35,.84],[0,10.42,-4.7],slate);
  p.beam([s*7.88,10.33,.84],[0,13.39,.84],.27,shallow);
  if(full){
   p.beam([s*6.89,10.42,1.02],[0,13.06,1.02],.095,limestone);
   for(let j=0;j<9;j++){
    const x=s*(1.16+j*.5),h=1.56-j*.143;
    p.beam([x,10.52,.95],[x-s*.29,10.52+h,.95],.214,limestone,5);
   }
  }
 }
 p.beam([0,11.63,.88],[0,11.63,1.15],.91,limestone,16,true);
 p.beam([0,11.63,1.12],[0,11.63,1.18],.49,edge,12,true);
 if(full)for(let i=0;i<16;i++){
  const a=i*Math.PI*.125,u=Math.cos(a),v=Math.sin(a);
  p.beam([u*.17,11.63+.17*v,1.23],[u*.715,11.63+.715*v,1.21],.102,shallow,5);
 }
}

export function meijiHall(p,full){
 wings(p,full);
 gallery(p,0,-25.41,17.81,39.44,11.26,full,true,true);
 p.box(0,12.17,-32.64,17.78,1.87,24.93,slate);
 mansard(p,0,-13.76,17.1,15.74,11.46,8.34,full);
 mansard(p,0,-34.21,16.4,17.62,11.83,6.72,false);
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
