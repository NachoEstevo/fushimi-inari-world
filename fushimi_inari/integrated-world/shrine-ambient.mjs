import {BufferAttribute} from 'three';

// Keep the same shared materials as the authored building. In particular,
// luminous paper, gilt fittings, cloth, foliage and painted statues do not
// receive a second layer of shading. Existing vertex paint stays untouched.
export function shrineReceivers(scene,m){
  const kinds=new Map([
    [m.vermilionMat,'MAT_Vermilion_ShuIro'],[m.blackNemakiMat,'MAT_Black_Lacquer_Nemaki'],
    [m.copperRoofMat,'copper'],[m.plasterMat,'plaster'],[m.entryStoneMat,'stone'],[m.stoneMat,'stone'],
  ]);
  const owners=new Set(),reused=new Set(),meshes=[];
  scene.updateMatrixWorld(true);
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh)return;
    const g=mesh.geometry,mat=mesh.material;
    if(owners.has(g))reused.add(g);
    owners.add(g);
    const kind=kinds.get(mat)??(mat.name==='MAT_Hiwadabuki_Bark_Roof'?'bark':null);
    if(kind&&g.attributes.normal&&!g.attributes.color)meshes.push({mesh,kind});
  });
  return meshes.filter(({mesh})=>!reused.has(mesh.geometry));
}

// Version and validate the *ordered* stream before changing a single mesh.
// Sample the refined geometry, including its local transform. Millimetre
// rounding tolerates harmless differences between offline and browser maths.
export function shrineAmbientHeader(receivers){
  let hash=2166136261,count=0;
  const mix=n=>{hash=Math.imul(hash^n,16777619);};
  for(const {mesh,kind} of receivers){
    const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal;
    count+=p.count;mix(p.count);mix(g.index?.count??0);
    for(const c of kind)mix(c.charCodeAt(0));
    for(const x of mesh.matrixWorld.elements)mix(Math.round(x*1000));
    for(let i=0;i<24;i++){
      const k=Math.floor(i*(p.count-1)/23);
      for(const a of [p,n]){
        mix(Math.round(a.getX(k)*1000));mix(Math.round(a.getY(k)*1000));mix(Math.round(a.getZ(k)*1000));
      }
    }
  }
  const header=new DataView(new ArrayBuffer(12));
  header.setUint32(0,0x49414d31);header.setUint32(4,hash);header.setUint32(8,count);
  return new Uint8Array(header.buffer);
}

export async function loadShrineAmbient(id){
  try{
    const signal=globalThis.AbortSignal?.timeout?.(5000);
    const response=await fetch(`${id}-ambient-v1.gz`,{signal});
    if(!response.ok)return null;
    const data=new Uint8Array(await response.arrayBuffer());
    // Hosting can transparently decompress .gz, just as for the GLB.
    if(data[0]!==0x1f||data[1]!==0x8b)return data;
    const stream=new Response(data).body.pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }catch{return null;} // Optional detail must never prevent an entrance opening.
}

export function applyShrineAmbient(scene,m,bytes){
  if(!bytes)return 0;
  const receivers=shrineReceivers(scene,m),header=shrineAmbientHeader(receivers);
  const total=new DataView(header.buffer).getUint32(8);
  if(bytes.length!==total+header.length||header.some((v,i)=>v!==bytes[i]))return 0;
  const copies=new Map();let offset=header.length;
  for(const {mesh,kind} of receivers){
    const source=mesh.material,g=mesh.geometry,count=g.attributes.position.count;
    if(!copies.has(source)){
      const material=source.clone();material.vertexColors=true;
      // Preserve the named dielectric treatment in world-appearance.
      if(kind.startsWith('MAT_'))material.name=kind;
      copies.set(source,material);
    }
    const color=new Uint8Array(count*3);
    // Cool, open-sky fill under the warm vermilion. Leave broad highlights
    // and open faces white, with a floor on the darkest recessed surfaces.
    for(let i=0;i<count;i++){
      const a=Math.min(63,bytes[offset++]);
      color[3*i]=255-Math.round(a*2.39);
      color[3*i+1]=255-Math.round(a*2.29);
      color[3*i+2]=255-Math.round(a*2.11);
    }
    g.setAttribute('color',new BufferAttribute(color,3,true));
    mesh.material=copies.get(source);
  }
  return total;
}
