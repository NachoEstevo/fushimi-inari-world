import {merchantDisplay} from './keihan-merchant-display.mjs';

const ink='#332725',steel='#8a867e',paper='#fff3d4',westEnd=-309.2;
function strings(d,lit,west,east){
 for(let row=0;row<4;row++){
  const x=west+.146,z=-111.615+row*5.624,width=east-west-.21;
  const at=t=>[x+t*width,33.145+(row%2?.134:-.288)*(t-.5)-1.03*t*(1-t),z+(.743-.511*row)*(t-.5)];
  const a=at(0),b=at(1);
  for(const [u,v,w]of [a,b])d.block(u,v-.291,w,.038,.659,.042,ink);
  const count=row?5:7;
  for(let i=0;i<count;i++){
   const [u,v,w]=at((i+.5)/count),red=(row+i)%3!==0;
   const low=t=>{const p=at(t);p[1]-=.019;return p;};
   d.quad(low(i/count),low((i+1)/count),at((i+1)/count),at(i/count),ink);
   const p=(j,r,y)=>[u+Math.sin(j*Math.PI/4)*r,v+y,w+Math.cos(j*Math.PI/4)*r];
   for(let j=0;j<8;j++){
    lit.quad(p(j,.112,-.32),p(j+1,.112,-.32),p(j+1,.156,-.189),p(j,.156,-.189),paper,red?'chouchin':'lantern',.55,1.11);
    lit.quad(p(j,.156,-.189),p(j+1,.156,-.189),p(j+1,.107,-.044),p(j,.107,-.044),paper,red?'chouchin':'lantern',1.07,.62);
   }
   for(const dy of [-.331,-.028])d.block(u,v+dy,w,.167,.049,.168,ink,'board');
  }
 }
}

export function laneEdge(d,lit,height,pending,{west,east,rear}){
 strings(d,lit,west,east);trackFence(d,height,pending);garden(d);
 const mid=(east+west)/2;
 // A side screen sits between the end case and the west wall of 542.
 // Stay behind the surveyed street edge at the closest corner.
 d.block(-297.15,31.518,-111.289,1.215,3.213,.135,'#583e35','slats');
 d.panel(-297.16,31.455,-111.361,1.191,3.122,'slats','#795240');
 d.block(-297.146,33.059,-111.31,1.242,.129,.32,'#413533','board');
 d.block(-297.633,31.416,-111.273,.133,3.18,.847,'#6a5144','board','post');
 d.block(-297.145,30.509,-111.403,.973,.655,.582,'#8e5542','board');
 d.panel(-297.144,30.542,-111.701,.966,.56,'board','#8d5941');
 for(let j=-2;j<=2;j++){
  d.block(-297.14+j*.161,30.979,-111.505,.132,.281,.193,'#ffc365','teaWrap');
 }
 for(let i=0;i<7;i++){
  const z=-112.071+i*.482;
  d.block(mid,33.316,z,east-west+.19,.084,.098,'#53403c','board','rail');
 }
 for(const x of [west+.192,mid,east-.187])d.block(x,33.301,-110.671,.095,.147,3.37,'#6a5950','board');
 for(const x of [west,east]){
  for(const z of [-111.911,-109.379])d.block(x,32.985,z,.093,.649,.123,'#564037','board','post');
 }
 // Short screen at the end of the dining lane. Keep the older rear fence
 // on its own line, clear of the supports and the railway.
 const fenceZ=-88.4;
 for(let j=0;j<7;j++){
  const x=westEnd+j*1.9;
  d.block(x,height(x,fenceZ)+.526,fenceZ,.045,1.087,.045,steel,'board','post');
 }
 const base=height(-303.5,fenceZ);
 for(const dy of [.22,.83])d.block(-303.5,base+dy,fenceZ,11.4,.035,.035,steel,'board');
 pending.push({type:'box',args:[-303.5,fenceZ,5.72,.035,0,base-.09,base+1.05,'keihan_east_parking_rear_fence']});
 d.panel(mid,30.904,rear,east-west,2.047,'slats','#c2b39a');
 for(const x of [west,mid,east])d.block(x,30.988,rear,.123,2.184,.125,ink,'board','post');
 for(const h of [30.126,31.296,31.977])d.block(mid,h,rear,east-west,.074,.165,'#665448','board');
 pending.push({type:'box',args:[mid,rear,(east-west)/2,.079,0,29.72,32.09,'yataimura_service']});
}

// Vermilion fence along the track side in release photograph 1.
// One continuous obstacle and no admission behind the white line.
function trackFence(d,height,pending){
 const x=-309.302,first=-121.482,last=-88.423,n=17;
 const red='#c34c27',frame='#b44324';
 const top=z=>height(x,z)+1.161;
 for(let j=0;j<=n;j++){
  const z=first+(last-first)*j/n,a=top(z);
  d.block(x,a-.62,z,.096,1.402,.103,frame,'board','post');
  if(j===n)continue;
  const next=first+(last-first)*(j+1)/n,b=top(next);
  for(const h of [0,.956]){
   const p=[x,a-h,z],q=[x,b-h,next];
   d.quad([x,a-h-.093,z],[x,b-h-.093,next],q,p,red);
   d.quad([x+.048,a-h,z],[x+.048,b-h,next],[x-.048,b-h,next],[x-.048,a-h,z],red);
  }
  for(let k=1;k<11;k++){
   const v=z+(next-z)*k/11,h=a+(b-a)*k/11;
   d.quad([x,h-.976,v-.036],[x,h-.976,v+.036],[x,h,v+.036],[x,h,v-.036],red,'paper',.56,.95);
  }
 }
 pending.push({type:'box',args:[x,(first+last)/2,.049,(last-first)/2,0,29.43,31.258,'yataimura_track_fence']});
}

export function sakeKiosk(fixed,light,height,pending){
 const x=-308.375,z=-119.625,y=height(x,z);
 const d=merchantDisplay([x,z],[0,-1],y),lit=merchantDisplay([x,z],[0,-1],y);
 const red='#b64725',black='#292620';
 d.block(0,.258,0,1.591,1.009,.727,red,'slats');
 d.panel(0,.285,-.365,1.586,.944,'slats',red);
 d.block(0,.791,-.019,1.644,.068,.716,ink,'board');
 d.block(0,.994,-.273,1.48,.338,.198,red,'board');
 d.panel(0,1.486,-.358,1.487,.66,'bottles');
 d.panel(0,.446,.371,1.425,.469,'sake');
 for(const u of [-.743,.743])d.block(u,1.347,-.233,.068,1.217,.077,red,'board','post');
 // Bottle shoulders and glass streaks share the same lit cabinet. The
 // front three facets form one continuous paper label around the glass.
 for(let i=0;i<9;i++){
  const x=(i-4)*.155,base=.825,h=.267+.018*(i%3),label=i%3?'brew':'reserve';
  const glass=['#465930','#854622','#464039','#1c4a38'][i%4],cap=i%2?'#ddad53':black;
  const p=(j,r,a)=>[x+r*Math.sin((j-1.5)*Math.PI/4),base+a,.158+r*Math.cos((j-1.5)*Math.PI/4)];
  for(let j=0;j<8;j++){
   const tone=j===0?'#948870':j===2?'#74624f':glass;
   const band=(r,b,s,t,color,shade)=>d.quad(p(j,r,b),p(j+1,r,b),p(j+1,s,t),p(j,s,t),color,'paper',shade,1.15);
   band(.058,0,.058,h,tone,.19);
   band(.058,h,.022,h+.055,tone,1.17);
   band(.022,h+.055,.021,h+.119,glass,.55);
   band(.024,h+.119,.024,h+.162,cap,.4);
   if(j<3)d.quad(p(j,.059,.072),p(j+1,.059,.072),p(j+1,.059,h-.036),p(j,.059,h-.036),paper,label,.94,1.05,paper,j/3,(j+1)/3);
  }
  for(let k=1;k<7;k++)d.triangle(p(0,.024,h+.162),p(k,.024,h+.162),p(k+1,.024,h+.162),cap);
 }
 for(let i=-1.5;i<2;i++){
  const u=i*.342;
  d.block(u,1.803,.133,.029,.283,.025,ink,'paper','post');
  const p=(j,r,y)=>[u+r*Math.sin(j*Math.PI/4),y,.133+r*Math.cos(j*Math.PI/4)];
  for(let j=0;j<8;j++){
   lit.quad(p(j,.083,1.503),p(j+1,.083,1.503),p(j+1,.126,1.611),p(j,.126,1.611),paper,'chouchin',.54,1.12);
   lit.quad(p(j,.126,1.611),p(j+1,.126,1.611),p(j+1,.084,1.748),p(j,.084,1.748),paper,'chouchin',1.08,.46);
  }
  for(const h of [1.486,1.764])d.block(u,h,.133,.187,.04,.162,ink,'board');
 }
 d.block(0,1.871,-.194,1.661,.082,.172,ink,'board');
 d.quad([-.847,1.881,.383],[.847,1.881,.383],[.847,2.153,-.379],[-.847,2.153,-.379],steel,'shutter');
 d.panel(0,1.844,.381,1.692,.079,'board',steel);
 fixed.push(d.finish());light.push(lit.finish());
 pending.push({type:'box',args:[x,z,.825,.395,0,y-.29,y+2.161,'yataimura_sake']});
}

// The service strip ends against foliage in Kyotanba photographs 4 and 5.
// Layered sprigs have their own irregular edge in the opaque food-stall batch.
function garden(d){
 const clusters=[[-304.93,33.59,-89.955,1.33],[-303.37,32.827,-89.372,1.173],[-301.24,34.244,-89.945,1.584]];
 const greens=['#456637','#658043','#85984d','#577942','#648846'];
 for(const [x,y,z,r]of clusters){
  d.block(x,(y+29.724)/2,z,.247,y-29.724,.217,'#6a4d38','board','post');
  for(let j=0;j<9;j++){
   const angle=j*2.4,u=x+Math.cos(angle)*r*.729,v=z+Math.sin(angle)*r*.677;
   const h=y+.272*(j-4);
   d.quad([x,h-.92,z],[u,h,v],[u,h+.064,v],[x,h-.795,z],'#674c37','board');
   const p=[u,h+.237,v];
   for(let i=0;i<11;i++){
    const point=(a,k)=>[u+Math.sin(a)*r*k,h+r*k*Math.cos(a),v+.326*Math.sin(a*3+j)];
    const a=i*2*Math.PI/11,b=(i+1)*2*Math.PI/11,tint=greens[(i+j)%greens.length];
    d.triangle(point(a,.512),point(b,.512),p,tint);
    const mid=(a+b)/2,reach=.64+.129*Math.cos(j+i*2.77);
    d.triangle(point(a,.5),point(mid,reach),point(b,.507),tint);
    d.triangle(point(mid-.154,.46),point(mid-.125,reach+.083),point(mid,reach*.811),greens[(i*3+j)%greens.length]);
    if(i%2)d.triangle(point(mid,.46),point(mid+.131,reach+.136),point(b,.527),greens[(i+j*3)%greens.length]);
    else d.triangle(point(a,.372),point(a-.049,.684),point(a+.107,.561),greens[(i*3+j+1)%greens.length]);
   }
  }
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
