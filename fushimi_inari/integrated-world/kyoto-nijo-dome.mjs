import * as THREE from 'three';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {concourse,tickets,ticketGates} from './kyoto-nijo-plaza.mjs';

const white='#e6e3d9',iron='#556674',timber='#a16e3b',amber='#ba8549',base='#b3b1a8',dark='#34444f';
const x=-2823.61,z=-4885.739,yaw=Math.PI/2-.0268;
const entry=(parts,grade)=>frame(parts,x,grade(x,z),z,yaw);

// Kyoto City's elevating-the-line brochure gives a 60 × 28 m roof,
// 18.4 m to the crown. The eastern profile echoes an amigasa-mon,
// with curved glulam chords suspended on inclined steel trusses.
// https://pamphlet.sub.jp/Hp_Koutsu/KO-/KO-009/KO-009.pdf#page=3
// https://www.urabesekkei.jp/projects/294/
export function dome(parts,grade,full){
 const p=entry(parts,grade),n=full?24:16;
 function arch(j,v,drop=0){
  const t=j*2/n-1;
  return [30*t,18.4-5.726*t*t-.812*(v/14)**2-drop,v];
 }
 for(let j=0;j<n;j++){
  const a=(v,d)=>arch(j,v,d),b=(v,d)=>arch(j+1,v,d);
  for(const s of [-1,1]){
   const v=14*s;
   p.quad(a(0),b(0),b(v),a(v),j%2?'#456378':'#425e72');
   p.quad(a(0,.268),b(0,.268),b(v,.268),a(v,.268),j%3?timber:amber);
   p.quad(a(v,.272),b(v,.272),b(v),a(v),'#294b65');
   p.beam(a(v,.358),b(v,.358),.146,timber);
   p.beam(a(v,1.46),b(v,1.46),.132,amber);
   const low=j%2?1.46:.356,high=j%2?.356:1.46;
   p.beam(a(v,low),b(v,high),.114,timber);
   if(full){
    p.beam(a(v,.337),a(v,1.46),.087,amber);
    p.beam(a(v*.712,1.496),b(v*.712,1.496),.121,timber);
    p.beam(a(v*.712,high),b(v*.712,low),.099,amber);
    p.beam(a(v*.712,1.496),a(v,1.461),.098,timber);
    p.beam(a(0,.341),a(v,.341),.104,timber);
    if(j%2===0)p.beam(a(-1.1*s,.364),a(v*.713,1.426),.104,amber);
   }
   if(j%2===0)p.beam(a(0,1.223),a(v,1.457),.137,timber);
  }
 }
 for(const s of [-1,1]){
  for(let i=-3;i<=3;i++){
   const u=i*8.28,v=10.92*s;
   const at=(off,d)=>arch((u+off+30)*n/60,v+d*s,1.35);
   p.box(u,5.527,v,.568,2.718,.579,white);
   for(const k of [-1,1]){
    const A=[u+k*.147,6.531,v],B=at(3.877*k,2.762);
    p.beam(A,B,.205,white);p.beam(A,at(3.877*k,-2.3),.152,white);
    if(!full)continue;
    p.beam(A,at(4.259*k,2.982),.08,iron);
    p.beam(at(3.886*k,2.75),at(3.886*k,-2.289),.117,iron);
    p.beam([u+k*.58,7.574,v+.16*s],at(.141*k,.026),.062,white);
   }
  }
  for(let j=0;j<12;j++){
   const u=-29.59+j*4.933,v=10.643*s;
   p.quad([u,5.693,v],[u+4.933,5.693,v],[u+4.933,7.454,v],[u,7.454,v],white,'cement');
   if(full)p.panel(u+2.466,7.891,v,4.846,.839,'glass','#d3e4eb');
  }
  p.box(0,7.428,10.71*s,59.26,.167,.341,iron);
  const front=frame(p,0,0,s*12.114,s>0?0:Math.PI);
  front.box(0,6.447,0,9.796,2.288,.43,dark);
  front.panel(0,6.449,.233,9.514,2.141,'station');
  for(const k of [-1,1])front.beam([3.891*k,5.513,-.15],[3.891*k,5.115,-2.411],.136,iron);
 }
}

export function platform(parts,grade,full,source){
 const ring=source.nijoStations.find(t=>t.id==='way/160731953').points.slice(0,-1);
 const deck=ring.map(([x,,z])=>[x,grade(x,z)+7.081,z]);
 const outline=ring.map(([x,,z])=>new THREE.Vector2(x,z));
 for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(outline,[]))parts.tri(deck[c],deck[b],deck[a],base);
 for(let j=0;j<deck.length;j++){
  const a=deck[j],b=deck[(j+1)%deck.length],dz=b[2]-a[2];
  const at=([x,y,z],w,h)=>[x-w*Math.sign(dz),y+h,z];
  parts.quad(at(a,0,-1.921),at(b,0,-1.921),b,a,'#8e8f87');
  if(Math.abs(dz)<4.982)continue;
  for(const [u,v,t]of [[.072,.21,white],[.363,.673,'#dfac39']]){
   parts.quad(at(a,u,.062),at(b,u,.062),at(b,v,.062),at(a,v,.062),t);
  }
 }
 // Narrow ordinary shelters continue beyond the timber vault.
 for(const [lo,hi]of [[-4803.089,-4856.133],[-4915.478,-5009.042]]){
  const n=Math.ceil(Math.abs(hi-lo)/9);
  let last;
  for(let i=0;i<=n;i++){
   const z=lo+(hi-lo)*i/n,xs=[];
   for(const [j,[a,,b]]of ring.entries()){
    const [u,,v]=ring[(j+1)%ring.length];
    if((z<b)!==(z<v))xs.push(a+(u-a)*(z-b)/(v-b));
   }
   const x=(Math.max(...xs)+Math.min(...xs))/2,y=grade(x,z)+7.069;
   const at=(s,h)=>[x+2.957*s,y+h,z];
   parts.box(x,y+1.672,z,.217,3.404,.217,iron);
   parts.box(x,y+3.141,z,5.881,.168,.177,white);
   if(last)for(const s of [-1,1]){
    parts.quad(last(s,3.441),at(s,3.441),at(0,3.651),last(0,3.651),'#778a95');
    parts.quad(last(s,3.19),at(s,3.19),at(s,3.443),last(s,3.443),iron);
   }
   last=at;
  }
 }
 const p=entry(parts,grade);
 for(const i of [-1,1])for(let j=-2;j<=2;j++){
  const u=j*11.471,v=1.186*i;
  p.box(u,9.676,v,.14,4.94,.133,iron);
  p.panel(u,9.719,1.291*i,2.831,.81,'line','#fff',i>0?0:Math.PI);
  if(full)p.box(u,7.426,.754*i,3.353,.284,.565,'#af9a81');
 }
}

function frontage(p,full){
 for(const s of [-1,1]){
  const len=s>0?55.931:30.116;
  p.box((len*.5+4.386)*s,1.955,0,len,5.334,20.198,base);
  const bays=Math.round(len/3.974);
  for(let i=0;i<bays;i++){
   const u=(4.391+(i+.5)*len/bays)*s,w=len/bays;
   p.panel(u,2.013,10.154,w-.035,4.116,i%4===1?'shop':'glass','#d4d0c6');
   p.panel(u,2.406,-10.131,w-.024,4.883,i%4===3?'glass':'cement',white,Math.PI);
   if(full||i%2===0)p.box(u-w*.5,2.497,10.21,.238,5.409,.276,'#948e7e');
  }
  p.box((len*.5+4.386)*s,.194,10.248,len,.427,.327,'#75695d');
 }
 p.box(12.861,5.166,0,95.591,1.192,21.871,base);
 p.box(0,4.758,0,8.922,.571,26.826,'#c3bbb0');
 for(const s of [-1,1]){
  p.box(2.027,4.653,s*11.288,65.15,.465,4.264,iron);
  p.box(2.027,4.832,s*13.315,65.242,.392,.291,white);
 }
}
export function passage(parts,grade,full){
 const p=entry(parts,grade);
 frontage(p,full);
 concourse(parts,grade,x,z,9.39,34.967,yaw,3,11,'#ecdcc6',true);
 concourse(parts,grade,-2810.426,-4880.203,52.81,5.392,yaw,17,2,'#e2dacf');
 for(const s of [1,-1]){
  const q=frame(p,0,0,0,s===1?-Math.PI/2:Math.PI/2);
  q.panel(0,2.278,-4.33,19.885,4.372,'cement','#b6b6ad');
  for(let i=-4;i<=4;i++){
   q.box(i*2.127,2.102,-4.214,.164,4.601,.23,iron);
   q.panel(i*2.127,2.031,-4.197,2.073,3.871,s===1?'glass':i%3?'shop':'glass');
  }
  for(let j=-2;j<=2;j++){
   const v=j*4.666;
   q.box(v,4.303,1.963,4.136,.111,.389,'#aaa69e');
   q.quad([v-1.988,4.224,1.807],[v+1.988,4.224,1.807],[v+1.988,4.224,2.114],[v-1.988,4.224,2.114],white,'beacon');
  }
 }
 const q=frame(p,4.054,0,.127,-Math.PI/2);
 ticketGates(frame(q,0,0,.136,0),5,full);tickets(frame(q,6.535,0,-.031,0),full);
 q.box(0,3.377,.143,3.674,1.165,.27,dark);
 q.panel(0,3.381,.289,3.552,1.043,'way');
 q.panel(-3.127,3.381,.221,.823,.823,'clock');
 if(full){
  for(const s of [-1,1])q.beam([1.537*s,3.81,.131],[1.537*s,4.546,.131],.049,iron);
  const v=frame(p,-3.532,0,-6.821,Math.PI/2);
  for(const i of [-1,0,1]){
   v.box(i*1.127,.99,-.27,1.08,2.001,.683,i?'#225477':'#a73f2c');
   v.panel(i*1.127,1.042,.084,1.012,1.82,'vendor');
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
