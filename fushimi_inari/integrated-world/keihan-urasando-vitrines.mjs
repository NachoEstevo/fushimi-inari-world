// Product vignettes are illustrative. They use the existing merchant sheet,
// shelf lighting and opaque cloth geometry, with no additional render pass.
const wood='#a56138',bamboo='#e3af6f',ink='#452721',paper='#fff3d2';

// Cloth hangs from a T-shaped kimono stand. The projecting sleeve edges,
// crossed collar, obi and hem are separate from the printed fabric.
function kimono(d,x,w,main,lining,sash){
 const z=-.561;
 d.block(x,2.139,z,w,.029,.034,bamboo,'board','rail');
 for(const s of [-1,1]){
  const u=x+s*w*.294;
  d.block(u,1.87,z,w*.347,.496,.039,main,'floral','post');
  d.panel(u,1.645,z+.021,w*.344,.028,'linen',lining);
  d.panel(x+s*w*.46,1.87,z+.021,w*.021,.49,'linen',lining);
  d.panel(x+s*w*.37,2.244,z,.016,.186,'paper',bamboo);
 }
 d.block(x,1.693,z+.049,w*.395,.858,.068,main,'floral','post');
 d.panel(x,1.284,z+.085,.394*w,.043,'linen',lining);
 const at=(u,y,dz)=>[x+u*w,y,z+dz];
 d.triangle(at(-.155,2.126,.086),at(0,1.872,.086),at(.155,2.126,.086),ink);
 d.quad(at(-.057,1.83,.087),at(-.007,1.83,.087),at(.188,2.133,.087),at(.125,2.133,.087),paper);
 d.quad(at(.013,1.83,.089),at(.077,1.83,.089),at(-.118,2.133,.089),at(-.18,2.133,.089),lining);
 d.block(x,1.737,z+.063,w*.42,.19,.085,sash,'linen','post');
 d.panel(x,1.75,z+.109,w*.425,.024,'linen',bamboo);
 d.panel(x,1.75,z+.112,.055,.045,'gift');
 d.quad(at(.061,1.304,.085),at(.082,1.304,.085),at(-.04,1.646,.085),at(-.065,1.646,.085),lining);
}

// Folded paper over visible bamboo ribs, with a single continuous print
// across the creases. Hinge and top are mounted on the backing panel.
function fan(d,x,y,z,r,turn,print,tint){
 const at=(i,k)=>{
  const a=turn-1.16+i*2.32/6;
  return [x+k*r*Math.sin(a),y+k*r*Math.cos(a),z+k*(i%2?.023:-.008)];
 };
 for(let i=0;i<6;i++){
  const low=at(i,.35),next=at(i+1,.35);
  const gain=i%2?1.29:.83;
  d.quad(low,next,at(i+1,1),at(i,1),tint,print,gain*.72,gain,tint,i/6,(i+1)/6);
  const tip=at(i,0);
  d.triangle(tip,low,[low[0]-(low[1]-y)*.091,low[1]+(low[0]-x)*.091,low[2]],bamboo);
 }
 d.block(x,y,(z-.716)/2,.054,.041,z+.762,bamboo,'board','post');
}

function teaTins(d,x,w){
 d.panel(x,1.994,-.729,w*.75,.176,'matcha');
 for(let j=0;j<2;j++){
  const y=1.242+j*.309;
  d.block(x,y,-.622,w,.03,.234,ink,'board','rail');
  for(let i=-1;i<=1;i++){
   const u=x+i*.29*w,r=Math.min(.098,w*.115),z=-.601;
   const at=(k,v)=>[u+r*Math.sin(k*Math.PI/3),y+v,z+r*Math.cos(k*Math.PI/3)];
   for(let k=-2;k<2;k++){
    const q=(k+6)%4;
    d.quad(at(k,.015),at(k+1,.015),at(k+1,.237),at(k,.237),j?'#b0d48d':i===0?'#fdf1df':'#bad0bc','floral',.62,1.28,undefined,q/4,(q+1)/4);
   }
   d.dishTop(Array.from({length:6},(_,k)=>at(k,.237)),'paper',bamboo,0);
   d.panel(u,y+.137,z+r+.001,.067,.163,'uji');
  }
 }
}

const alcoves=['matcha','fan','kimono','matcha','fan'];
export function giftRecess(d,w,kind,i){
 // A narrower shelf still uses the shop's traced illumination. Leave
 // the centre open as far as the back board, including oblique views.
 const side=kind==='entry'&&i%2?1:-1;
 const theme=kind==='entry'?alcoves[i]:kind==='souvenirs'?'fan':i%3===0?'kimono':'matcha';
 const sw=w*.555,span=w-sw,x=side*sw*.5;
 d.panel(-side*span*.5,1.33,-.776,sw,2.58,'shelf','#e5cfab');
 d.panel(x,1.33,-.77,span,2.58,'board','#5e3326');
 d.panel(x,1.736,-.732,span-.12,1.062,'screen',theme==='kimono'?'#fff2c8':'#ffdda5');
 for(const s of [-1,1])d.block(x+s*(span-.093)/2,1.75,-.603,.044,1.127,.29,wood,'board','post');
 d.block(x,1.193,-.582,span-.071,.036,.332,wood,'board','rail');
 d.block(x,2.268,-.714,span-.11,.052,.015,ink,'board','rail');
 d.quad([x-span*.417,2.25,-.704],[x+span*.417,2.25,-.704],[x+span*.417,2.286,-.704],[x-span*.417,2.286,-.704],paper,'paper',1.76,2.16);
 if(theme==='kimono')kimono(d,x,span*.82,i===2?'#ff8f87':'#a6a2dc',i===2?'#8d1629':'#522347','#e5b54d');
 else if(theme==='fan'){
  fan(d,x-.077,1.741,-.638,span*.381,.29,'floral',i%2?'#f88075':'#ffe0d2');
  fan(d,x+.074,1.308,-.556,span*.349,-.23,'floral','#7ccfc3');
 }else teaTins(d,x,span*.84);
}

// A side-handled earthenware pot and a pair of tea bowls on the counter
// by the plant. The narrow spout tips up towards the street.
export function teaService(d,x){
 const y=1.141,z=-.468,tea='#b6c25c',clay='#9e3c20';
 d.block(x-.16,y+.015,z,.808,.03,.345,ink,'board');
 d.panel(x-.16,y+.023,z+.174,.797,.007,'paper',bamboo);
 const u=x-.31;
 const point=(i,r,v)=>[u+Math.sin(i*Math.PI/4)*r,y+v,z+Math.cos(i*Math.PI/4)*r];
 let ring=Array.from({length:8},(_,i)=>point(i,.071,.03));
 for(const [r,h,tint]of [[.126,.11,clay],[.115,.189,clay],[.075,.216,ink],[.09,.226,clay],[.023,.248,clay],[.018,.276,ink]]){
  const top=ring.map((p,i)=>point(i,r,h));
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   d.quad(ring[i],ring[j],top[j],top[i],tint,'flour',h<.12?.54:.96,1.18);
  }
  ring=top;
 }
 d.dishTop(ring,'paper',clay,0);
 for(const sign of [-1,1]){
  const profile=(i,to)=>{
   const a=i*Math.PI/3,r=to?(sign===1?.031:.025):.046;
   return [u+sign*(to?.206:.088),y+(to?(sign===1?.223:.148):.124)+Math.sin(a)*r,z+.028-sign*r*Math.cos(a)];
  };
  const rim=Array.from({length:6},(_,i)=>profile(i,1));
  for(let i=0;i<6;i++)d.quad(profile(i,0),profile(i+1,0),rim[(i+1)%6],rim[i],clay);
  d.dishTop(rim,'paper',sign===1?ink:clay,0);
 }
 for(const s of [-1,1]){
  const at=(i,r,h)=>[x+.117+r*Math.sin(i*Math.PI/4),y+h,z+s*.083+r*Math.cos(i*Math.PI/4)];
  const cup=Array.from({length:8},(_,i)=>at(i,.074,.138));
  for(let i=0;i<8;i++)d.quad(at(i,.051,.03),at(i+1,.051,.03),cup[(i+1)%8],cup[i],paper,'porcelain',.53,1.13,paper,(i%4)/4,(i%4+1)/4);
  d.dishTop(cup,'teaFoam',tea,0);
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
