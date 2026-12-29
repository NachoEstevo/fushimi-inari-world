import * as THREE from 'three';

// Find complete original connected boxes, never delete by a broad height band:
// original balusters, columns, balcony deck and all roof geometry must survive.
export function removeSourceBoxes(mesh,targets){
 const stages=removeSourceBoxesStages(mesh,targets);let step;
 do{step=stages.next();}while(!step.done);return step.value;
}
export function* removeSourceBoxesStages(mesh,targets){
 const g=mesh.geometry,p=g.attributes.position,idx=g.index,parent=new Uint32Array(p.count),weld=new Map();
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 const join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a;};
 for(let i=0;i<p.count;i++){
  parent[i]=i;const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(',');if(weld.has(key))join(i,weld.get(key));else weld.set(key,i);
  if((i+1)%1536===0)yield 'source-box-weld';
 }
 yield 'source-box-weld';
 const at=i=>idx?idx.getX(i):i,n=idx?.count??p.count;
 for(let i=0;i<n;i+=3){join(at(i),at(i+1));join(at(i),at(i+2));if((i+3)%1536===0)yield 'source-box-union';}
 yield 'source-box-union';
 const bounds=new Map(),v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){const k=find(i);if(!bounds.has(k))bounds.set(k,new THREE.Box3());bounds.get(k).expandByPoint(v.fromBufferAttribute(p,i));if((i+1)%1536===0)yield 'source-box-bounds';}
 yield 'source-box-bounds';
 const remove=new Set(),size=new THREE.Vector3(),center=new THREE.Vector3();let checked=0;
 for(const [id,b]of bounds){
  b.getSize(size);b.getCenter(center);
  if(targets.some(t=>Math.abs(size.x-t.size[0])<.003&&Math.abs(size.y-t.size[1])<.003&&Math.abs(size.z-t.size[2])<.003&&Math.abs(center.x-t.center[0])<.003&&Math.abs(center.y-t.center[1])<.003&&Math.abs(center.z-t.center[2])<.003))remove.add(id);
  if(++checked%512===0)yield 'source-box-match';
 }
 yield 'source-box-match';
 const retained=[];for(let i=0;i<n;i+=3){if(!remove.has(find(at(i))))retained.push(at(i),at(i+1),at(i+2));if((i+3)%1536===0)yield 'source-box-copy';}
 yield 'source-box-copy';
 const geometry=g.clone();yield 'source-box-clone';
 geometry.setIndex(retained);yield 'source-box-index';
 geometry.computeBoundingBox();geometry.computeBoundingSphere();yield 'source-box-finalize';return {count:remove.size,geometry};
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
