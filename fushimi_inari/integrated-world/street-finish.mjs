import * as THREE from 'three';
import {makeKeihanStreetGroundMask} from './keihan-street-ground.mjs';

// World metres. Keep a neutral border for clamp-to-edge samples beyond the
// town. UV1 carries the street field and UV0 repeats aggregate every 4 m.
export const roadField={x:-364,z:-396,width:320,depth:580,scale:4};
export function streetSignature(layout){
 if(!layout)return null;
 let h=2166136261;
 for(const {a,b,radius}of layout.segments){
  for(const v of [...a,...b,radius])h=Math.imul(h^Math.round(v*10000),16777619);
 }
 return (h>>>0).toString(16);
}

export async function loadStreetFinish(features){
 if(!globalThis.document?.createElementNS)return null;
 const loader=new THREE.TextureLoader();
 const matching=streetSignature(makeKeihanStreetGroundMask(features))==='91398a07';
 const [aggregate,field,ballast,relief]=await Promise.all([
  loader.loadAsync(new URL('../assets/textures/streets/asphalt-04.webp',import.meta.url).href).catch(()=>null),
  matching?loader.loadAsync(new URL('../assets/textures/streets/approach-v1.webp?v=han-eikai-580',import.meta.url).href).catch(()=>null):null,
  loader.loadAsync(new URL('../assets/textures/streets/ballast-diff.webp',import.meta.url).href).catch(()=>null),
  loader.loadAsync(new URL('../assets/textures/streets/ballast-nor_gl.webp',import.meta.url).href).catch(()=>null)
 ]);
 if(aggregate){
  aggregate.name='Inari · asphalt aggregate';
  aggregate.wrapS=aggregate.wrapT=THREE.RepeatWrapping;
  aggregate.colorSpace=THREE.SRGBColorSpace;
  aggregate.anisotropy=4;
 }
 if(field){
  field.name='Inari · roadside contact, wear and mineral ground';
  field.flipY=false;field.channel=1;
  field.colorSpace=THREE.NoColorSpace;
 }
 for(const t of [ballast,relief])if(t){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  t.colorSpace=t===ballast?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.name=t===ballast?'Inari · angular ballast':'Inari · stone relief';
 }
 return {aggregate,field,ballast,relief};
}

// A single convention for street meshes split by spatial cell, and for the
// short hand-fitted bridge and station patches that connect them.
export function finishRoadSurface(geometry,material,maps){
 if(!maps)return;
 const {aggregate,field}=maps,{position:p}=geometry.attributes;
 if(aggregate){
  const uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
   uv[2*i]=p.getX(i)/4;
   uv[2*i+1]=p.getZ(i)/4;
  }
  geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  material.map=aggregate;
  material.bumpMap=aggregate;material.bumpScale=.018;
  material.color.set('#adb8b9');
 }
 if(field){
  contactSurface(geometry,material,field);
  material.roughnessMap=field;material.roughness=.97;
 }
}

export function contactSurface(geometry,material,field){
 if(field){
  const {x,z,width,depth}=roadField,p=geometry.attributes.position;
  const uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
   uv[2*i]=(p.getX(i)-x)/width;
   uv[2*i+1]=(p.getZ(i)-z)/depth;
  }
  geometry.setAttribute('uv1',new THREE.BufferAttribute(uv,2));
  material.aoMap=field;
 }
}
