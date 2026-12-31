// 256 m in the same east/south metre grid as the Fushimi survey.
// Each footprint belongs to one sector, even if its roof crosses a seam.
export const northGrid={west:-700,south:-1550,size:256,cols:4,rows:2};
export const gojoGrid={west:-1724,south:-2830,size:256,cols:8,rows:7,prefix:'gojo/'};
export const higashiyamaGrid={west:324,south:-2062,size:256,cols:5,rows:10,prefix:'higashiyama/'};
export const sanjoGrid={west:-1724,south:-4622,size:256,cols:8,rows:5,prefix:'sanjo/'};
export const okazakiGrid={west:324,south:-4622,size:256,cols:8,rows:5,prefix:'okazaki/'};
export const nijoGrid={west:-3004,south:-3086,size:256,cols:5,rows:11,prefix:'nijo/'};
export const gyoenGrid={west:-1724,south:-5902,size:256,cols:8,rows:6,prefix:'gyoen/'};
export const centralGrid={west:-1724,south:-1550,size:256,cols:8,rows:5,prefix:'central/',
 // The southeast corner is already served by the eight Tōfukuji cells.
 skip:(i,j)=>i>=4&&j<2};
export const westGrid={west:-3004,south:-1038,size:256,cols:9,rows:8,prefix:'west/',
 // The station and Karasuma are in the central district.
 skip:(i,j)=>i>=5&&j>=2};
export const cityGrids={central:centralGrid,west:westGrid,gojo:gojoGrid,higashiyama:higashiyamaGrid,
 sanjo:sanjoGrid,okazaki:okazakiGrid,nijo:nijoGrid,gyoen:gyoenGrid};
export function surveyKey(name){
 return 'kyoto'+name[0].toUpperCase()+name.slice(1)+'Survey';
}
export function sectorAt(x,z,grid=northGrid){
 const {west,south,size,cols,rows}=grid;
 const i=Math.floor((x-west)/size),j=Math.ceil((south-z)/size)-1;
 return i>=0&&i<cols&&j>=0&&j<rows&&!grid.skip?.(i,j)?i+cols*j:-1;
}
export function sectorFile(k,{cols,rows,prefix='',skip}){
 const i=k%cols,j=Math.floor(k/cols);
 return k<0||j>=rows||skip?.(i,j)?null:prefix+'bldg-'+i+'-'+j;
}
function distance(x,z,k,{west,south,size,cols}){
 const dx=x-west-(k%cols+.5)*size,dz=south-z-(Math.floor(k/cols)+.5)*size;
 return Math.hypot(Math.max(0,Math.abs(dx)-size/2),Math.max(0,Math.abs(dz)-size/2));
}

// One construction per district at a time. Navigation can supersede a request between
// download and mesh creation. Never attach an obsolete result to the scene.
export function createSectorStream({load,construct,yieldFrame,report,now=Date.now,grid=northGrid}){
 const {cols,rows}=grid;
 const cells=Array.from({length:cols*rows},(_,k)=>({
  k,name:sectorFile(k,grid),retry:0,dist:Infinity
 }));
 let live=true,job=null,failures=0,released=0;
 function status(){
  let active=0,buildings=0,triangles=0;
  for(const c of cells)if(c.asset){
   active++;buildings+=c.asset.records.length;triangles+=c.asset.stats.triangles;
  }
  report({active,buildings,triangles,released,failures});
 }
 // Overlap the new district's small HTTP requests. Always finish one
 // geometry upload before starting the next, in distance order.
 const limit=grid.prefix?3:1;
 function start(c){
  const controller=new AbortController();
  const result=(async()=>{
   try{return {records:await load(c.name,controller.signal)};}
   catch(error){return {error};}
  })();
  c.request={controller,result};
 }
 function cancel(c){
  c.request?.controller.abort();
  c.request=null;
 }
 async function fill(){
  while(live){
   const time=now(),pending=cells.filter(c=>c.wanted&&!c.asset&&c.retry<=time);
   if(!pending.length)return;
   pending.sort((a,b)=>a.dist-b.dist);
   let capacity=limit-pending.filter(c=>c.request).length;
   for(const c of pending)if(!c.request&&capacity>0){start(c);capacity--;}
   const c=pending.find(c=>c.request),request=c.request;
   const current=()=>live&&c.wanted&&request===c.request;
   try{
    const {records,error}=await request.result;
    if(!current())continue;
    if(error)throw error;
    await yieldFrame();
    if(!current())continue;
    const asset=await construct(records,c.name,c.k);
    if(!current()){asset.dispose();continue;}
    c.asset=asset;
    status();
   }catch(error){
    if(current()){
     c.retry=now()+10000;failures++;status();
     console.warn('Kyoto building sector unavailable',c.name,error);
    }
   }finally{if(c.request===request)c.request=null;}
  }
 }
 function update(x,z,high,retain=false){
  const reach=high?265:215;
  let changed=false,missing=false;
  for(const c of cells){
   if(!c.name)continue;
   c.dist=distance(x,z,c.k,grid);
   c.wanted=c.dist<reach+(c.asset?62:0);
   if(!retain&&!c.wanted&&c.asset){c.asset.dispose();c.asset=null;changed=true;released++;}
   if(!c.wanted)cancel(c);
   else if(!c.asset){
    if(retain)c.retry=0;
    missing=true;
   }
  }
  if(changed)status();
  if(missing&&!job)job=fill().finally(()=>{job=null;});
  return job;
 }
 function dispose(){
  live=false;
  for(const c of cells){cancel(c);c.asset?.dispose();c.asset=null;}
 }
 return {update,dispose,ready:(x,z)=>!!cells[sectorAt(x,z,grid)]?.asset};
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
