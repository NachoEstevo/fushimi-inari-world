import {BufferAttribute} from 'three';

// Some GLB refinements remove faces by changing the index. Do not upload
// unused records to the GPU, or let removed vertices expand the culling bounds.
// Apply only after every operation that checks the original vertex order.
export function compactShrineBuffers(root){
  const empty=[];
  let removed=0;
  root.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh)return;
    const g=o.geometry,index=g.index,attributes=Object.values(g.attributes);
    if(!index||attributes.some(a=>a.isInterleavedBufferAttribute)||Object.keys(g.morphAttributes).length)return;
    const n=g.attributes.position.count;
    if(!index.count){empty.push(o);removed+=n;return;}
    if(n<256||index.count>=n*3)return;
    const ids=new Int32Array(n).fill(-1);
    let used=0;
    for(const i of index.array)if(ids[i]===-1)ids[i]=used++;
    if(used===n)return;
    const order=used<65535?new Uint16Array(index.count):new Uint32Array(index.count);
    for(let i=0;i<order.length;i++)order[i]=ids[index.array[i]];
    for(const [name,attribute] of Object.entries(g.attributes)){
      const {array,itemSize,normalized}=attribute;
      const out=new array.constructor(used*itemSize);
      for(let i=0;i<n;i++){
        if(ids[i]===-1)continue;
        const j=ids[i]*itemSize;
        for(let k=0;k<itemSize;k++)out[j+k]=array[i*itemSize+k];
      }
      g.setAttribute(name,new BufferAttribute(out,itemSize,normalized));
    }
    g.setIndex(new BufferAttribute(order,1));
    g.boundingBox=null;g.boundingSphere=null;
    removed+=n-used;
  });
  for(const o of empty){o.removeFromParent();o.geometry.dispose();}
  return removed;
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
