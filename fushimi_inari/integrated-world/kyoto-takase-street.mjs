import {railParts} from './keihan-rail-parts.mjs';
import {streetUV,signAspect} from './kyoto-avenue-prints.mjs';
import {takasePlan} from './kyoto-takase-access.mjs';

// This index exists only for the six blocks bordering Kiyamachi. It
// references the PLATEAU edges that actually survived pedestrian clearance.
const frontages=new WeakMap();
function invalidate(book,lots){
 const seen=new Set();
 for(const {z} of lots)seen.add(Math.min(4,Math.floor((book.start-z)/book.pitch)));
 for(const i of seen)book.revision[i]++;
}
function addressBook(source){
 if(!frontages.has(source)){
  const {start,stop}=takasePlan(source);
  frontages.set(source,{lots:new Map(),revision:new Uint32Array(5),start,pitch:(start-stop)/5});
 }
 return frontages.get(source);
}
export function takaseStreet(k,records,source){
 if(![37,38,45,46,53,54,5,6,13,14].includes(k))return;
 const {axis,start,stop,upper}=takasePlan(source);
 if(upper?k>14:k<37)return;
 const lots=[],book=addressBook(source);
 for(const {p,x,z,h} of records){
  if(x< -236||x> -156||z>start||z<stop||h<3.2)continue;
  if(upper&&(z> -4664||z< -5007||z< -4843&&z> -4907))continue;
  const right=x>axis(z),sign=right?-1:1;
  const offset=([u,v])=>(axis(v)-u)*sign;
  const near=Math.min(...p.map(offset));
  if(right?near>16.14||near<10.74:near>6||near<1.25)continue;
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length];
   if(Math.abs(a[1]-b[1])<2.386||Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1])*.364)continue;
   if(Math.min(offset(a),offset(b))>near+.905)continue;
   if((a[1]-b[1])*sign<0)[a,b]=[b,a];
   lots.push({a,b,z,h,sign});
  }
 }
 if(!lots.length)return;
 book.lots.set(k,lots);invalidate(book,lots);
 return {dispose(){if(book.lots.get(k)===lots){book.lots.delete(k);invalidate(book,lots);}}};
}

const fascias=['tea','cafe','noodle','grill','sake','wagashi','ramen'];
const post='#49352c',metal='#464548',ivory='#fff1d6';
function shop(p,ground,{a,b,h,sign}){
 const d=Math.abs(b[1]-a[1]),r=d-.037,l=.037;
 const seed=Math.abs(Math.round(a[1]*457));
 const height=Math.min(2.766,h-.42),frame=seed%4?post:metal;
 function at(s,t,w){
  const x=a[0]+(b[0]-a[0])*s/d,z=a[1]-s*sign;
  return [x+sign*w,ground(x,z)+.107+t,z];
 }
 function strip(a,b,y,k,w,ink,print){
  p.quad(at(a,y,w),at(b,y,w),at(b,k,w),at(a,k,w),ink,print,.942,.824);
 }
 const n=Math.round(d/1.58),w=(d-.074)/n,entry=(seed>>>4)%n;
 strip(l,r,-.185,height,.036,frame);
 for(let i=0;i<n;i++){
  const a=l+w*i,b=a+w;
  const tile=i===entry?'lattice':seed%3?'window':'glass';
  strip(a,b,.029,2.294,.107,ivory,tile);
  strip(a,a+.084,.024,2.31,.154,frame);
  if(i===entry&&sign===-1){
   strip(a+.088,a+.476,.817,1.379,.16,ivory,seed%2?'menu':'teaMenu');
   strip(b-.129,b-.076,.76,1.29,.169,'#dab371');
  }
 }
 strip(l,r,.015,.124,.146,'#837061');
 strip(l,r,2.282,2.476,.321,frame);
 p.quad(at(l,2.465,.511),at(r,2.465,.511),at(r,height,.006),at(l,height,.006),'#50585d');
 if(sign===-1){
  const key=fascias[seed%fascias.length],ratio=signAspect(key);
  const t=Math.min(.508,(d-.497)/ratio),j=t*.5*ratio;
  strip(d/2-j,d/2+j,2.08,2.08+t,.346,'#fff1d9',key);
 }else if(h>6.02){
  // The inward-facing rooms above the Takase have low railings and
  // roll-up blinds instead of lit signs facing the water.
  strip(l,r,3.161,5.492,.064,frame);
  for(let i=0;i<n;i++)strip(l+i*w,l+(i+1)*w,3.248,5.428,.138,ivory,i%3?'lattice':'wood');
  for(const y of [3.246,3.739,3.945])strip(l,r,y,y+.068,.476,post);
  p.quad(at(l,3.214,.103),at(r,3.214,.103),at(r,3.214,.498),at(l,3.214,.498),frame);
  for(let u=l;u<r-.02;u+=.47)strip(u,u+.038,3.198,4.028,.479,post);
 }
}
export function shopRuns(root,source,ground,shops,parts){
 const book=addressBook(source),pitch=book.pitch;
 for(let k=0;k<5;k++){
  const start=book.start-pitch*k,stop=start-pitch;
  const range=w=>w.z<=start&&w.z>stop;
  parts.push({z:(start+stop)*.5,d:pitch*.5,r:78,
   stale(){return this.revision!==book.revision[k];},
   ready(){
    for(const list of book.lots.values())if(list.some(range))return true;
    return false;
   },
   build(){
    const p=railParts(streetUV);
    this.revision=book.revision[k];
    for(const list of book.lots.values())for(const w of list)if(range(w))shop(p,ground,w);
    const mesh=p.flush(root,shops.material,'Kiyamachi · canal shops '+k);
    mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
    return mesh;
   }
  });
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
