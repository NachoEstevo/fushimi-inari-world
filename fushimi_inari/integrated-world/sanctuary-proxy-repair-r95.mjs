import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
const CHOJA='way/305214359';
const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
const box=(o,w,h,d)=>o.isMesh&&near(o.geometry?.parameters?.width,w)&&near(o.geometry?.parameters?.height,h)&&near(o.geometry?.parameters?.depth,d);

export function buildMappedChojaR95(root,features,materials,colliders,{terrainPositions}={}){
 let existing;root.traverse(o=>{if(o.userData.sourceFeature===CHOJA)existing=o;});if(existing)return existing.userData;
 const f=features.buildings.find(b=>b.id===CHOJA),stone=materials.entryStoneMat??materials.stoneMat,red=materials.vermilionMat,white=materials.plasterMat,dark=materials.blackNemakiMat??materials.woodMat,roofSource=materials.roofMat;
 if(!f||!terrainPositions?.length||!stone||!red||!white||!dark||!roofSource)return {builtIds:[],reason:'Mapped Choja footprint, rendered terrain and existing palette required'};
 const p=f.points,x0=Math.min(...p.map(v=>v[0])),x1=Math.max(...p.map(v=>v[0])),z0=Math.min(...p.map(v=>v[2])),z1=Math.max(...p.map(v=>v[2])),x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0-.06,d=z1-z0-.06;
 const terrain=[];for(let i=0;i<terrainPositions.length;i+=9){const a=terrainPositions;if(Math.max(a[i],a[i+3],a[i+6])<x0||Math.min(a[i],a[i+3],a[i+6])>x1||Math.max(a[i+2],a[i+5],a[i+8])<z0||Math.min(a[i+2],a[i+5],a[i+8])>z1)continue;for(let j=0;j<9;j++)terrain.push(a[i+j]);}
 const height=makeShoulderTriangleHeight(terrain),support=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(v=>height(...v)),front=[x-.8,x,x+.8].map(px=>height(px,z1-.2));if([...support,...front].some(y=>!Number.isFinite(y)))return {builtIds:[],reason:'Unresolved rendered Choja support'};
 const floor=front.toSorted((a,b)=>a-b)[1],bottom=Math.min(...support,floor)-.08,g=new THREE.Group();g.name='Mapped Choja shrine R95';g.position.set(x,floor,z);
 const roof=roofSource.clone();roof.side=THREE.DoubleSide;roof.color.set('#4e493c');const batches=new Map();
 const add=(geo,mat)=>{if(geo.index){const old=geo;geo=geo.toNonIndexed();old.dispose();}if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(geo);};
 const part=(ww,h,dd,xx,yy,zz,mat)=>add(new THREE.BoxGeometry(ww,h,dd).translate(xx,yy,zz),mat);
 const sheet=(v,mat)=>{
  const geo=new THREE.BufferGeometry(),uv=[];
  for(let i=0;i<v.length;i+=3)uv.push(v[i]+v[i+1],v[i+2]);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();add(geo,mat);
 };
 const timber=materials.architecturalSurfaceLibrary?.getMaps('timber')?.map;
 const wood=materials.woodMat??new THREE.MeshStandardMaterial({color:'#956746',roughness:.92,map:timber??null});
 part(w*.82,floor+.28-bottom,d*.76,0,(bottom-floor+.28)/2,-.08*d,stone);
 part(w*.856,.104,d*.798,0,.251,-.08*d,stone);
 part(w*.68,2.16,d*.52,0,1.36,-.15*d,white);
 part(w*.712,.108,d*.534,0,.344,-.15*d,dark);
 for(const xx of [-w*.34,w*.34])for(const zz of [-d*.41,-d*.14,d*.11])part(.12,2.55,.12,xx,1.55,zz,red);
 for(const y of [.44,1.24,2.58])part(w*.76,.12,d*.64,0,y,-.15*d,red);
 part(w*.59,1.30,.045,0,1.93,d*.122,dark);
 for(const s of [-1,1]){
  part(w*.218,1.144,.034,w*.136*s,1.91,d*.132,wood);
  for(const y of [1.478,1.985,2.36])part(.223,.042,.044,w*.211*s,y,d*.139,dark);
  part(.102,.168,.052,w*.057*s,1.917,d*.139,dark);
  part(.032,.069,.061,w*.057*s,1.917,d*.142,materials.goldMat??red);
  part(.08,.18,.123,w*.125*s,.37,d*.26,wood);
  part(.221,.164,.641,w*.314*s,2.687,d*.086,red);
  part(.329,.124,.761,w*.314*s,2.801,d*.092,red);
 }
 for(const xx of [-w*.27,0,w*.27])part(.10,1.594,.10,xx,1.905,d*.135,red);
 part(w*.35,.56,.32,0,.72,d*.26,wood);part(w*.39,.10,.38,0,1.03,d*.26,dark);
 // The lower footprint at the end of footway 626177623 lies west of the
 // four-roof group in Pakutaso 81555. Keep the mapped silhouette, without
 // assigning a second photographed name or repeating a votive inscription.
 const ridge=-.17*d;
 const roofY=(xx,zz)=>{
  const t=zz>=ridge?(zz-ridge)/(d/2-ridge):(ridge-zz)/(ridge+d/2);
  return 3.98-1.08*(1-Math.pow(1-t,2))+.10*Math.pow(Math.abs(xx)/(w/2),6);
 };
 const v=[],verges=[],cheeks=[];
 for(const [a,b]of [[-d/2,ridge],[ridge,d/2]])for(let i=0;i<16;i++){
  const za=a+(b-a)*i/16,zb=a+(b-a)*(i+1)/16;
  for(let j=0;j<8;j++){
   const xa=-w/2+j*w/8,xb=-w/2+(j+1)*w/8;
   for(const [xx,zz]of [[xa,za],[xa,zb],[xb,za],[xb,za],[xa,zb],[xb,zb]])v.push(xx,roofY(xx,zz),zz);
  }
  // Close to the sampled curve rather than stacked boxes with exposed ends.
  for(const sign of [-1,1])for(const fascia of [true,false]){
   const l=fascia?za:Math.max(za,-d*.41),r=fascia?zb:Math.min(zb,d*.11);
   if(l>=r)continue;
   const xx=w*(fascia?.5:.34)*sign;
   const point=(z,top)=>[xx,top?roofY(xx,z)-(fascia?0:.003):fascia?roofY(xx,z)-.111:2.44,z];
   const p=point(l,false),q=point(l,true),u=point(r,true),v=point(r,false);
   const out=fascia?verges:cheeks;
   if(sign===1)out.push(...p,...q,...u,...p,...u,...v);
   else out.push(...p,...u,...q,...p,...v,...u);
  }
 }
 sheet(v,roof);sheet(verges,dark);sheet(cheeks,white);
 part(w*.94,.13,.22,0,4.036,ridge,dark);
 for(const t of [-.41,.11]){
  const top=roofY(0,d*t);
  part(w*.68,top-2.44,.055,0,(top+2.44)/2,d*t,white);
 }
 for(let i=-8;i<=8;i++){
  const xx=i*w*.054;
  part(.063,.074,d*.362,xx,roofY(xx,d*.46)-.123,d*.28,red);
  part(.064,.063,.026,xx,roofY(xx,d*.46)-.125,d*.461,white);
 }
 // Match the actual swept roof at every fascia station. One flat centre-Y
 // beam previously detached from the raised edge by about10cm in the render.
 for(const zz of [-d/2+.06,d/2-.06])for(let i=0;i<24;i++){const xx=-w/2+(i+.5)*w/24;part(w/24+.002,.13,.12,xx,roofY(xx,zz)-.055,zz,red);}
 part(.036,.342,.036,0,2.392,d*.184,dark);
 const gold=materials.goldMat??red;
 add(new THREE.SphereGeometry(.093,8,6).translate(0,2.204,d*.184),gold);
 for(const [mat,parts]of batches){const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());geo.computeBoundingSphere();const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);}
 g.userData={sourceFeature:CHOJA,builtIds:[CHOJA],floor,bottom,support,roofSize:[w,d],source:'OSM 305214359 labelled Choja at the end of 626177623',limits:'Mapped lower footprint with inferred nagare roof. Relationship to the photographed upper row unverified.'};root.add(g);
 colliders.push({type:'box',args:[x,z-d*.08,w*.41,d*.38,0,bottom,floor+.28,'mapped_choja_plinth']},{type:'box',args:[x,z-d*.15,w*.34,d*.26,0,floor+.28,floor+2.58,'mapped_choja_body']});return g.userData;
}

export function clearMisplacedSanctuaryProxiesR95(root,colliders,{anchors}={}){
 const marker=root.userData.sanctuaryProxyRepairR95;if(marker)return marker;
 const required=[CHOJA,'way/305214367','way/305214365','way/305214364','way/305214599'];
 const owners=new Set();root.traverse(o=>{if(o.userData.sourceFeature)owners.add(o.userData.sourceFeature);if(o.userData.built===true)for(const id of o.userData.builtIds??[])owners.add(id);});
 const missing=required.filter(id=>!owners.has(id));if(missing.length||!anchors?.length)return {removedGroups:0,removedColliders:0,missing,reason:'Replacement owner/anchor evidence incomplete'};
 const selected=anchors.filter(a=>['romon','gehaiden','naihaiden','honden','okumiya'].includes(a.id));if(!selected.length)return {removedGroups:0,removedColliders:0,reason:'Source precinct anchors unavailable'};
 const specs=[{z:-24.8,tag:'south_subshrine',signature:g=>g.children.length===5&&g.children.some(o=>box(o,3.8,.55,3))&&g.children.some(o=>box(o,3.2,2.4,2.4))&&g.children.some(o=>box(o,4.4,.52,3.6))},{z:-29.8,tag:'south_subshrine',signature:g=>g.children.length===5&&g.children.some(o=>box(o,3.8,.55,3))&&g.children.some(o=>box(o,3.2,2.4,2.4))&&g.children.some(o=>box(o,4.4,.52,3.6))},{z:-35.2,tag:'shinmesha',signature:g=>g.children.length===6&&g.children.some(o=>box(o,3.8,.45,3.4))&&g.children.some(o=>box(o,3.4,2.5,2.8))&&g.children.some(o=>box(o,1.55,.72,.58))}];
 root.updateWorldMatrix(true,true);const pending=[];
 for(const spec of specs){const a=selected.reduce((best,a)=>Math.hypot(15.4-a.source[0],spec.z-a.source[2])<Math.hypot(15.4-best.source[0],spec.z-best.source[2])?a:best),dx=15.4-a.source[0],dz=spec.z-a.source[2],x=a.target[0]+Math.cos(a.yaw)*dx+Math.sin(a.yaw)*dz,z=a.target[2]-Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz,groups=[];
  root.traverse(o=>{if(!o.isGroup||!spec.signature(o))return;const p=o.getWorldPosition(new THREE.Vector3());if(Math.hypot(p.x-x,p.z-z)<.01)groups.push(o);});
  const solids=colliders.filter(c=>c.type==='box'&&c.args.at(-1)===spec.tag&&Math.hypot(c.args[0]-x,c.args[1]-z)<.01);
  if(groups.length!==1||solids.length!==1)return {removedGroups:0,removedColliders:0,reason:'Exact legacy source geometry/collider pairing ambiguous'};pending.push({group:groups[0],solid:solids[0],source:[15.4,spec.z],world:[x,z],tag:spec.tag});
 }
 for(const {group,solid}of pending){group.traverse(o=>{o.userData.legacyShrineConflictRemoved=true;});group.removeFromParent();colliders.splice(colliders.indexOf(solid),1);}
 const record={removedGroups:3,removedColliders:3,records:pending.map(({source,world,tag})=>({source,world,tag})),replacementOwners:required,interactionPruneFlag:'legacyShrineConflictRemoved',provenance:'Exact compressed source signature/anchor transform; actual named mapped replacement owners required; public paths and all real shrine collisions retained'};root.userData.sanctuaryProxyRepairR95=record;return record;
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
