import * as THREE from 'three';
import {HIGH_TEXTURES} from './texture-tiers.mjs';

// Both tiers are generated WebP (scripts/prepare-web-assets.py); original PNGs
// are never requested. High has its own file only where the original exceeds
// Balanced's 512 px; elsewhere both tiers name the same Balanced URL. The
// generated listing is bundled, so mapping never probes the network.
export function textureTierURL(url,mode,highTextures=HIGH_TEXTURES){
 const marker='/assets/textures/',at=url.indexOf(marker);if(at<0)return url;
 const rel=url.slice(at+marker.length),high=(mode==='high'||mode==='ultra')&&highTextures.has(rel);
 return url.slice(0,at)+marker+(high?'high/':'balanced/')+rel.replace(/\.png$/i,'.webp');
}

// Image ownership is separate from geometry/collision ownership. Shared maps
// download once; only maps used near the camera are requested. Records track
// the applied URL, so a tier change whose URL is unchanged is a no-op: no
// download, no swap, no upload, no revision.
export function createTextureStreaming({loadImage=url=>new THREE.ImageLoader().loadAsync(url),report=()=>{},audit=false,maxSourceGroupsPerTick=1,highTextures=HIGH_TEXTURES}={}){
 const records=new Map(),sources=new Map();let mode='balanced',users=[],elapsed=1,active=0,queue=[],revision=0,maxUploadGroupTextures=0,maxUploadGroupPixels=0;
 const cells=new Map(),largeUsers=[],ready=[],indexedObjects=new Set();let lastPosition=null,timer=null,lastApply=-Infinity,lastReport=-Infinity,lastReportedPending=0;
 let indexGeneration=0,revisionCache=null,uploadFoliage=null;
 const wanted=r=>textureTierURL(r.url,mode,highTextures);
 const tierOf=url=>url==null?null:/\/assets\/textures\/high\//.test(url)?'high':'balanced';
 const pending=()=>queue.length+active+ready.length;
 // Reporting can serialize many texture clones in audit mode. Keep it off the
 // upload cadence; a transition to idle still publishes the final state.
 function emit(force=false){const now=performance.now(),outstanding=pending();
  if(!force&&now-lastReport<500&&!(outstanding===0&&lastReportedPending>0))return;
  lastReport=now;lastReportedPending=outstanding;
  report({mode,maxUploadGroupTextures,maxUploadGroupPixels,registered:records.size,loaded:[...records.values()].filter(r=>r.current).length,pending:pending(),failed:[...records.values()].filter(r=>r.error).map(r=>r.url),
  ...(audit?{diagnostics:[...records.values()].filter(r=>!r.current||/foliage/i.test(r.url)).map(r=>({file:r.url.split('/').pop(),tier:tierOf(r.current),pending:tierOf(r.pending),users:r.userCount??0,textures:[...r.textures].map(t=>({size:[t.image?.width??0,t.image?.height??0],source:t.source.id,sourceVersion:t.source.version,textureVersion:t.version}))}))}:{})});
 }
 // Clones retain shared Source ownership, including GPU storage reuse in
 // WebGL. Track clones immediately so late/index-appended clones join upgrades.
 function register(r,texture){
  if(r.textures.has(texture))return texture;
  sources.set(texture.source,r);r.textures.add(texture);
  if(!r.groups.has(texture.source))r.groups.set(texture.source,new Set());
  r.groups.get(texture.source).add(texture);
  const clone=texture.clone;
  texture.clone=function(){return register(r,clone.call(this));};
  return texture;
 }
 function applyBatch(job,travel){
  const {r,image}=job;
  let count=0;const started=performance.now();
  while(count<Math.max(1,maxSourceGroupsPerTick)&&performance.now()-started<2){
   const next=job.groups.next();
   if(next.done)return true;
   const textures=next.value;count++;
   maxUploadGroupTextures=Math.max(maxUploadGroupTextures,textures.size);
   maxUploadGroupPixels=Math.max(maxUploadGroupPixels,(image.width??0)*(image.height??0));
   // A shared Source is an atomic resize unit: every old GPU reference must
   // release before its image changes. Splitting a group across render frames
   // would expose new dimensions through still-allocated immutable GL storage.
   for(const texture of textures)if(texture.image?.width!==image.width||texture.image?.height!==image.height)texture.dispose();
   for(const texture of textures){texture.image=image;texture.needsUpdate=true;}
   // Several species first enter the frustum together at Rōmon. Submit one
   // decoded image per streaming tick instead of paying for all their colour
   // and normal maps during that draw. Leave shared clones to the renderer.
   if(uploadFoliage&&textures.size===1&&r.userCount&&/\/foliage_[^/]+\.png$/i.test(r.url)){
    try{uploadFoliage(textures.values().next().value);}
    catch(error){console.warn('Foliage upload deferred',error);}
   }
   // During a trip a single-source map can finish on this tick. No need
   // for an empty tick to exhaust the iterator. Uploads remain 50 ms apart.
   if(travel&&r.groups.size===1)return true;
  }
  return false;
 }
 // Decoding can complete together; pace texture invalidation as well as network
 // refill so resuming after arrival never uploads an entire completed batch.
 function schedule(){if(timer===null&&(queue.length||ready.length))timer=setTimeout(()=>{timer=null;drain();},50);}
 function drain(travel=false){
  if(ready.length&&performance.now()-lastApply>=50){
   const job=ready[0],{r,url:loadedURL}=job;
   if(wanted(r)!==loadedURL){ready.shift();r.ready=false;request(r);}
   else {
    if(!job.groups){r.current=null;job.groups=r.groups.values();}
    if(applyBatch(job,travel)){
     r.current=loadedURL;r.ready=false;r.appliedVersion++;revision++;ready.shift();
    }
    lastApply=performance.now();
   }
  }
  if(active<(travel?4:2)&&queue.length){const r=queue.shift(),url=wanted(r);r.queued=false;
   if(r.current!==url&&!r.pending){
    if(r.images.has(url)){r.ready=true;ready.push({r,image:r.images.get(url),url});}
    else {active++;r.pending=url;
     let transfer;try{transfer=loadImage(url);}catch(error){transfer=Promise.reject(error);}
     Promise.resolve(transfer).then(image=>{r.images.set(url,image);r.error=null;
      if(wanted(r)===url){r.ready=true;ready.push({r,image,url});}
     }).catch(error=>{r.error=String(error);console.warn('Texture unavailable',url,error);}).finally(()=>{active--;r.pending=null;if(wanted(r)!==url)request(r);schedule();emit();});
    }
   }
  }
  schedule();emit();
 }
 function request(r){if(r.current===wanted(r)||r.pending||r.queued||r.ready||r.error)return;r.queued=true;queue.push(r);}
 function load(url){
  const absolute=new URL(url,import.meta.url).href;let r=records.get(absolute);
  if(!r){r={url:absolute,textures:new Set(),groups:new Map(),images:new Map(),appliedVersion:0};records.set(absolute,r);}
  // These maps supply the painted wood color on otherwise white materials.
  // Keep that material identity while a nearby image loads (or fails), without
  // tinting stone gates or changing normal/roughness map semantics.
  const painted=/\/(?:wood_vermilion_shuiro_color|torii_weathered_kanji_color|Torii_Kanji_Column_BaseColor)\.png$/i.test(new URL(absolute).pathname);
  const rgba=/normal/i.test(url)?[128,128,255,255]:painted?[190,49,25,255]:[255,255,255,255];
  const canvas=typeof document==='undefined'?{width:1,height:1,data:new Uint8Array(rgba)}:document.createElement('canvas');
  canvas.width=canvas.height=1;
  const ctx=canvas.getContext?.('2d');if(ctx){ctx.fillStyle=`rgb(${rgba.slice(0,3).join(',')})`;ctx.fillRect(0,0,1,1);}
  const texture=new THREE.Texture(canvas);
  if(r.current)texture.image=r.images.get(r.current);
  texture.needsUpdate=true;return register(r,texture);
 }
 function index(scene,{append=false}={}){
  // Deferred assets already belong to the live scene. Index their own subtree
  // without revisiting every static mesh and recomputing instanced bounds.
  indexGeneration++;revisionCache=null;
  if(!append){users=[];cells.clear();largeUsers.length=0;indexedObjects.clear();for(const r of records.values())r.userCount=0;}
  lastPosition=null;elapsed=1;scene.updateWorldMatrix(true,true);scene.traverse(o=>{
  if(!o.geometry||indexedObjects.has(o))return;const used=new Set();
  for(const m of [o.material].flat().filter(Boolean))for(const t of Object.values(m)){if(!t?.isTexture)continue;const r=sources.get(t.source);if(r){register(r,t);used.add(r);}}
  if(!used.size)return;indexedObjects.add(o);
  if(o.isInstancedMesh)o.computeBoundingSphere();else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  const sphere=(o.boundingSphere??o.geometry.boundingSphere).clone().applyMatrix4(o.matrixWorld);
  const user={sphere,used};users.push(user);for(const r of used)r.userCount++;
  const minX=Math.floor((sphere.center.x-sphere.radius)/260),maxX=Math.floor((sphere.center.x+sphere.radius)/260);
  const minZ=Math.floor((sphere.center.z-sphere.radius)/260),maxZ=Math.floor((sphere.center.z+sphere.radius)/260);
  if((maxX-minX+1)*(maxZ-minZ+1)>64)largeUsers.push(user);
  else for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(user);}
 });}
 function nearbyRecords(position){
  const nearby=new Set(largeUsers),result=new Set();
  for(let x=Math.floor((position.x-264)/260);x<=Math.floor((position.x+264)/260);x++)
   for(let z=Math.floor((position.z-264)/260);z<=Math.floor((position.z+264)/260);z++)for(const u of cells.get(x+','+z)??[])nearby.add(u);
  for(const {sphere,used}of nearby)if(sphere.distanceToPoint(position)<264)for(const r of used)result.add(r);
  return result;
 }
 // A probe depends on local applied images, not distant downloads. The global
 // counter invalidates this one-point query cache without entering its value.
 function revisionAt(position){
  const {x,y,z}=position,cached=revisionCache;
  if(cached&&cached.x===x&&cached.y===y&&cached.z===z&&cached.revision===revision&&cached.indexGeneration===indexGeneration)return cached.value;
  const images=[...nearbyRecords(position)].map(r=>[r.url,r.current??null,r.appliedVersion]);
  images.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  const value=JSON.stringify(images);revisionCache={x,y,z,revision,indexGeneration,value};return value;
 }
 function prefetch(position){const nearby=nearbyRecords(position);for(const r of nearby)request(r);schedule();return nearby;}
 async function prepareAt(position,{timeoutMs=20000,signal}={}){
  signal?.throwIfAborted();
  const selected=prefetch(position),start=performance.now();
  while([...selected].some(r=>r.current!==wanted(r)&&!r.error)){
   signal?.throwIfAborted();
   // A completed record may belong to the previous tier when quality changes
   // during preparation. It has no pending transfer to enqueue the new tier.
   // Re-request this destination only; never reindex or wait for global idle.
   for(const r of selected)request(r);
   // Only the travel dialog supplies a signal. Let its paused scene
   // overlap decoding with uploads. Walking retains its normal budget.
   if(signal)drain(true);else schedule();
   if(performance.now()-start>timeoutMs)throw new Error('Destination textures are still preparing; retry the checkpoint.');
   await new Promise(resolve=>setTimeout(resolve,25));
  }
  emit(true);return {textures:selected.size,failed:[...selected].filter(r=>r.error).length};
 }
 function update(position,dt=1){elapsed+=dt;if(elapsed<.5)return;elapsed=0;
  // Static worlds need another residency query only after camera movement,
  // reindexing, or a tier change. Query nearby cells, not every world mesh.
  if(!lastPosition||lastPosition.distanceToSquared(position)>=16){
   lastPosition=position.clone();prefetch(position);
  }
  drain();
 }
 return {load,index,update,prefetch,prepareAt,revisionAt,
  setFoliageUploader(fn){uploadFoliage=fn;},
  setMode(next){mode=next==='high'||next==='ultra'?'high':'balanced';elapsed=1;lastPosition=null;for(const r of records.values())r.error=null;},async prepare(scene,position){index(scene);update(position);while(pending())await new Promise(resolve=>setTimeout(resolve,25));emit(true);},get stats(){return {registered:records.size,users:users.length,revision,pending:pending(),maxUploadGroupTextures,maxUploadGroupPixels};}};
}
export const textureStreaming=createTextureStreaming({audit:typeof location!=='undefined'&&(new URLSearchParams(location.search).has('audit')||new URLSearchParams(location.search).has('textureAudit')),report:value=>{if(typeof document!=='undefined')document.body.dataset.textureStreaming=JSON.stringify(value);}});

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
