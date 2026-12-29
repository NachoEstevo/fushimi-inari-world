import * as THREE from 'three';
import {buildToriiInscriptions} from './torii-inscriptions.mjs?v=mountain-walk-3';
import {senbonLanterns} from './senbon-lanterns.mjs';
import {myobuDimensions as D,myobuLayout} from './myobu-layout.mjs';
import {myobuTimber,myobuLacquer} from './myobu-timber.mjs';
import {myobuPlaques} from './myobu-plaque.mjs';

const up=new THREE.Vector3(0,1,0);
function batch(root,name,geometry,material,entries){
  const mesh=new THREE.InstancedMesh(geometry,material,entries.length);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  for(const [index,{matrix,tint}] of entries.entries()){
    mesh.setMatrixAt(index,matrix);
    if(tint)mesh.setColorAt(index,tint);
  }
  mesh.computeBoundingSphere();root.add(mesh);
  return geometry.index.count*entries.length/3;
}

function baseMaterial(materials){
  const source=materials.entryStoneMat??materials.stoneMat;
  const stone=source.clone();stone.color.set(0xfffcef);stone.roughness=.91;
  return stone;
}

// Contact is checked against the rendered triangles around the whole
// footing. One common level carries both shafts, on different stone bases.
function feet(gate,floor){
  return gate.feet.map(([x,z])=>{
    let low=floor(x,z),high=low;
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      const y=floor(x+gate.radius*Math.cos(a),z+gate.radius*Math.sin(a));
      low=Math.min(low,y);high=Math.max(high,y);
    }
    return {x,z,high,low:low-.083};
  });
}

export function buildMyobuGates(root,legacy,surfaces,colliders,emitters){
  const gates=myobuLayout(surfaces);
  if(!gates.length)return null;
  const m=legacy.materials,stone=baseMaterial(m);
  const wood=myobuTimber(false),rock=myobuTimber(true);
  const lacquer=new THREE.MeshStandardMaterial({color:0x241d20,map:m.blackNemakiMat.map,
    normalMap:m.blackNemakiMat.normalMap,normalScale:new THREE.Vector2(.21,.21),
    roughness:.54,envMapIntensity:.28,vertexColors:true});
  const mineral=stone.clone();mineral.vertexColors=true;
  const timber=[],stoneGates=[],shoes=[],bases=[],inscriptions=[];
  const suspend=senbonLanterns(root,legacy,emitters);
  const records=[];
  let maxDepth=0,minGap=Infinity,lanterns=0;
  for(const [i,g] of gates.entries()){
    const contact=feet(g,(x,z)=>surfaces.renderedFloor(x,z)??surfaces.terrainHeight(x,z)-.06);
    const foot=Math.max(g.y+.101,...contact.map(p=>p.high+.063));
    const matrix=new THREE.Matrix4().compose(new THREE.Vector3(g.x,foot,g.z),
      new THREE.Quaternion().setFromAxisAngle(up,g.yaw),new THREE.Vector3(...g.scale));
    if(g.paint){
      timber.push({matrix,detail:g.detail,tint:new THREE.Color(g.paint)});
      shoes.push({matrix});
    }else stoneGates.push({matrix,tint:new THREE.Color(i===3?0xd7d4c8:0xcdc6bc)});
    for(const {x,z,low} of contact){
      const depth=foot-low;
      bases.push({matrix:new THREE.Matrix4().makeScale(g.radius,depth,g.radius).setPosition(x,low+depth/2,z),
        tint:new THREE.Color(i%3===1?0xe8e8dd:0xf9f7ed)});
      colliders.push({type:'cylinder',args:[x,z,g.radius,low,foot+D.peak*g.scale[1],'myobu_torii']});
      maxDepth=Math.max(maxDepth,depth);
    }
    const gap=2*(D.half*g.scale[0]-g.radius);
    minGap=Math.min(gap,minGap);
    // Use the existing curved lettering atlas. The nominal nuki is 2.17 m
    // on that template. Heights and radii are adjusted in its local frame.
    const inkMatrix=matrix.clone().scale(new THREE.Vector3(1,2,1));
    inscriptions.push({m:inkMatrix,inkStyle:i,recordIndex:7*i,thickness:1.255});
    if(g.detail==='lantern'){
      const mount=matrix.clone().multiply(new THREE.Matrix4().makeScale(1.95,1.95,1.95));
      suspend(mount,lanterns++%2,D.half/1.95,(D.beam-.225)/1.95);
    }
    records.push({x:g.x,z:g.z,y:foot,yaw:g.yaw,kind:g.detail??(g.paint?'timber':'stone')});
  }
  const tris=[
    batch(root,'Myōbu · vermilion pillars and nuki',wood.frame,myobuLacquer(m),timber),
    batch(root,'Myōbu · lacquered caps and cuffs',wood.sleeves,lacquer,shoes),
    batch(root,'Myōbu · stone torii',rock.frame,mineral,stoneGates),
    batch(root,'Myōbu · stone footings',new THREE.CylinderGeometry(.966,1,1,16),stone,bases),
  ];
  buildToriiInscriptions(root,inscriptions,{halfSpan:D.half,bottomRadius:D.radius/1.255,
    topRadius:D.topRadius/1.255,bottomY:0,topY:D.head/2});
  myobuPlaques(root,timber,m);

  // The gate crowns overhang the walking lane. Trim only intersecting
  // trunks after forest selection so other tree positions remain stable.
  function conflicts(x,z,r){
    if(x<111||x>198||z< -16||z>26)return false;
    for(const g of gates){
      const dx=x-g.x,dz=z-g.z;
      if(Math.abs(dx)>6||Math.abs(dz)>6)continue;
      const u=Math.cos(g.yaw),v=Math.sin(g.yaw);
      if(Math.abs(dx*u-dz*v)<D.reach*g.scale[0]+r&&Math.abs(dx*v+dz*u)<.418*g.scale[2]+r)return true;
    }
    return false;
  }
  const stats={source:'https://www.youtube.com/watch?v=iqK2tg-TxbY&t=382s',count:gates.length,
    estimated:true,stone:stoneGates.length,lanterns,maxDepth,minGap,batchTriangles:tris,records};
  return {conflicts,stats};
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
