import {officeBorder} from './gonden-office-terrace.mjs';
import * as THREE from 'three';
import {pathFrame} from './path-frame.mjs';
import {buildGondenForecourt} from './gonden-forecourt.mjs';
import {buildGondenKitsune} from './gonden-kitsune.mjs';
import {buildToriiInscriptions} from './torii-inscriptions.mjs?v=mountain-walk-3';
import {toriiMaterials} from './torii-materials.mjs';

import {gondenAccessToriiLayout,gondenThreshold} from './gonden-access-torii-layout.mjs';

// The broad stair meets the narrow paved approach. Keep its existing slabs
// and kerbs visible through the centre and fit the two returns below them.
function shoulders(root,layout,apron,materials){
 const {x,z,level,stone,north,south}=apron;
 for(const paved of [true,false]){
   const vertices=[],uv=[];
   const face=(a,b,c,d)=>{
     for(const p of [a,b,c,a,c,d]){vertices.push(...p);uv.push(p[0]/1.8,(p[2]+p[1])/1.8);}
   };
   for(const side of [-1,1]){
     const rows=paved?stone:side<0?north:south;
     const top=paved?-.022:-.053;
     const point=(r,h,d)=>[side*r,h,d];
     const lines=rows.map(([d,r])=>[point(.78,top,d),point(r,top,d),point(r,top-.38,d)]);
     for(let i=1;i<lines.length;i++){
       const a=lines[i-1],b=lines[i];
       const lid=[a[0],a[1],b[1],b[0]],wall=[a[1],a[2],b[2],b[1]];
       face(...(side<0?lid:lid.reverse()));face(...(side<0?wall:wall.reverse()));
     }
   }
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();
   const mesh=new THREE.Mesh(geo,(paved?materials.entryStoneMat:materials.gravelMat)??materials.stoneMat);
   mesh.name=paved?'Gonden · stair shoulders':'Gonden · gravel by the offerings';
   mesh.position.set(x,level,z);mesh.rotation.y=layout.yaw+Math.PI;
   mesh.receiveShadow=true;mesh.userData.publicWalkSupport=true;root.add(mesh);
 }
}

// Below the Chōja-sha lane and the shrine row. Coarse terrain triangles
// fall below its kerbs by nearly two metres. Close the exposed sides down
// to measured ground. Preserve the walking face, lane width and shrine.
function supportNorthLanes(root,surfaces,materials){
 if(!surfaces.renderedFloor)return;
 const path=surfaces.segments.filter(s=>s.id==='way/1213198208'||s.id==='way/1213198209'||
   s.id==='way/105449689'&&s.a[2]< -23||s.id==='way/626177623'||s.id==='way/1133055110'||
   s.id==='way/1133055115'||s.id==='way/1133055114'&&s.a[0]<88.52||
   // The garden turns also interrupt the outer kerb on the lower side.
   s.id==='way/1133055116'||s.id==='way/1392894128'||s.id==='way/1392894129'||
   s.id==='way/301527763'&&s.a[0]<122||s.id==='way/301527764'||s.id==='way/1273979785');
 const vertices=[],uv=[];
 function wall(a,b){
   let h=Infinity;
   for(let i=0;i<=6;i++){
     const y=surfaces.renderedFloor(a[0]+(b[0]-a[0])*i/6,a[2]+(b[2]-a[2])*i/6);
     h=Math.min(h,y-.16);
   }
   if(!Number.isFinite(h)||h>=Math.min(a[1],b[1]))return;
   const c=[a[0],h,a[2]],d=[b[0],h,b[2]];
   for(const p of [c,d,b,b,a,c]){vertices.push(...p);uv.push((p[0]+p[2])/1.4,p[1]/1.4);}
 }
 for(const [i,s] of path.entries()){
   const {startNormal,endNormal,next}=pathFrame(path,i);
   // Inset behind the continuous kerb. At the T junction the kerb is
   // interrupted. The backing must follow the lip of the actual ribbon.
   const kerb=s.id==='way/626177623';
   const [a,b]=[1,-1].map(side=>{
     const w=side*(s.width/2+(kerb ? .096 : 0));
     const point=(p,y,n)=>[p[0]+n[0]*w,y,p[2]+n[1]*w];
     return [point(s.a,s.ya,startNormal),point(s.b,s.yb,endNormal)];
   });
   wall(a[0],a[1]);wall(b[1],b[0]);
   if(!next&&['way/1213198209','way/626177623','way/1133055115','way/1133055114',
     'way/1133055116','way/1273979785'].includes(s.id))wall(a[1],b[1]);
   if(s.id==='way/1133055115')wall(b[0],a[0]);
 }
 if(!vertices.length)return;
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,materials.entryStoneMat??materials.stoneMat);
 mesh.name='Chōja-sha and upper shrine row · lane backing';mesh.receiveShadow=true;root.add(mesh);
}

export function buildGondenAccessTorii(root,legacy,features,surfaces,colliders){
 const layout=gondenAccessToriiLayout(features);if(!layout)return {built:false};
 const existing=root.getObjectByName('Gonden west access torii R66');if(existing)return {built:true,...existing.userData};
 const [x,z]=layout.center,sx=layout.pillarSpan/2.48,sy=layout.height/3.38,sz=sx,c=Math.cos(layout.yaw),s=Math.sin(layout.yaw),half=layout.pillarSpan/2;
 // Keep the beam on the lower stair datum. The pillars sit outside its
 // corridor: their black feet must reach rendered terrain, not a nearby
 // network level projected across the grass. Terrain mesh offset is -.06m.
 const feet=[-1,1].map(sign=>({x:x+sign*half*c,z:z-sign*half*s}));
 const levels=feet.map(p=>{
  const radius=.144*sx,samples=[[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]];
  return Math.min(...samples.map(([dx,dz])=>{const px=p.x+dx,pz=p.z+dz,network=surfaces.height(px,pz),terrain=surfaces.terrainHeight?.(px,pz);return Number.isFinite(terrain)?Math.min(network,terrain-.06):network;}));
 }),base=surfaces.height(x,z);
 const group=new THREE.Group();group.name='Gonden west access torii R66';group.position.set(x,base,z);group.rotation.y=layout.yaw;group.scale.set(sx,sy,sz);
 const finishes=toriiMaterials(legacy,{separateInk:true}),red=new THREE.Mesh(legacy.torii.geometry,finishes.fresh),blackGeometry=legacy.torii.blackGeometry.clone();
 // Preserve the inherited black cap, with only a restrained continuous lift.
 const positions=blackGeometry.attributes.position;for(let i=0;i<positions.count;i++)if(positions.getY(i)>3.15)positions.setY(i,positions.getY(i)+.045*Math.pow(positions.getX(i)/2.1,2));blackGeometry.computeVertexNormals();
 const black=new THREE.Mesh(blackGeometry,legacy.materials.blackNemakiMat);for(const mesh of [red,black]){mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);}
 // Suppress only obsolete generic legacy gate instances at this one station.
 // Dedicated mountain, twin-tunnel and mapped entry gates are separate owners.
 root.updateWorldMatrix(true,true);const hiddenCenters=[],oldPosts=[],matrix=new THREE.Matrix4(),world=new THREE.Matrix4(),point=new THREE.Vector3();let hiddenComponents=0;
 for(const mesh of legacy.toriiMeshes){
  if(!mesh.isInstancedMesh)continue;
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);world.multiplyMatrices(mesh.matrixWorld,matrix);point.setFromMatrixPosition(world);
   if(Math.hypot(point.x-x,point.z-z)>2.8||Math.abs(point.y-base)>5)continue;
   if(!hiddenCenters.some(p=>Math.hypot(p[0]-point.x,p[1]-point.z)<.01)){
    hiddenCenters.push([point.x,point.z]);for(const side of [-1,1]){const p=new THREE.Vector3(side*1.24,0,0).applyMatrix4(world);oldPosts.push([p.x,p.z]);}
   }
   mesh.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));hiddenComponents++;
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
 }
 let removedColliders=0;
 for(let i=colliders.length-1;i>=0;i--){const col=colliders[i];if(col.type==='cylinder'&&col.args.at(-1)==='torii'&&oldPosts.some(p=>Math.hypot(col.args[0]-p[0],col.args[1]-p[1])<.15)){colliders.splice(i,1);removedColliders++;}}
 // Only the two dedication characters are clear in the approach footage.
 const inkShift=.45;
 if(typeof document!=='undefined')buildToriiInscriptions(group,[{m:new THREE.Matrix4().makeTranslation(0,inkShift,0)}],
   {halfSpan:1.24,bottomRadius:.135,topRadius:.122,bottomY:.65-inkShift,topY:3.27-inkShift,frontOnly:true});
 root.add(group);
 const apron=gondenThreshold(surfaces);
 let forecourt;
 if(apron){
  shoulders(root,layout,apron,legacy.materials);
  supportNorthLanes(root,surfaces,legacy.materials);
  forecourt=buildGondenForecourt(root,layout,surfaces,apron.level,colliders);
  forecourt.officeBorder=officeBorder(root,surfaces,features);
 }
 const kitsune=buildGondenKitsune(root,layout,surfaces,colliders);
 for(let i=0;i<feet.length;i++){
  const p=feet[i],depth=base-levels[i];
  if(depth>.015){const foot=new THREE.Mesh(new THREE.CylinderGeometry(.144*sx,.144*sx,depth,16),legacy.materials.blackNemakiMat);foot.position.set(p.x,levels[i]+depth/2,p.z);foot.castShadow=foot.receiveShadow=true;root.add(foot);}
  colliders.push({type:'cylinder',args:[p.x,p.z,.144*sx,levels[i],base+layout.height,'gonden_access_torii']});
 }
 group.userData={...layout,base,kitsune,forecourt,footLevels:levels,hiddenLegacyStations:hiddenCenters,hiddenComponents,removedColliders,provenance:'Exact stair axis/end from OSM; single gate station and dimensions inferred from supplied StreetView. Existing donation variants elsewhere unchanged; no unreadable donor text fabricated.'};
 return {built:true,...group.userData};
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
