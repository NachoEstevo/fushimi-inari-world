import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pathWidth} from '../geography/geo-core.mjs';
import {tamayamaBankLamp} from './tamayama-bank-lamp.mjs';
import {mountainTrunk} from './forest-bark.mjs';
import {leafClusterMaterial} from './leaf-cluster.mjs';

export const tamayamaBankRoots=Object.freeze([[83.7,-27.8],[88.8,-26.7],[92.19,-25.7]]);
export const tamayamaBankLantern=Object.freeze([92.108,-28.9]);
const flightIds=['way/105449693','way/1133055112','way/1133055111','way/649175020'];
const NAME='Tamayama south stair bank landscape R90';

export function buildTamayamaStairLandscape(root,features,surfaces,materials,colliders,trunkMat){
  const old=root.getObjectByName(NAME);if(old)return old.userData;
  if(!features.paths.some(p=>p.id==='way/105449693'))return {trees:[],fence:[],reason:'Main stair source unavailable'};
  const group=new THREE.Group();group.name=NAME;
  const batches=new Map(),pending=[],fence=[],trees=[],skipped=[];
  const timber=new THREE.MeshStandardMaterial({color:'#8a8062',roughness:1});
  const rail=new THREE.MeshStandardMaterial({color:'#7c5038',roughness:.95});
  const bark=trunkMat?.clone()??new THREE.MeshStandardMaterial({roughness:.91});
  bark.vertexColors=true;bark.color.set(trunkMat?.map?'#d2c5b3':'#6d6957');bark.normalScale.set(.58,.58);
  const stone=(materials.entryStoneMat??materials.stoneMat).clone();stone.color.set('#fffefa');stone.roughness=1;stone.vertexColors=true;
  const leaves=typeof document!=='undefined'?leafClusterMaterial().clone():new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:1,side:THREE.DoubleSide});
  leaves.vertexColors=true;leaves.side=THREE.DoubleSide;
  const add=(geometry,material)=>{if(geometry.index){const old=geometry;geometry=geometry.toNonIndexed();old.dispose();}if(!batches.has(material))batches.set(material,[]);batches.get(material).push(geometry);};
  const tube=(a,b,r,mat,sides=7)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const branch=new THREE.CylinderGeometry(r*.82,r,delta.length(),sides);
    if(mat===bark){
      const uv=branch.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,(.5+uv.getY(i)*.39)/3);
      branch.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(uv.count*3).fill(.72),3));
    }
    branch.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
    add(branch.translate(...start.add(end).multiplyScalar(.5).toArray()),mat);
  };
  // Cache only segments intersecting this bank neighbourhood. Low foliage
  // checks many samples once at construction; no per-frame spatial work.
  const walkSegments=features.paths.flatMap(path=>path.points.slice(1).map((b,i)=>{
    const a=path.points[i],dx=b[0]-a[0],dz=b[2]-a[2],half=flightIds.includes(path.id)?2.4:pathWidth(path.tags??{})/2;
    return {a,dx,dz,half,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[2],b[2]),z1:Math.max(a[2],b[2])};
  })).filter(s=>s.x1+s.half>=77&&s.x0-s.half<=96&&s.z1+s.half>=-33&&s.z0-s.half<=-21);
  const nearPath=(x,z,padding)=>walkSegments.some(s=>{
    const radius=s.half+padding;
    if(x<s.x0-radius||x>s.x1+radius||z<s.z0-radius||z>s.z1+radius)return false;
    const t=Math.max(0,Math.min(1,((x-s.a[0])*s.dx+(z-s.a[2])*s.dz)/(s.dx*s.dx+s.dz*s.dz||1)));
    return Math.hypot(x-s.a[0]-s.dx*t,z-s.a[2]-s.dz*t)<radius;
  });
  const bankBuildings=features.buildings.filter(b=>{
    const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[2]);
    return Math.max(...xs)>=77&&Math.min(...xs)<=96&&Math.max(...zs)>=-33&&Math.min(...zs)<=-21;
  });
  const inBuilding=(x,z,padding)=>bankBuildings.some(b=>{
    let inside=false;for(let i=0,j=b.points.length-1;i<b.points.length;j=i++){
      const a=b.points[i],q=b.points[j];if((a[2]>z)!==(q[2]>z)&&x<(q[0]-a[0])*(z-a[2])/(q[2]-a[2])+a[0])inside=!inside;
      const dx=q[0]-a[0],dz=q[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<padding)return true;
    }return inside;
  });
  // Follow the SOUTH bank of the existing broadened west stair, then finish
  // before the public south-turn mouth. The stone retaining edge stays owned
  // by tamayama-stair-borders; no second wall or speculative rock scatter.
  const stakePoints=new Set();
  for(const path of features.paths.filter(p=>flightIds.includes(p.id)))for(let j=1;j<path.points.length;j++){
    const a=path.points[j-1],b=path.points[j],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<.02)continue;
    const nx=-dz/length,nz=dx/length,offset=3.28;
    const n=Math.ceil(length/.28),yaw=-Math.atan2(dz,dx),accepted=[];
    for(let i=0;i<=n;i++){
      const t=i/n,x=a[0]+dx*t+nx*offset,z=a[2]+dz*t+nz*offset;
      if(x<78||x>93.5||nearPath(x,z,.12)||inBuilding(x,z,.12))continue;
      const ground=surfaces.terrainHeight(x,z);if(!Number.isFinite(ground))throw Error('Nonfinite Tamayama bank fence');
      const height=.72+.045*Math.sin(i*2.3+j),base=ground-.06;
      // Uneven narrow stakes and a single brown horizontal rail are directly
      // visible in both June2012 angles; dimensions/endpoints are estimates.
      const key=x.toFixed(3)+','+z.toFixed(3);
      if(!stakePoints.has(key)){tube([x,base-.04,z],[x+.018*Math.sin(i),base+height,z],.032,timber,6);stakePoints.add(key);}
      accepted.push({x,z,base,top:base+height,index:i});
    }
    for(let i=1;i<accepted.length;i++){
      const p=accepted[i-1],q=accepted[i];if(q.index!==p.index+1)continue;
      tube([p.x,p.base+.43,p.z],[q.x,q.base+.43,q.z],.026,rail,6);
      const x=(p.x+q.x)/2,z=(p.z+q.z)/2,len=Math.hypot(q.x-p.x,q.z-p.z);
      pending.push({type:'box',args:[x,z,len/2,.055,yaw,Math.min(p.base,q.base),Math.max(p.top,q.top),'tamayama_bank_low_stakes']});
      fence.push({sourcePath:path.id,a:[p.x,p.base,p.z],b:[q.x,q.base,q.z],height:.72});
    }
  }
  // A small, deterministic set of mature broadleaf silhouettes belongs to
  // the photographed bank. Roots are explicitly inferred, never OSM trees.
  let seed=9017;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const sprays=(cx,cy,cz,rx,ry,rz,count,low=false)=>{
    const positions=[],colors=[],uv=[];
    for(let leaf=0;leaf<count;leaf++){
      const az=rand()*Math.PI*2,v=rand()*2-1,rr=Math.cbrt(rand()),rrad=Math.sqrt(1-v*v)*rr;
      const px=cx+Math.cos(az)*rrad*rx,py=cy+v*rr*ry,pz=cz+Math.sin(az)*rrad*rz,a=rand()*Math.PI*2,w=(.48+rand()*.22)*(low==='edge'?.433:1);
      if(low===true&&(px<79||px>92.452||pz<-30||pz>-23||nearPath(px,pz,.88)||inBuilding(px,pz,.88)))continue;
      const tilt=new THREE.Quaternion().setFromEuler(new THREE.Euler((rand()-.5)*1.8,0,(rand()-.5)*1.8));
      const u=new THREE.Vector3(Math.cos(a)*w,.03,Math.sin(a)*w).applyQuaternion(tilt),v3=new THREE.Vector3(-Math.sin(a)*w*.48,.045,Math.cos(a)*w*.48).applyQuaternion(tilt),center=new THREE.Vector3(px,py,pz),color=new THREE.Color().setHSL(.23+rand()*.055,.23+rand()*.12,.15+rand()*.12);
      for(const p of [center.clone().sub(u),center.clone().add(v3),center.clone().add(u),center.clone().sub(u),center.clone().add(u),center.clone().sub(v3)]){positions.push(...p.toArray());colors.push(color.r,color.g,color.b);}
      uv.push(0,0,0,1,1,1,0,0,1,1,1,0);
    }
    if(!positions.length)return 0;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,leaves);
    return positions.length/18;
  };
  for(const [index,[x,z]]of tamayamaBankRoots.entries()){
    if(nearPath(x,z,.45)||inBuilding(x,z,.5)){skipped.push({kind:'tree',point:[x,z],reason:'mapped public/building clearance'});continue;}
    if(colliders.some(c=>c.type==='cylinder'&&/tree/.test(String(c.args.at(-1)))&&Math.hypot(c.args[0]-x,c.args[1]-z)<2)){skipped.push({kind:'tree',point:[x,z],reason:'existing tree owner'});continue;}
    const y=surfaces.terrainHeight(x,z)-.06,height=7.1+index*.55;
    if(!Number.isFinite(y))throw Error('Nonfinite Tamayama bank tree');
    const radius=(.22+index*.035)/.421;
    add(mountainTrunk().scale(radius,height*.788/9.8,radius).rotateY(index*2.3).translate(x,y,z),bark);
    for(let arm=0;arm<7;arm++){
      const angle=arm*2.39996+index*.7,r=arm===0?0:1.1+(arm%3)*.28,cx=x+Math.cos(angle)*r,cz=z+Math.sin(angle)*r,cy=y+height*(.67+(arm%3)*.07);
      tube([x+.1,y+height*.48,z+.1],[cx,cy,cz],.065,bark);
      sprays(cx,cy,cz,1.9,1.35,1.65,180);
    }
    pending.push({type:'cylinder',args:[x,z,.26+index*.035,y,y+height*.7,'tamayama_bank_tree']});trees.push({point:[x,y,z],height,rootSource:'photo-inferred bank root; not mapped tree node'});
  }
  // Source views show foliage down to the fence, not isolated high crowns.
  // Irregular overlapping branch masses stay behind that fence. These are
  // inferred low growth, not extra mapped trees or a clipped ornamental hedge.
  const understory=[];
  for(const [x,z,rx,rz,height]of [[82.2,-27.5,2.2,1.55,2.7],[85.9,-26.8,2.5,1.8,3.4],[89.4,-25.8,2.4,1.9,3.7],[92,-24.8,1.75,1.4,3.1]]){
    const ground=surfaces.terrainHeight(x,z)-.06;
    if(!Number.isFinite(ground))throw Error('Nonfinite Tamayama bank low foliage');
    const cards=sprays(x,ground+height*.62,z,rx,height*.58,rz,640,true);
    if(cards)understory.push({point:[x,ground,z],height,cards,source:'photo-inferred irregular low/middle branch mass'});
  }
  // A low band of leaves between the stone fence and the ramp kerb.
  // Leave the rest of the grove's placements unchanged.
  if(surfaces.shinmeTurnCut)for(let i=0;i<14;i++){
    const z=-27.797+i*.786,x=92.765+.164*Math.min(1,Math.max(0,(z+25)/3));
    const y=surfaces.height(93.426,z);
    sprays(x,y+.033,z,.134,.212,.416,19,'edge');
  }
  let lantern=null;
  const [lx,lz]=tamayamaBankLantern;
  if(!nearPath(lx,lz,.66)&&!inBuilding(lx,lz,.7)&&!colliders.some(c=>/lantern/.test(String(c.args.at(-1)))&&Math.hypot(c.args[0]-lx,c.args[1]-lz)<1.8)){
    const y=surfaces.terrainHeight(lx,lz)-.06;if(!Number.isFinite(y))throw Error('Nonfinite Tamayama bank lantern');
    const ramp=surfaces.shinmeTurnCut?surfaces.height(93.183,lz):y;
    lantern=tamayamaBankLamp(lx,lz,y,ramp,stone,add,pending);
  }
  let triangles=0;
  for(const [material,parts]of batches){const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());if(!Array.from(geometry.attributes.position.array).every(Number.isFinite))throw Error('Nonfinite Tamayama bank geometry');geometry.computeBoundingSphere();triangles+=geometry.attributes.position.count/3;const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=material!==leaves;mesh.receiveShadow=true;mesh.name=material===leaves?'Tamayama · leaf sprays':material===bark?'Tamayama · cedar stems':'Batched Tamayama bank landscape';group.add(mesh);}
  colliders.push(...pending);group.userData={trees,understory,fence,lantern,skipped,triangles,drawBatches:group.children.length,newColliders:pending.length,
    provenance:'June2012 GoogleStreetView MvihcVb0f466FBJebqyECg actual south180/west270 screenshots and video05:25. South/left-descending bank tied to OSM105449693/1133055112/1133055111/649175020, not the north shrine row. Fence extent, roots, botanical type, stone lantern station and all dimensions are photographic estimates.',
    constraints:'Existing rough stone retaining borders, lower gate, big south continuation gate, shrine row and public step profiles retain their owners. No grass, ornamental hedges, temporary stalls, random boulder fill or new gate.'};
  root.add(group);return group.userData;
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
