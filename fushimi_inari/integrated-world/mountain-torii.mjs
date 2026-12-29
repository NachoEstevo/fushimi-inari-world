import {mountainToriiProfile,toriiInscriptionProfile,toriiInscriptionVariantCount} from './mountain-torii-profile.mjs?v=29c';
import {buildToriiInscriptions} from './torii-inscriptions.mjs?v=mountain-walk-3';
import * as THREE from 'three';
import {pathSampler} from './spatial.mjs';
import {toriiVariation} from './torii-variation.mjs';
import {toriiMaterials} from './torii-materials.mjs?v=29';
import {pathClearance} from './spatial.mjs';
import {mountainGateLayout} from './mountain-gate-spacing.mjs';
import {toriiPosts,toriiClearsPaths} from './torii-clearance.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// Eight transformed corners retain each station's actual orientation and scale.
// Consumers project these points rather than guessing roof width from pillars.
export function toriiVisualBoundsCorners(bounds,matrix){
  const corners=[];
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(new THREE.Vector3(x,y,z).applyMatrix4(matrix).toArray());
  return corners;
}

// The gate follows the walking axis; each lateral nemaki needs its own support
// on the cross-slope. Sample its actual elliptical perimeter, not the path axis.
export function mountainToriiFootSupports(matrix,thickness,surfaces,renderedTerrainHeight){
  return [-1,1].map(side=>{
    const center=new THREE.Vector3(side*1.24,0,0).applyMatrix4(matrix),samples=[center.clone()];
    for(let i=0;i<16;i++){const a=i*Math.PI/8;samples.push(new THREE.Vector3(side*1.24+Math.cos(a)*.144*thickness,0,Math.sin(a)*.144*thickness).applyMatrix4(matrix));}
    const bottom=Math.min(...samples.map(p=>surfaces.sample?.(p.x,p.z)?.height??renderedTerrainHeight?.(p.x,p.z)??surfaces.terrainHeight?.(p.x,p.z)??surfaces.height(p.x,p.z)))-.08;
    return {x:center.x,z:center.z,bottom:Math.min(center.y,bottom),top:center.y+.015};
  });
}

// Index only terrain cells touched by post footprints. The shared sampler's
// two-metre bins otherwise retain the entire mountain for these narrow feet.
export function mountainToriiSupportTriangles(positions,posts){
  const cells=new Map(),size=2,local=[];
  let firstX=Infinity,lastX=-Infinity,firstZ=Infinity,lastZ=-Infinity;
  for(const p of posts)for(let x=Math.floor((p.x-p.radius-.02)/size);x<=Math.floor((p.x+p.radius+.02)/size);x++){
    if(!cells.has(x))cells.set(x,new Set());const column=cells.get(x);
    for(let z=Math.floor((p.z-p.radius-.02)/size);z<=Math.floor((p.z+p.radius+.02)/size);z++){
      column.add(z);firstX=Math.min(firstX,x);lastX=Math.max(lastX,x);firstZ=Math.min(firstZ,z);lastZ=Math.max(lastZ,z);
    }
  }
  if(!cells.size)return local;
  for(let i=0;i<positions.length;i+=9){
    const minX=Math.floor(Math.min(positions[i],positions[i+3],positions[i+6])/size),maxX=Math.floor(Math.max(positions[i],positions[i+3],positions[i+6])/size),minZ=Math.floor(Math.min(positions[i+2],positions[i+5],positions[i+8])/size),maxZ=Math.floor(Math.max(positions[i+2],positions[i+5],positions[i+8])/size);
    if(minX>lastX||maxX<firstX||minZ>lastZ||maxZ<firstZ)continue;
    let needed=false;
    // Keep the same inclusive two-metre bin ownership. Numeric columns avoid
    // allocating a string for every remote terrain bin on every triangle.
    for(let x=minX;x<=maxX&&!needed;x++){
      const column=cells.get(x);if(!column)continue;
      for(let z=minZ;z<=maxZ;z++)if(column.has(z)){needed=true;break;}
    }
    if(needed)for(let j=0;j<9;j++)local.push(positions[i+j]);
  }
  return local;
}

// Six source meshes cover every size and finish along the mountain.
// The colour map follows the wood, with a separate start for each post.
// Keep the existing UVs for fine relief and the original source unchanged.
export function setMountainGrain(g,postVertices){
  const {position:p,normal:n,uv}=g.attributes;
  const grain=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(i<postVertices){
      grain[2*i]=uv.getX(i)+(x>0?.354:0);
      grain[2*i+1]=y*.655+(x>0?.59:0);
    }else{
      // Continuous along a bent beam and on its underside. A tiny
      // skew offsets the annual rings on adjacent planks.
      grain[2*i]=(Math.abs(n.getY(i))>.68?z:y)*1.18+x*.033;
      grain[2*i+1]=x*.542+z*.143;
    }
  }
  g.setAttribute('cedarUv',new THREE.BufferAttribute(grain,2));
}

// Original large torii assets on connected mountain paths. The corridor
// coverage follows the official pilgrimage route; individual gate stations
// remain inferred until each segment is visually surveyed.
export function buildMountainTorii(root,legacy,spatial,surfaces,colliders,{excludeGate,terrainPositions,mountainWood}={}){
  const finishes=toriiMaterials(legacy,{separateInk:true,mountainWood});
  const sections=[
    {from:'okusha',to:'kumataka',spacing:1.35,scale:1.16},
    {from:'kumataka',to:'mitsu',spacing:1.6,scale:1.12},
    {from:'mitsu',to:'yotsu',spacing:1.35,scale:1.10},
    {from:'yotsu',to:'sannomine',spacing:1.6,scale:1.08},
    {from:'sannomine',to:'ninomine',spacing:1.5,scale:1.12},
    {from:'ninomine',to:'summit',spacing:1.7,scale:1.12},
    // This route is generated downhill. The photographed approach from Mitsurugi
    // faces Ichinomine (Living Kyoto, 2019-08-17, https://livingkyo.com/2699/).
    {from:'summit',to:'mitsurugi',spacing:2.1,scale:1.14,reverseInk:true},
    {from:'mitsurugi',to:'gozendani',spacing:2.3,scale:1.12},
    {from:'gozendani',to:'yotsu',spacing:2.2,scale:1.14},
  ];
  const matrices=[],occupied=new Set();
  const routePaths=[spatial.main,spatial.returning].map(points=>({points}));
  // Include all walkable graph edges, so a side route gets the same clearance.
  for(const node of spatial.graph.values())for(const edge of node.edges){
    const next=spatial.graph.get(edge.id);if(next)routePaths.push({points:[node.point,next.point]});
  }
  const nearestPath=pathClearance(routePaths);let omittedForAccess=0;
  const landmarkExclusions=[];
  // The first two merged cylinder components are the original pillars. Change
  // only their radial section, preserving beam shapes and pillar centre lines.
  const cylinder=new THREE.CylinderGeometry(.122,.135,2.62,16);
  const pillarVertices=cylinder.attributes.position.count*2;cylinder.dispose();
  const variants=new Map();
  function geometryFor(source,thickness){
    const key=source.uuid+':'+thickness;if(variants.has(key))return variants.get(key);
    const g=source.clone(),p=g.attributes.position;
    for(let i=0;i<pillarVertices;i++){
      const center=p.getX(i)<0?-1.24:1.24;
      p.setXYZ(i,center+(p.getX(i)-center)*thickness,p.getY(i),p.getZ(i)*thickness);
    }
    g.computeVertexNormals();
    if(finishes.sleeve)setMountainGrain(g,pillarVertices);
    g.computeBoundingSphere();variants.set(key,g);return g;
  }
  const visualBoundsByThickness=new Map();
  const layout=mountainGateLayout(nearestPath);
  function gateBounds(thickness){
    if(!visualBoundsByThickness.has(thickness)){
      const bounds=new THREE.Box3();
      for(const source of [legacy.torii.geometry,legacy.torii.blackGeometry]){
        const geometry=geometryFor(source,thickness);geometry.computeBoundingBox();bounds.union(geometry.boundingBox);
      }
      visualBoundsByThickness.set(thickness,bounds);
    }
    return visualBoundsByThickness.get(thickness);
  }
  for(const [sectionIndex,section] of sections.entries()){
    const route=pathSampler(spatial.connected([section.from,section.to]));
    for(let d=5,index=0;d<route.total-5;index++){
      const station=d,{point,yaw:heading}=route.at(station/route.total),[x,,z]=point;
      const variation=toriiVariation(771+sectionIndex*509,index,.32+sectionIndex*.035);
      const yaw=heading+variation.yaw;
      d+=section.spacing*(1+.12*Math.sin(index*1.7));
      const key=`${Math.round(x)},${Math.round(z)}`;if(occupied.has(key))continue;occupied.add(key);
      // Keep shrine forecourts and junction centers open for branching.
      if(spatial.anchors.some(a=>a.radius&&Math.hypot(x-a.target[0],z-a.target[2])<a.radius*.95))continue;
      const scale=section.scale*(1+.035*Math.sin(index*.83)),y=surfaces.height(x,z)-.025;
      const profile=mountainToriiProfile(sectionIndex,index);
      const sx=scale*variation.width*profile.width,sy=scale*.96*variation.height*profile.height,sz=scale*variation.depth;
      const straight=toriiPosts(x,z,yaw,sx,sz,profile.thickness);
      if(!toriiClearsPaths(straight,nearestPath)){omittedForAccess++;continue;}
      const bounds=gateBounds(profile.thickness);
      const gate=layout.fit({route,d:station,x,z,yaw,sx,sz,thickness:profile.thickness,posts:straight,bounds});
      if(!gate)continue;
      const posts=gate.posts;
      const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),gate.yaw),new THREE.Vector3(sx,sy,sz));
      const reason=excludeGate?.({x,z,posts,visualCorners:toriiVisualBoundsCorners(bounds,m)});
      if(reason){
        // Reject the whole inferred station before geometry, inscriptions or
        // colliders are emitted. Remaining stations retain their positions.
        landmarkExclusions.push({id:`${section.from}-${section.to}:${index}`,sectionIndex,index,
          from:section.from,to:section.to,point:[x,y,z],reason});
        continue;
      }
      layout.accept(gate);
      matrices.push({m,variation,posts,reverseInk:section.reverseInk,thickness:profile.thickness,...toriiInscriptionProfile(sectionIndex,index)});
    }
  }
  const supportTerrain=terrainPositions?.length?mountainToriiSupportTriangles(terrainPositions,matrices.flatMap(e=>e.posts)):[];
  const renderedTerrainHeight=supportTerrain.length?makeShoulderTriangleHeight(supportTerrain):null;
  for(const entry of matrices){
    entry.feet=mountainToriiFootSupports(entry.m,entry.thickness,surfaces,renderedTerrainHeight);
    for(const [i,p]of entry.posts.entries())colliders.push({type:'cylinder',args:[p.x,p.z,p.radius,entry.feet[i].bottom,entry.m.elements[13]+3.4*entry.m.elements[5],'mountain_torii']});
  }
  // Chunk spatially so the whole mountain is not drawn from inside one tunnel.
  const chunks=new Map();
  matrices.forEach(entry=>{const m=entry.m,key=`${Math.floor(m.elements[12]/80)},${Math.floor(m.elements[14]/80)}`;if(!chunks.has(key))chunks.set(key,[]);chunks.get(key).push(entry);});
  // Photographed mountain gates sit on mineral footings below the black sleeve.
  // Reuse its existing map and instanced footprint; individual stations remain inferred.
  let supportCount=0;
  const supportGeometry=new THREE.CylinderGeometry(1,1,1,16),scale=new THREE.Vector3(),rotation=new THREE.Quaternion(),position=new THREE.Vector3();
  for(const chunk of chunks.values()){
    const supports=[];
    for(const entry of chunk){entry.m.decompose(position,rotation,scale);for(const foot of entry.feet){
      if(foot.top-foot.bottom<=.025)continue;
      supports.push(new THREE.Matrix4().compose(new THREE.Vector3(foot.x,(foot.bottom+foot.top)/2,foot.z),rotation,new THREE.Vector3(.144*entry.thickness*scale.x,foot.top-foot.bottom,.144*entry.thickness*scale.z)));
    }}
    if(!supports.length)continue;
    const mesh=new THREE.InstancedMesh(supportGeometry,legacy.materials.entryStoneMat,supports.length);
    mesh.name='Mountain torii mineral foundations';
    // Moss and damp granite darken the feet, most noticeably on exposed
    // downhill caissons. Keep the original collision and sleeve diameters.
    const tint=new THREE.Color();
    supports.forEach((m,i)=>{
      const e=m.elements,shade=.39+.065*Math.sin(e[12]*7+e[14]*11)-Math.min(.13,e[5]*.18);
      mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setRGB(shade*1.05,shade*1.025,shade*.88));
    });
    mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);supportCount+=supports.length;
  }
  for(const chunk of chunks.values())for(const thickness of [1,1.22,1.45]){
    const entries=chunk.filter(e=>e.thickness===thickness);
    for(const [source,material,list] of [
    [legacy.torii.geometry,finishes.fresh,entries.filter(e=>!e.variation.weathered)],
    [legacy.torii.geometry,finishes.weathered,entries.filter(e=>e.variation.weathered)],
    [legacy.torii.blackGeometry,finishes.sleeve??legacy.materials.blackNemakiMat,entries]]){
    if(!list.length)continue;
    const geometry=geometryFor(source,thickness);
    const mesh=new THREE.InstancedMesh(geometry,material,list.length);
    const tint=new THREE.Color();
    list.forEach(({m,variation},i)=>{
      mesh.setMatrixAt(i,m);
      if(source!==legacy.torii.geometry)return;
      const {pigment,tint:value}=variation;
      mesh.setColorAt(i,tint.setRGB(value,value*(.75+.43*pigment),value*(.79+.26*pigment)));
    });
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
  }
  buildToriiInscriptions(root,matrices,{halfSpan:1.24,bottomRadius:.135,topRadius:.122,bottomY:.65,topY:3.27});
  return {sizeCohorts:3,inscriptionVariants:toriiInscriptionVariantCount,count:matrices.length,supportCount,supportTerrainTriangles:supportTerrain.length/9,maxSupportDepth:Math.max(0,...matrices.flatMap(e=>e.feet.map(f=>f.top-f.bottom))),omittedForAccess,
    spacing:layout.stats,omittedForLandmarks:landmarkExclusions.length,landmarkExclusions,
    weathered:matrices.filter(e=>e.variation.weathered).length,sections:sections.length,provenance:'Original geometry, unlettered timber and three inferred size cohorts. Photographed inscription excerpts are reused in inferred positions.'};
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
