import * as THREE from 'three';
import {arakiGravel} from './entrance-ground.mjs';
import {partitionInstances} from './spatial-mesh.mjs';
import {forestFloor,woodlandExclusion} from './forest-floor.mjs';
import {createUnderstoryPlacement} from './forest-understory.mjs';
import {forestLeaves,forestLeafMaterial} from './forest-leaves.mjs';

// Eroded facets with a colder shaded foot and moss on the flatter shoulder.
// Keep spherical UVs on steep faces of the weathered ishigaki atlas.
function marginStone(){
  const geometry=new THREE.IcosahedronGeometry(1,1);
  const {position:p,uv}=geometry.attributes,colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const chip=.89+.10*Math.sin(x*7+z*4.6)+.043*Math.cos(y*11);
    const top=Math.min(.66-.24*x+.09*z,y+.092*Math.sin(6*z));
    p.setXYZ(i,x*chip,top,z*chip*.84);
    uv.setXY(i,.08+uv.getX(i)*.86,.22+uv.getY(i)*.54);
    const moss=Math.max(0,top+.22*Math.cos(4*x-2*z));
    const light=.67+top*.43;
    colors.push(light*(1-.34*moss),light*(1+.13*moss),light*(.96-.59*moss));
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

// A two-part patch on the actual terrain, clear of every mapped path.
// One rock and up to three rooted fans stay inside one checked radius.
// Two static owners. Limit fern triangles to the previous 1200 × 70.
const maxFans=Math.floor(1200*70/32);
export function buildPathMargins(root,network,ground,features,anchors,{terrainPositions,stoneMaterial,onStaticRoot=()=>{}}={}){
  const blocked=woodlandExclusion(features.buildings.concat(features.water),1.15);
  const place=createUnderstoryPlacement(features.paths??[],anchors);
  const floor=forestFloor(terrainPositions,ground);
  let seed=1515;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stones=[],plants=[],seen=new Set(),dummy=new THREE.Object3D();
  for(const s of network.segments){
    if(s.kind!=='stone'||s.ya<55||s.a[0]<110||s.a[0]>1430||s.a[2]<-580||s.a[2]>330)continue;
    const key=`${s.id}:${Math.floor(s.distance/7)}`;if(seen.has(key))continue;seen.add(key);
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);
    if(len<1e-6)continue;
    for(const side of [-1,1]){
      if(random()<.3)continue;
      const radius=.76+.35*random(),offset=side*(s.width/2+radius+.36+random()*.38);
      const x=(s.a[0]+s.b[0])/2-dz/len*offset,z=(s.a[2]+s.b[2])/2+dx/len*offset,y=floor(x,z);
      if(!Number.isFinite(y)||network.sample(x,z)||Math.abs(y-(s.ya+s.yb)/2)>1.1)continue;
      if(blocked(x,z)||!place(x,z,radius))continue;
      dummy.position.set(x,y-.046,z);dummy.rotation.set(random()*.39-.19,random()*6.28,random()*.28-.14);
      dummy.scale.set(.29+random()*.43,.20+random()*.30,.3+random()*.24).multiplyScalar(radius);
      dummy.updateMatrix();stones.push(dummy.matrix.clone());
      const angle=random()*Math.PI*2,fans=random()<.39?3:2;
      for(let i=0;i<fans&&plants.length<maxFans;i++){
        const a=angle+i*2.19,r=radius*(i?.5:.345);
        const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,py=floor(px,pz);
        if(!Number.isFinite(py)||Math.abs(py-y)>.4)continue;
        dummy.position.set(px,py-.035,pz);dummy.rotation.set(0,a,0);
        const scale=radius*(i?.51:.72);
        dummy.scale.set(scale,scale*(.87+random()*.73),scale);
        dummy.updateMatrix();plants.push(dummy.matrix.clone());
      }
      if(stones.length>=1200||plants.length>=maxFans)break;
    }
    if(stones.length>=1200||plants.length>=maxFans)break;
  }
  // Preserve the placement sequence outside Araki. Cull the finished
  // clumps which would otherwise grow through the guide board's gravel.
  const inCourt=arakiGravel(features);
  if(inCourt)for(const list of [stones,plants])for(let i=list.length-1;i>=0;i--){
    const m=list[i].elements;
    if(inCourt(m[12],m[14])>.45)list.splice(i,1);
  }
  const add=(geometry,material,matrices)=>{
    if(!matrices.length)return;const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.receiveShadow=true;
    const chunks=partitionInstances(mesh,128);root.add(chunks);onStaticRoot(chunks);
  };
  const rockMaterial=new THREE.MeshStandardMaterial({map:stoneMaterial?.map??null,normalMap:stoneMaterial?.normalMap??null,
    normalScale:new THREE.Vector2(.59,.59),vertexColors:true,roughness:1});
  const fernMaterial=forestLeafMaterial();
  rockMaterial.name='Path margin embedded rocks';fernMaterial.name='Path margin fern clumps';
  add(marginStone(),rockMaterial,stones);
  add(forestLeaves('near',true),fernMaterial,plants);
  return {rocks:stones.length,fernClumps:plants.length,placement:'inferred, outside mapped paths'};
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
