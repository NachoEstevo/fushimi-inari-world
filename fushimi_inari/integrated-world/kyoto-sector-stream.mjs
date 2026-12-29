// 256 m in the same east/south metre grid as the Fushimi survey.
// Each footprint belongs to one sector, even if its roof crosses a seam.
export const northGrid={west:-700,south:-1550,size:256,cols:4,rows:2};
export function sectorAt(x,z){
 const {west,south,size,cols,rows}=northGrid;
 const i=Math.floor((x-west)/size),j=Math.ceil((south-z)/size)-1;
 return i>=0&&i<cols&&j>=0&&j<rows?i+cols*j:-1;
}
function distance(x,z,k){
 const {west,south,size,cols}=northGrid;
 const dx=x-west-(k%cols+.5)*size,dz=south-z-(Math.floor(k/cols)+.5)*size;
 return Math.hypot(Math.max(0,Math.abs(dx)-size/2),Math.max(0,Math.abs(dz)-size/2));
}

// One construction at a time. Navigation can supersede a request between
// download and mesh creation. Never attach an obsolete result to the scene.
export function createSectorStream({load,construct,yieldFrame,report,now=Date.now}){
 const {cols,rows}=northGrid;
 const cells=Array.from({length:cols*rows},(_,k)=>({
  k,name:'bldg-'+k%cols+'-'+Math.floor(k/cols),retry:0,dist:Infinity
 }));
 let live=true,job=null,controller=null,loading=null,failures=0,released=0;
 function status(){
  let active=0,buildings=0,triangles=0;
  for(const c of cells)if(c.asset){
   active++;buildings+=c.asset.records.length;triangles+=c.asset.stats.triangles;
  }
  report({active,buildings,triangles,released,failures});
 }
 async function fill(){
  while(live){
   let c;
   for(const candidate of cells){
    if(!candidate.wanted||candidate.asset||candidate.retry>now())continue;
    if(!c||candidate.dist<c.dist)c=candidate;
   }
   if(!c)return;
   loading=c;controller=new AbortController();
   try{
    const records=await load(c.name,controller.signal);
    if(!live||!c.wanted)continue;
    await yieldFrame();
    if(!live||!c.wanted)continue;
    c.asset=construct(records,c.name);
    status();
   }catch(error){
    if(!controller.signal.aborted){
     c.retry=now()+10000;failures++;status();
     console.warn('Kyoto building sector unavailable',c.name,error);
    }
   }finally{loading=controller=null;}
  }
 }
 function update(x,z,high){
  const reach=high?265:215;
  let changed=false,missing=false;
  for(const c of cells){
   c.dist=distance(x,z,c.k);
   c.wanted=c.dist<reach+(c.asset?62:0);
   if(!c.wanted&&c.asset){c.asset.dispose();c.asset=null;changed=true;released++;}
   if(c.wanted&&!c.asset)missing=true;
  }
  if(loading&&!loading.wanted)controller.abort();
  if(changed)status();
  if(missing&&!job)job=fill().finally(()=>{job=null;});
  return job;
 }
 function dispose(){
  live=false;controller?.abort();
  for(const c of cells)if(c.asset){c.asset.dispose();c.asset=null;}
 }
 return {update,dispose,ready:(x,z)=>!!cells[sectorAt(x,z)]?.asset};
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
