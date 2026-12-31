import {frame} from './kyoto-kiyomizu-timber.mjs';
import {deck,tilt,position,walks,steps} from './kyoto-kenninji-access.mjs';
import {roof,frontage,cedar,charcoal,plaster,iron} from './kyoto-kenninji-timber.mjs';

const boards='#feeacc';
function passage(p,a,b,c,d,full){
 const w=b-a,h=d-c,turn=h>w;
 const n=Math.ceil(Math.max(w,h)/(full?3.6:7.4)),m=Math.ceil(Math.min(w,h)/1.55);
 const wood=frame(p,(a+b)*.5,0,(c+d)*.5,turn?Math.PI/2:0);
 const L=Math.max(w,h),D=Math.min(w,h);
 wood.box(0,-.245,0,L,.462,D,charcoal);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const x=L*(i/n-.5),z=D*(j/m-.5),u=x+L/n,v=z+D/m;
  wood.quad([x,0,v],[u,0,v],[u,0,z],[x,0,z],boards,'square',j===0?.778:.989,j===m-1?.831:1);
 }
 for(const s of [-1,1])wood.box(0,-.074,s*(D*.5+.012),L,.128,.055,cedar);
}

export function gallery(parts,grade,full){
 const p=frame(parts,93.414,deck,-3738.331,tilt);
 for(const rect of walks)passage(p,...rect,full);
 for(const [u,v,len,w,n] of steps){
  const q=frame(p,u,0,v,u<0?-Math.PI/2:0);
  const base=grade(u<0?u-len:u,u<0?v:v+len)-deck;
  for(let i=0;i<n;i++){
   const y=base*(i+.5)/n;
   q.box(0,y-.142,(i+.5)*len/n,w,.268,len/n,'#93877a');
   q.quad([-w/2,y,(i+1)*len/n],[w/2,y,(i+1)*len/n],[w/2,y,i*len/n],[-w/2,y,i*len/n],'#f1edda','stone');
  }
  for(const s of [-1,1]){
   const x=s*(w/2-.035);
   q.beam([x,.051,0],[x,base+.051,len],.113,'#726b63');
   if(full){
    q.beam([x,.761,.033],[x,base+.761,len-.033],.048,cedar);
    for(const z of [.123,len-.123])q.beam([x,base*z/len-.069,z],[x,.798+base*z/len,z],.055,iron);
   }
  }
 }
 // Pillars around the gardens line up with the floor edge. Leave
 // the joints between the walkways free, especially at the stairs.
 for(const [x,z,u,v,count] of [
  [-16.9,-23.519,11.61,-23.519,7],[-17.05,-48.66,-17.05,-44.15,1],
  [-17.05,-41.55,-17.05,-26.13,4],[-14.08,-49.196,10.904,-49.196,6],
  [11.672,-7.02,11.672,-21.118,4],[14.087,-7.02,14.087,-34.61,8],
  [14.143,-38.237,14.143,-48.743,3],[25.577,-38.237,25.577,-48.743,3],
  [14.123,-63.822,14.123,-71.453,2],[25.539,-63.822,25.539,-71.453,2],
  [17.213,-71.813,22.726,-71.813,1],[17.213,-63.285,22.726,-63.285,1],
  [11.646,-52.597,11.646,-71.533,6]
 ]){
  for(let j=0;j<=count;j++){
   const a=x+(u-x)*j/count,b=z+(v-z)*j/count;
   p.box(a,1.494,b,.155,3.127,.162,cedar);
   if(full)p.box(a,2.561,b,.247,.193,.252,charcoal);
  }
 }
 for(const x of [12.88,27.066]){
  const end=x<20?-6.059:-35.759;
  const q=frame(p,x,0,(-74+end)/2,Math.PI/2);
  roof(q,end+74,3.425,2.964,.837,false,'gable');
  for(const s of [-1,1])q.box(0,2.578,1.335*s,end+74,.239,.181,charcoal);
 }
 for(const z of [-73.063,-62.03,-50.628,-36.419]){
  const q=frame(p,19.849,0,z,0);
  roof(q,14.33,3.277,2.963,.842,false,'gable');
  for(const s of [-1,1])q.box(0,2.591,1.271*s,13.751,.241,.18,charcoal);
 }
 for(const x of [11.671,14.087])for(const h of [.328,.673])p.box(x,h,-14.613,.084,.102,16.749,cedar);
}

export function hojo(parts,plots,full){
 const p=frame(parts,93.414,deck,-3738.331,tilt);
 const {w,d}=plots.get(456789063);
 const q=frame(p,-1.411,0,-36.543,0);
 q.box(0,1.373,0,25.387,3.426,20.303,charcoal);
 frontage(q,25.492,20.488,0,3.125,9,7,false,'shoji');
 roof(q,w+1.514,d+1.858,3.817,6.558,full,'shingle');
 for(const side of [-1,1]){
  p.box(-2.491,2.827,-36.397+side*12.851,30.017,.282,.225,charcoal);
  const z=side>0?-24.891:-48.179;
  p.quad([-16.924,2.905,z+1.528],[11.478,2.905,z+1.528],
   [11.478,2.905,z-1.528],[-16.924,2.905,z-1.528],'#c6ae8c','soffit');
 }
 if(full)for(let i=-2;i<=2;i++){
  const x=-1.411+i*2.824;
  p.box(x,.61,-26.011,.068,1.014,.093,cedar);
 }
}

export function honbo(parts,plots,full){
 const p=frame(parts,93.414,deck,-3738.331,tilt);
 const {v}=plots.get(356063985);
 // The kitchen has a prominent transverse white gable behind the
 // entrance eaves. Leave the timber passage to the gardens open.
 const q=frame(p,38.511,0,v,Math.PI/2);
 roof(q,26.19,23.049,3.87,7.472,full,'gable');
 p.box(41.882,1.272,-37.458,10.927,4.054,23.614,plaster);
 p.box(30.434,1.318,-30.462,3.523,4.082,9.768,plaster);
 p.box(32.531,1.149,-43.661,7.642,4.174,11.644,plaster);
 p.box(37.982,3.075,-25.419,19.847,.575,.337,charcoal);
 for(const x of [28.938,31.907,36.741,40.184,43.507,46.781]){
  p.box(x,1.133,-25.333,.241,4.086,.278,cedar);
  p.beam([x,3.391,-24.627],[x,10.898-.646*Math.abs(x-38.54),-24.627],.149,charcoal);
 }
 for(const h of [4.143,5.697,7.251,8.805]){
  const r=(11.343-h)*1.455;
  p.box(38.511,h,-24.581,r*2,.268,.291,charcoal);
 }
 for(const x of [30.382,38.482,41.806,45.129]){
  p.panel(x,1.304,-25.628,3.016,2.966,'lattice');
 }
 const entry=frame(p,34.268,0,-24.436,0);
 roof(entry,7.342,4.713,2.921,1.228,full,'gable');
 entry.panel(0,2.296,1.297,1.974,.681,'lantern');
 for(const s of [-1,1]){
  entry.box(2.428*s,.822,1.341,.202,3.587,.202,cedar);
  entry.box(2.428*s,-.507,1.341,.423,.64,.411,'#908575');
 }
 p.panel(34.128,1.387,-37.812,5.382,2.787,'lattice');
 p.panel(32.22,1.385,-30.731,9.028,2.78,'shoji','#fff6e9',Math.PI/2);
 p.panel(36.376,1.389,-31.643,11.43,2.782,'shoji','#fff6e9',-Math.PI/2);
 if(full){
  p.box(37.037,.179,-23.015,1.246,.186,.129,charcoal);
  p.panel(37.037,.677,-22.934,1.304,.533,'lantern');
  for(const [u,v] of [[31.083,-23.617],[37.629,-23.617]])p.box(u,-.493,v,1.498,.629,.712,cedar);
  p.box(38.611,1.084,-25.194,1.463,.587,.394,cedar);
  p.panel(38.611,1.138,-24.978,1.386,.483,'amida');
 }
}

export function shoin(parts,full){
 for(const [id,u,v,w,d,high] of [
  [485918643,17.864,-80.81,33.659,12.193,3.433],[456789062,19.892,-56.332,10.898,8.46,3.094],
  [456789061,37.179,-63.521,16.729,16.427,3.688],[485918642,-5.971,-76.619,4.039,4.719,2.662],
  [760890617,19.918,-39.981,10.68,4.319,2.871]
 ]){
  const [x,z]=position(u,v),p=frame(parts,x,id===485918642?39.509:deck,z,tilt);
  const hut=id===485918642;
  p.box(0,high*.402,0,w-.154,high+.936,d-.168,plaster);
  frontage(p,w,d,0,high,Math.ceil(w/3.91),Math.ceil(d/4.375),false,hut?'lattice':'shoji');
  roof(p,w+1.32,d+.79,high+.097,Math.min(5,d*.428),false,hut?'shingle':'tile');
 }
 // The west face of the Tōyōbō tea room has a bound bamboo fence.
 if(full){
  const p=frame(parts,93.414,deck,-3738.331,tilt);
  for(let j=0;j<29;j++){
   const z=-79.051+.133*j;
   p.beam([-9.491,-1.324,z],[-9.491,.784+.151*Math.cos(j),z],.097,j%3?'#927445':'#c5ac6c',4);
  }
  for(const h of [-.641,.307])p.box(-9.624,h,-77.23,.077,.088,3.827,charcoal);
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
