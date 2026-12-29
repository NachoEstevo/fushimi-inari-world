import {BufferAttribute,BufferGeometry,StaticDrawUsage} from 'three';

// Finalized triangle lists only, before the first upload. GPU indices may
// reuse a corner only when *all* its attributes agree, including seams and
// flat face normals. Compare Float32 bits, including the sign of zero.
function words(array){
  return array instanceof Float32Array?new Uint32Array(array.buffer,array.byteOffset,array.length):array;
}
// Compare one attribute per call: a single loop over mixed word sizes would
// keep every element read generic in the hottest path of world finalization.
function sameFloats(data,n,a,b){
  for(let x=a*n,y=b*n,end=x+n;x<end;x++,y++)if(data[x]!==data[y])return false;
  return true;
}
function sameBytes(data,n,a,b){
  for(let x=a*n,y=b*n,end=x+n;x<end;x++,y++)if(data[x]!==data[y])return false;
  return true;
}

// Bounded direct-mapped cache. A collision simply misses a potential saving.
// Its lifetime is one cell, with no strings, per-vertex allocations or sorting.
export function indexStaticTriangles(geometry){
  const attrs=geometry.attributes,p=attrs.position,count=p?.count;
  if(geometry.index||!p||p.itemSize!==3||count<192||count%3!==0||
    Object.keys(geometry.morphAttributes).length||geometry.isInstancedBufferGeometry)return 0;
  const names=Object.keys(attrs),buffers=[],sizes=[];
  let stride=0;
  for(const name of names){
    const a=attrs[name];
    if(!a.isBufferAttribute||a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute||
      a.usage!==StaticDrawUsage||a.count!==count||a.updateRanges?.length||
      !(a.array instanceof Float32Array||a.array instanceof Uint8Array))return 0;
    buffers.push(words(a.array));sizes.push(a.itemSize);stride+=a.itemSize*a.array.BYTES_PER_ELEMENT;
  }
  const floats=[],floatSizes=[],bytes=[],byteSizes=[];
  for(let j=0;j<buffers.length;j++){
    const byte=buffers[j] instanceof Uint8Array;
    (byte?bytes:floats).push(buffers[j]);(byte?byteSizes:floatSizes).push(sizes[j]);
  }
  const same=(a,b)=>{
    for(let j=0;j<floats.length;j++)if(!sameFloats(floats[j],floatSizes[j],a,b))return false;
    for(let j=0;j<bytes.length;j++)if(!sameBytes(bytes[j],byteSizes[j],a,b))return false;
    return true;
  };
  const pos=words(p.array),cache=new Uint32Array(count<4096?512:4096);
  // Many neighbouring triangles reuse a location on different planes. A
  // normal in the hash keeps one face from evicting the corner of another.
  const normal=attrs.normal?.itemSize===3?words(attrs.normal.array):null;
  const index=count<=65535?new Uint16Array(count):new Uint32Array(count),first=new Uint32Array(count);
  let unique=0;
  for(let i=0,j=0;i<count;i++,j+=3){
    let hash=Math.imul(pos[j],73856093)^Math.imul(pos[j+1],19349663)^Math.imul(pos[j+2],83492791);
    if(normal)hash^=Math.imul(normal[j],702343)^Math.imul(normal[j+1],1295209)^Math.imul(normal[j+2],3021377);
    const slot=(hash^(hash>>>16))&(cache.length-1),previous=cache[slot]-1;
    if(previous>=0&&same(previous,i))index[i]=index[previous];
    else{cache[slot]=i+1;first[unique]=i;index[i]=unique++;}
  }
  // 0xffff is the 16-bit restart sentinel, so the maximum usable ID is 65534.
  const saved=(count-unique)*stride-count*(unique<=65535?2:4);
  if(saved<stride*count*.05)return 0;
  for(let j=0;j<names.length;j++){
    const key=names[j],source=attrs[key],n=sizes[j],data=buffers[j];
    const values=new source.array.constructor(unique*n),target=words(values);
    // IDs increase at first occurrence. Re-expand to recover original order.
    for(let next=0,dst=0;next<unique;next++)
      for(let src=first[next]*n,end=src+n;src<end;)target[dst++]=data[src++];
    const attr=new BufferAttribute(values,n,source.normalized);
    attr.name=source.name;attr.gpuType=source.gpuType;
    geometry.setAttribute(key,attr);
  }
  geometry.setIndex(new BufferAttribute(unique<=65535&&index instanceof Uint32Array?new Uint16Array(index):index,1));
  return saved;
}

// Three aligns triples to four components on WebGPU. Each normal or colour
// then costs eight bytes, down from twelve. Leave HDR tints and metric UVs
// alone. Their ranges cannot be represented by normalized unsigned shorts.
// This pass is only for finalized display cells after exact vertex indexing.
export function packStaticVectors(geometry){
  const {attributes:a}=geometry;
  if(!a.position||a.position.count<256||geometry.isInstancedBufferGeometry||
    Object.keys(geometry.morphAttributes).length)return 0;
  let bytes=0;
  for(const key of ['normal','color','uv']){
    const src=a[key];
    if(!src?.isBufferAttribute||src.isInstancedBufferAttribute||src.isInterleavedBufferAttribute||
      src.normalized||src.usage!==StaticDrawUsage||src.updateRanges?.length||
      src.count!==a.position.count||!(src.array instanceof Float32Array)||
      src.itemSize!==(key==='uv'?2:3))continue;
    const data=src.array,signed=key==='normal',lo=signed?-1:0;
    let i=0;
    for(;i<data.length;i++)if(!(data[i]>=lo&&data[i]<=1))break;
    if(i<data.length)continue;
    const packed=signed?new Int16Array(data.length):new Uint16Array(data.length);
    const scale=signed?32767:65535;
    for(let i=0;i<data.length;i++)packed[i]=Math.round(data[i]*scale);
    const attr=new BufferAttribute(packed,src.itemSize,true);
    attr.name=src.name;
    geometry.setAttribute(key,attr);
    bytes+=4*src.count;
  }
  return bytes;
}

// A single large facade in a sector bypasses mergeGeometries. After floor
// and collider extraction, give only these fixed leaves a compact display
// copy. Original topology stays available to layout and collision owners.
// Shared, retained and animated objects must keep the original buffers.
export async function compactFixedLeaves(root,meshes,checkpoint){
  const seen=new WeakSet(),shared=new WeakSet();
  root.traverse(o=>{
    if(!o.geometry)return;
    if(seen.has(o.geometry))shared.add(o.geometry);
    seen.add(o.geometry);
  });
  let bytesSaved=0,packedBytes=0,changed=0;
  for(const mesh of meshes){
    const g=mesh.geometry;
    if(mesh.matrixAutoUpdate||mesh.children.length||mesh.isInstancedMesh||mesh.isSkinnedMesh||
      mesh.userData.staticSector||!g||g.type!=='BufferGeometry'||shared.has(g)||
      g.groups.length||g.drawRange.start||g.drawRange.count!==Infinity||
      !(g.attributes.position?.count>=768)||Object.keys(g.morphAttributes).length||
      g.index&&g.index.usage!==StaticDrawUsage)continue;
    const attrs=Object.entries(g.attributes);
    if(attrs.some(([,a])=>a.usage!==StaticDrawUsage||a.updateRanges?.length||
      !a.isBufferAttribute||a.isInstancedBufferAttribute))continue;
    const display=new BufferGeometry();
    // Both compaction steps replace attributes. Point at the source
    // arrays first, so a retained position or UV set needs no copy.
    for(const [key,a]of attrs)display.setAttribute(key,a);
    display.setIndex(g.index);
    const saved=indexStaticTriangles(display),packed=packStaticVectors(display);
    if(saved||packed){
      display.boundingSphere=g.boundingSphere?.clone()??null;
      display.boundingBox=g.boundingBox?.clone()??null;
      display.name=g.name;display.userData=g.userData;
      mesh.geometry=display;
      bytesSaved+=saved;packedBytes+=packed;changed++;
    }
    const pause=checkpoint();if(pause)await pause;
  }
  return {bytesSaved,packedBytes,changed};
}

export async function indexStaticCells(groups,checkpoint){
  const cells=[];
  for(const group of groups)group.traverse(object=>{
    if(object.isMesh&&!object.isInstancedMesh&&!object.isSkinnedMesh)cells.push(object.geometry);
  });
  let bytesSaved=0,changed=0,packedBytes=0;
  for(const cell of cells){
    const saved=indexStaticTriangles(cell);
    if(saved){bytesSaved+=saved;changed++;}
    packedBytes+=packStaticVectors(cell);
    const pause=checkpoint();if(pause)await pause;
  }
  return {changed,bytesSaved,packedBytes};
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
