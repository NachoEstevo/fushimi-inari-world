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
