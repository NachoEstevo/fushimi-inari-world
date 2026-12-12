import {BufferAttribute,StaticDrawUsage} from 'three';

// Finalized triangle lists only, before the first upload. GPU indices may
// reuse a corner only when *all* its attributes agree, including seams and
// flat face normals. Compare Float32 bits, including the sign of zero.
function words(array){
  return array instanceof Float32Array?new Uint32Array(array.buffer,array.byteOffset,array.length):array;
}
function identical(buffers,sizes,a,b){
  for(let j=0;j<buffers.length;j++){
    const data=buffers[j],n=sizes[j];
    for(let x=a*n,y=b*n,end=x+n;x<end;x++,y++)if(data[x]!==data[y])return false;
  }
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
  const pos=words(p.array),cache=new Uint32Array(count<4096?512:4096);
  // Many neighbouring triangles reuse a location on different planes. A
  // normal in the hash keeps one face from evicting the corner of another.
  const normal=attrs.normal?.itemSize===3?words(attrs.normal.array):null;
  const index=count<=65535?new Uint16Array(count):new Uint32Array(count);
  let unique=0;
  for(let i=0,j=0;i<count;i++,j+=3){
    let hash=Math.imul(pos[j],73856093)^Math.imul(pos[j+1],19349663)^Math.imul(pos[j+2],83492791);
    if(normal)hash^=Math.imul(normal[j],702343)^Math.imul(normal[j+1],1295209)^Math.imul(normal[j+2],3021377);
    const slot=(hash^(hash>>>16))&(cache.length-1),previous=cache[slot]-1;
    if(previous>=0&&identical(buffers,sizes,previous,i))index[i]=index[previous];
    else{cache[slot]=i+1;index[i]=unique++;}
  }
  // 0xffff is the 16-bit restart sentinel, so the maximum usable ID is 65534.
  const saved=(count-unique)*stride-count*(unique<=65535?2:4);
  if(saved<stride*count*.05)return 0;
  for(let j=0;j<names.length;j++){
    const key=names[j],source=attrs[key],n=sizes[j],data=buffers[j];
    const values=new source.array.constructor(unique*n),target=words(values);
    // IDs increase at first occurrence. Re-expand to recover original order.
    for(let i=0,next=0;i<count;i++)if(index[i]===next){
      for(let src=i*n,dst=next*n,k=0;k<n;k++)target[dst+k]=data[src+k];
      next++;
    }
    const attr=new BufferAttribute(values,n,source.normalized);
    attr.name=source.name;attr.gpuType=source.gpuType;
    geometry.setAttribute(key,attr);
  }
  geometry.setIndex(new BufferAttribute(unique<=65535&&index instanceof Uint32Array?new Uint16Array(index):index,1));
  return saved;
}

export async function indexStaticCells(groups,checkpoint){
  const cells=[];
  for(const group of groups)group.traverse(object=>{
    if(object.isMesh&&!object.isInstancedMesh&&!object.isSkinnedMesh)cells.push(object.geometry);
  });
  let bytesSaved=0,changed=0;
  for(const cell of cells){
    const saved=indexStaticTriangles(cell);
    if(saved){bytesSaved+=saved;changed++;}
    const pause=checkpoint();if(pause)await pause;
  }
  return {changed,bytesSaved};
}
