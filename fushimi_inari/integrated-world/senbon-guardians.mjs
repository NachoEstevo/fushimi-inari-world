import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {senbonFork} from './senbon-fork.mjs';
import {senbonCarvings} from './senbon-carving.mjs';
import {pedestalMaterial,senbonPedestals} from './senbon-pedestal.mjs';

const offset=2.3,half=.894;
export function buildSenbonGuardians(root,surfaces,colliders){
  const {segments,renderedFloor}=surfaces;
  const fork=senbonFork(segments),entry=segments.find(s=>s.id==='way/1057050889');
  if(!fork||!entry||!renderedFloor)return null;
  const [x,y,z]=fork.center(.15);
  if(Math.hypot(x-189.88,z-18.01)>.1)return null;
  const direction=Math.atan2(entry.b[0]-entry.a[0],entry.b[2]-entry.a[2]);
  const yaw=(direction+fork.yaw)/2+Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
  const contacts=[];
  for(const side of [-1,1]){
    const px=x+offset*c*side,pz=z-offset*s*side;
    let lo=Infinity,hi=-Infinity;
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const v=renderedFloor(px+half*(i*c+j*s)/4,pz+half*(j*c-i*s)/4);
      if(!Number.isFinite(v))return null;
      lo=Math.min(lo,v);hi=Math.max(hi,v);
    }
    contacts.push({side,x:px,z:pz,bottom:lo-y-.136,lo,hi});
  }
  const {carving,fabric}=senbonCarvings(offset,2.206);
  // Project the two separate pavement edges into the guardian frame.
  // Neither is square to the plinth at this bend.
  const local=([u,,v])=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c];
  const toes=surfaces.senbonCrossing?.toes?.map(edge=>edge.map(local));
  const base=senbonPedestals(contacts,offset,toes,local(fork.mouth[1]));
  const g=mergeGeometries([base,carving]);
  base.dispose();carving.dispose();
  const group=new THREE.Group(),pair=new THREE.Mesh(g,pedestalMaterial());
  group.name='Senbon · stone guardians';
  group.position.set(x,y,z);group.rotation.y=yaw;
  pair.name='Senbon · carved foxes and plinths';fabric.name='Senbon · folded bibs';
  for(const mesh of [pair,fabric]){
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  root.add(group);
  for(const p of contacts)colliders.push({type:'box',args:[p.x,p.z,half,half,yaw,
    y+p.bottom,y+3.8,'senbon_stone_fox']});
  return {pairs:1,source:'https://www.youtube.com/watch?v=iqK2tg-TxbY&t=470s',
    estimated:true,contacts,yaw,y,clearWidth:2*(offset-half),triangles:(g.index.count+fabric.geometry.index.count)/3};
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
