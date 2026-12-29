// Derive candidate planting sites, never individual surveyed trees. Rebuild
// after both the north streets and all eight PLATEAU sectors have been made.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {pathWidth} from '../fushimi_inari/geography/geo-core.mjs';
import {insideRing,segmentDistance} from '../fushimi_inari/integrated-world/forest-floor.mjs';

const root=new URL('../fushimi_inari/geography/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',root)));
const xz=([x,,z])=>[x,z];
const cm=n=>Math.round(n*100)/100;

export function siteSurvey(){
 const features=read('features'),source=read('kyoto/north'),obstacles=[];
 const roads=[...features.paths,...source.paths];
 const street=roads.filter(r=>r.tags.name==='本町通');
 function obstacle(p,r=0,closed=true){
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  const x0=Math.min(...xs)-r,x1=Math.max(...xs)+r,z0=Math.min(...zs)-r,z1=Math.max(...zs)+r;
  if(x0> -110||x1< -275||z1< -2020||z0> -200)return;
  obstacles.push({p,r,x0,x1,z0,z1,closed});
 }
 for(const b of features.buildings)obstacle(b.points.map(xz));
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(const b of read('kyoto/bldg-'+i+'-'+j))obstacle(b.p);
 const homes=obstacles.slice();
 const facade=(x,z)=>homes.some(f=>f.x0<x+1.8&&f.x1>x-1.8&&f.z0<z&&f.z1>z&&
  f.p.some((a,i)=>segmentDistance(x,z,a,f.p[i?i-1:f.p.length-1])<1.8));
 for(const way of [...features.water,...source.water]){
  const closed=way.tags.natural==='water';
  obstacle(way.points.map(xz),closed?1:2,closed);
 }
 for(const way of [...roads,...source.rail]){
  const r=way.tags.railway?4:pathWidth(way.tags)/2;
  obstacle(way.points.map(xz),r,way.tags.area==='yes');
 }
 function axis(z){
  for(const {points} of street)for(let i=1;i<points.length;i++){
   const [x,,v]=points[i-1],[u,,w]=points[i];
   if(w!==v&&(w-z)*(v-z)<=0)return x+(u-x)*(z-v)/(w-v);
  }
 }
 function clear(x,z,r){
  const size=r+.2;
  for(const f of obstacles){
   if(f.x1<x-size||f.x0>x+size||f.z1<z-size||f.z0>z+size)continue;
   const {p,closed}=f;
   if(closed&&insideRing(x,z,p))return false;
   for(let i=closed?0:1;i<p.length;i++){
    if(segmentDistance(x,z,p[i],p[i?i-1:p.length-1])<size+f.r)return false;
   }
  }
  return true;
 }
 return {axis,clear,facade};
}

export function locateGardens({axis,clear,facade}){
 let seed=763;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sites=[];
 // Face the street, keep clear of both the road and the storefront wall.
 for(let target=-266;target>=-1970;target-=100){
  const sign=random()<.5?-1:1;
  find: for(let i=0;i<=80;i++){
   const z=target+(i%2?1:-1)*Math.ceil(i/2),center=axis(z);
   if(!Number.isFinite(center)||z< -2000)continue;
   for(const side of [sign,-sign])for(const d of [4.65,4.95,4.35]){
    const x=cm(center+side*d);
    if(clear(x,z,.85)&&facade(x,z)){
     sites.push({x,z,kind:'vending',side,r:.85});
     break find;
    }
   }
  }
 }
 function place(x,z,r,k){
  x=cm(x);z=cm(z);r=cm(r);
  if(z> -220||z< -2000||!clear(x,z,r)||Math.abs(axis(z)-x)<3.61+r)return false;
  if(k==='pot'&&!facade(x,z)&&!sites.some(v=>v.kind!=='pot'&&Math.hypot(v.x-x,v.z-z)<r+v.r+1.3))return false;
  if(sites.some(v=>Math.hypot(v.x-x,v.z-z)<r+v.r+.04))return false;
  sites.push({x,z,r,kind:k,s:Math.floor(random()*65536)});
  return true;
 }
 // Start with deep planting pockets, then fill the narrow strips near house
 // walls. Group ceramic planters in pairs and trios of contrasting heights.
 for(const kind of ['tree','shrub','pot']){
  const tree=kind==='tree',pot=kind==='pot';
  const step=tree?13:pot?8:10;
  for(let z=-222;z> -1998;z-=step*(.55+random())){
   const center=axis(z);
   if(!Number.isFinite(center))continue;
   const side=random()<.5?-1:1;
   for(const sign of [side,-side]){
    const r=tree?1.55+random()*1.24:pot?.29+random()*.21:.64+random()*.55;
    const start=3.64+r+random()*(tree?1.6:.24);
    const end=tree?10+random()*11:pot?9:8;
    let d=start;
    while(d<end&&!clear(center+sign*d,z,r+.02))d+=.33;
    if(d>=end)continue;
    if(!tree){
     while(d+.16<end&&clear(center+sign*(d+.16),z,r+.02))d+=.16;
    }
    const x=center+sign*d;
    if(!place(x,z,r,kind))continue;
    if(pot){
     for(const n of [1,-1])if(n===1||random()<.58){
      const small=.24+random()*.13;
      place(x-sign*.08,z+n*(small+r+.14),small,'pot');
     }
    }else if(!tree&&random()<.68){
     place(x+sign*.06,z+r*1.87,.73*r,'shrub');
    }
    break;
   }
  }
 }
 // The station approach has narrow gaps between terraces. Look for the
 // widest remaining tree pits near the street, keeping sightlines open.
 for(let start=-1550;start> -2000;start-=18){
  search: for(const r of [1.94,1.74,1.52])for(let z=start;z>start-18;z--){
   const center=axis(z);
   if(!Number.isFinite(center)||sites.some(v=>v.kind==='tree'&&Math.abs(v.z-z)<18))continue;
   for(const sign of [-1,1])for(let d=3.78+r;d<6.7;d+=.22){
    if(place(center+sign*d,z,r,'tree'))break search;
   }
  }
 }
 // Leave the verified paired lamps, shop displays and parking lots under
 // hommachi-lanes ownership. Keep seed progression stable further north.
 return sites.filter(site=>site.z< -534).sort((a,b)=>b.z-a.z);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const gardens=locateGardens(siteSurvey());
 writeFileSync(new URL('kyoto/gardens.json',root),JSON.stringify(gardens)+'\n');
 console.log('Hommachi gardens',gardens.length);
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
