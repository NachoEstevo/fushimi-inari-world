import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {merchantPrintTexture,merchantLitPrint} from './keihan-merchant-print.mjs';
import {mioDisplays,mioReturn} from './inari-mio.mjs';
import {inariStationRouteLayout} from './inari-station-route.mjs';
import {markGlazing} from './glazing-mark.mjs';

export const inariStationFrontageId='way/795552041';
// Observed businesses share the road-facing ground floor of mio表参道.
// The dated photos establish their order and equipment categories; exact bay
// dimensions and concealed rear elevations retain the mapped massing estimate.
export function buildInariStationFrontage(root,features,surfaces,materials={},colliders=[]){
 const name='Photo registered Daily Yamazaki and MIO Park frontage',old=root.getObjectByName(name);if(old)return {group:old,...old.userData};
 const feature=features.buildings.find(b=>b.id===inariStationFrontageId);if(!feature)return {built:false,builtIds:[],reason:'mapped mio frontage missing'};
 let layout;try{layout=inariStationRouteLayout(features,surfaces);}catch(error){return {built:false,builtIds:[],reason:'existing paved street unavailable: '+error.message};}if(!layout)return {built:false,builtIds:[],reason:'station route source missing'};
 const points=feature.points.slice(0,-1),height=Number(feature.tags['building:levels'])*3;
 if(points.length!==8||height!==9)return {built:false,builtIds:[],reason:'registered frontage envelope changed'};
 const a=points[6],b=points[7],length=Math.hypot(b[0]-a[0],b[2]-a[2]),t=[(b[0]-a[0])/length,(b[2]-a[2])/length],n=[t[1],-t[0]],yaw=-Math.atan2(t[1],t[0]);
 // Local v is east, outside the registered wall. Interior recesses are v<0.
 const at=(u,v)=>[a[0]+t[0]*u+n[0]*v,a[2]+t[1]*u+n[1]*v],floor=layout.roadHeight(...at(length/2,.7));
 if(length<11.9||length>12.1)return {built:false,builtIds:[],reason:'registered frontage envelope changed'};
 const group=new THREE.Group();group.name=name;
 const tile=new THREE.MeshStandardMaterial({color:'#938278',roughness:.96}),whiteTile=new THREE.MeshStandardMaterial({color:'#c6c6bc',roughness:.95}),charcoal=new THREE.MeshStandardMaterial({color:'#373947',roughness:.85}),white=new THREE.MeshStandardMaterial({color:'#e0e3d9',roughness:.73}),glass=markGlazing(new THREE.MeshStandardMaterial({color:'#526868',roughness:.37,metalness:.18}),'facade','MIO and Daily storefront glazing'),dark=new THREE.MeshStandardMaterial({color:'#363e3b',roughness:.97}),printed=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,roughness:.8,side:THREE.DoubleSide});
 const luminous=merchantLitPrint(root);
 const setMode=mode=>{luminous.emissiveIntensity=mode==='night'?.46:.12;};
 setMode('day');
 const size=32,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,value=(x+Math.floor(y/4)%2*4)%8===0||y%4===0?143:217+(Math.floor(x/8)*13+Math.floor(y/4)*7)%31;data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;}
 const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;tile.map=map;tile.bumpMap=map;tile.bumpScale=.003;whiteTile.map=map;
 const batches=new Map(),pending=[];
 const put=(g,m)=>{const geo=g.index?g.toNonIndexed():g;if(g!==geo)g.dispose();if(!batches.has(m))batches.set(m,[]);batches.get(m).push(geo);};
 const box=(w,h,d,x,y,z,mat,angle=0)=>{if(w<=0||h<=0||d<=0)return;const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,scale=mat===tile?.679:.391;for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(face<2?d:w)/scale,uv.getY(i)*(face===2||face===3?d:h)/scale);}g.rotateY(angle);g.translate(x,y,z);put(g,mat);};
 const fb=(w,h,d,u,y,v,mat)=>{const [x,z]=at(u,v);box(w,h,d,x,floor+y,z,mat,yaw);};
 const wallCollider=(u,w,v,d,y0,y1,tag)=>{const [x,z]=at(u,v);pending.push({type:'box',args:[x,z,w/2,d/2,yaw,floor+y0,floor+y1,tag]});};
 // Preserve the eight-corner source footprint. Only its public east edge is
 // opened; the other sides retain restrained, explicitly inferred massing.
 for(let i=0;i<points.length;i++){
  if(i===6)continue;const p=points[i],q=points[(i+1)%points.length],dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),base=Math.min(surfaces.height(p[0],p[2]),surfaces.height(q[0],q[2]),floor)-.10;
  box(len,floor+height-base,.15,(p[0]+q[0])/2,(floor+height+base)/2,(p[2]+q[2])/2,tile,angle);pending.push({type:'box',args:[(p[0]+q[0])/2,(p[2]+q[2])/2,len/2,.075,angle,base,floor+height,'mapped_mio_wall']});
 }
 // Three ground-floor cheeks bound two real shop bays. Recessed glass and
 // rear closures are physically behind the wall; the public route stays out.
 for(const [u,w]of [[.14,.28],[3.45,.42],[length-.14,.28]]){fb(w,3.25,.45,u,1.625,-.225,whiteTile);wallCollider(u,w,-.225,.45,-.3,3.25,'mapped_mio_store_cheek');}
 fb(length,.60,.30,length/2,3.55,-.15,tile);
 const daily={u0:3.66,u1:length-.28,recess:.42},mio={u0:.28,u1:3.24,recess:1.05};
 for(const bay of [daily,mio]){
  const w=bay.u1-bay.u0,u=(bay.u0+bay.u1)/2;fb(w,.15,bay.recess,u,-.075,-bay.recess/2,whiteTile);fb(w,.15,bay.recess,u,3.10,-bay.recess/2,white);
  fb(w,2.93,.08,u,1.59,-bay.recess,daily===bay?glass:dark);wallCollider(u,w,-bay.recess,.08,0,3.15,'registered_store_rear_glazing');
 }
 // The observed pale base frame meets the paving; the former 125mm void
 // below the glass exposed the unmodelled room behind the shop frontage.
 fb(daily.u1-daily.u0,.125,.08,(daily.u0+daily.u1)/2,.0625,-daily.recess,white);
 const fasciaCenter=(daily.u0+daily.u1)/2,fasciaW=daily.u1-daily.u0+.42;
 fb(fasciaW,.86,.17,fasciaCenter,3.43,.02,charcoal);
 // Source-visible equipment is seated INSIDE the MIO recess so its uncertain
 // exact projection cannot consume the narrow public walking margin.
 const machineU=.89,machineV=-.38,[mx,mz]=at(machineU,machineV);
 const shell={width:.88,height:1.87,depth:.65};
 fb(shell.width,shell.height,shell.depth,machineU,shell.height/2,machineV,white);
 wallCollider(machineU,shell.width,machineV,shell.depth,0,shell.height,'photo_mio_drinks_machine');
 // The interactive panel faces outward. The wall boxes use the opposite
 // normal, so use the measured street normal rather than their rotation.
 const drinkMachine={id:'mio-park-vending',position:[mx,floor,mz],yaw:Math.atan2(n[0],n[1]),
  existingCollider:true,color:'#e0e3d9',shell};
 for(const u of [2.15,2.76]){
  fb(.54,1.48,.46,u,.74,-.25,white);wallCollider(u,.54,-.25,.46,0,1.48,'photo_mio_capsule_stack');
  for(const y of [.39,1.11]){
   fb(.43,.35,.025,u,y+.15,-.006,glass);
   fb(.32,.25,.025,u,y-.19,-.006,white);
  }
 }
 const [displays,lights]=mioDisplays(a,n,floor,daily,mio,length);
 put(displays,printed);put(lights,luminous);
 for(const i of [1,5])put(mioReturn(points[i],points[i+1],floor,i===5),printed);
 const merchantEmitters=[1.58,8.45].map(u=>{const [x,z]=at(u,.535);return [x,floor+2.51,z];});
 // The source photograph shows brick upper floors with recessed galleries.
 // Keep the inherited 9m estimate; bay count and depth are photo estimates.
 for(const level of [3.95,6.5]){
  fb(length,.20,.75,length/2,level,-.375,tile);fb(length,.82,.16,length/2,level+.48,-.08,tile);fb(length,1.84,.08,length/2,level+1.30,-.70,glass);
  for(const u of [.11,length/2,length-.11])fb(.22,2.55,.75,u,level+1.275,-.375,tile);
  fb(length,.16,.82,length/2,level+2.44,-.37,tile);for(const u of [2,4,6,8,10])fb(.06,1.72,.11,u,level+1.39,-.64,charcoal);
 }
 wallCollider(length/2,length,-.70,.10,3.85,height,'mapped_mio_upper_recess');
 const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();put(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,floor+height,0),charcoal);
 for(const [mat,parts]of batches){const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());const mesh=new THREE.Mesh(g,mat);if(mat===printed)mesh.name='MIO and Daily street displays';mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);}
 const surfaceHeight=(x,z)=>{const dx=x-a[0],dz=z-a[2],u=dx*t[0]+dz*t[1],v=dx*n[0]+dz*n[1];return [daily,mio].some(b=>u>=b.u0&&u<=b.u1&&v<=0&&v>=-b.recess)?floor:null;};
 group.userData={built:true,drinkMachine,merchantEmitters,setMode,builtIds:[inariStationFrontageId],surfaceHeight,sourceFeature:inariStationFrontageId,footprint:points,floor,height,publicEdge:6,publicLength:length,storefronts:[{name:'Daily Yamazaki 京都伏見稲荷大社前店',...daily},{name:'MIO Park ミオパーク',...mio}],equipment:['one observed white drinks cabinet','two observed stacked capsule cabinets'],collidersAdded:pending.length,drawBatches:group.children.length,triangles:group.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),provenance:'OSM way795552041 mio表参道, three levels. Townphoto2016 k01102/k01105/k01106 situate the building north of JR and directly west of the first torii. Inspected primary 2021 visitor photographs IMG_5720_20210418.jpg and IMG_5722_20210418.jpg establish Daily Yamazaki fascia/glazing, MIO opening and drinks/capsule cabinets.',inferred:'9m envelope retains existing 3m/storey estimate. Bay widths, gallery depth, glazing subdivisions, equipment dimensions and inset equipment placement are inferred. Hand-drawn typography, generic shelf and bakery artwork, equipment finishes and upper-level services interpret the photographed frontage.',limits:'Shop exterior reflects the dated 2021 photos, not verified 2026 conditions. Interior behind the glass, specific advertising, prices and hidden rear elevations are not reconstructed. Equipment is inset to preserve public clearance. Render review remains root-owned.'};
 root.add(group);colliders.push(...pending);return {group,...group.userData};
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
