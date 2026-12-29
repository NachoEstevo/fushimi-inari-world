// Offline only. Rebuild with Node from a Quaternius export or the shipped rig.
// Reuse the original CC0 animation channels, replacing all rendered surfaces.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Matrix4,Quaternion,Vector3} from 'three';
import {drawPortrait} from './portrait.mjs';
import {drawOutfit} from './outfit.mjs';
import {bakePigment} from './pigment.mjs';
import {createSculpture} from './sculpture.mjs';

const defaultDir=fileURLToPath(new URL('../../assets/models/visitors/',import.meta.url));
const [input=defaultDir,output=defaultDir]=process.argv.slice(2);
const width={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};

function readRig(file){
 const data=readFileSync(file),end=data.readUInt32LE(12)+20;
 const gltf=JSON.parse(data.subarray(20,end)),{nodes,skins:[skin],accessors,bufferViews}=gltf;
 const offset=end+8;
 function read(index){
  const accessor=accessors[index],view=bufferViews[accessor.bufferView];
  const start=offset+view.byteOffset;
  return new Float32Array(data.buffer.slice(data.byteOffset+start,data.byteOffset+start+view.byteLength));
 }
 // Keep the armature and action. Extend and narrow the stance once in bind
 // space, and transform the corresponding position keys identically.
 function fit(index,values){
  if(gltf.asset.extras?.travelers)return;
  for(let i=0;i<values.length;i+=3){
   const name=nodes[index].name;
   if(name.startsWith('UpperLeg.'))values[i]*=.66;
   if(name.startsWith('LowerLeg.'))values[i+1]*=1.36;
   if(name.startsWith('Foot.')){values[i]*=.67;values[i+1]-=.35;}
  }
 }
 // The Blender source has 23 animated joints, a Body mesh and its
 // CharacterArmature. Drop only controls created by previous runs here.
 if(nodes[24]?.name!=='CharacterArmature'||nodes[23]?.mesh!==0||skin.joints.length<23||skin.joints.slice(0,23).some(i=>i>=23)){
  throw Error('Unexpected visitor armature in '+file);
 }
 nodes.splice(25);skin.joints.splice(23);
 for(const n of nodes)if(n.children)n.children=n.children.filter(i=>i<nodes.length);
 nodes.forEach((n,i)=>{if(n.translation)fit(i,n.translation);});
 const animation=gltf.animations[0];
 const tracks=animation.channels.map(({target,sampler})=>{
  const {input,output,interpolation}=animation.samplers[sampler],values=read(output);
  if(target.path==='translation')fit(target.node,values);
  return {target,input,values,interpolation};
 });
 return {nodes,skin,tracks,read};
}

function build(file){
 const name=file+'.glb',rig=readRig(join(input,name)),{nodes,skin,tracks}=rig;
 const world=[];
 function visit(id,parent){
  const {translation,rotation,scale,children=[]}=nodes[id];
  const transform=new Matrix4().compose(new Vector3(...(translation??[])),new Quaternion(...(rotation??[])),new Vector3(...(scale??[1,1,1])));
  world[id]=parent.clone().multiply(transform);
  for(const child of children)visit(child,world[id]);
 }
 visit(24,new Matrix4());
 const joint=(name,parent,point)=>{
  const node=nodes.findIndex(n=>n.name===parent);
  const translation=new Vector3(...point).applyMatrix4(world[node].clone().invert()).toArray();
  const id=nodes.push({name,translation})-1;
  (nodes[node].children??=[]).push(id);skin.joints.push(id);visit(id,world[node]);
 };
 const male=file==='Casual_Male',robe=file==='Kimono_Female',pen=createSculpture();
 drawPortrait(pen,{male,robe,joint});
 drawOutfit(pen,{male,robe,joint});
 const accessors=[],bufferViews=[],parts=[],materials=[],primitives=[],channels=[],samplers=[];
 let size=0;
 function add(data,type,target,limits=false,normalized=true){
  const accessor={bufferView:bufferViews.length,componentType:data instanceof Float32Array?5126:data instanceof Uint16Array?5123:5121,count:data.length/width[type],type};
  if(limits){
   const axes=Array.from({length:width[type]},()=>[]);
   data.forEach((v,i)=>axes[i%axes.length].push(v));
   accessor.min=axes.map(axis=>Math.min(...axis));accessor.max=axes.map(axis=>Math.max(...axis));
  }
  if(data instanceof Uint8Array&&target===34962&&normalized)accessor.normalized=true;
  bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target});
  const pad=(4-data.byteLength%4)%4;size+=data.byteLength+pad;
  parts.push(Buffer.from(data.buffer,data.byteOffset,data.byteLength),Buffer.alloc(pad));
  return accessors.push(accessor)-1;
 }
 const boneIds=Object.fromEntries(skin.joints.map((node,i)=>[nodes[node].name,i]));
 const batches=pen.batches();bakePigment(batches);
 for(const [material,mesh]of batches){
  const {position,normal,color,joints,weights,index,base}=mesh;
  const ids=joints.map(n=>{if(!(n in boneIds))throw Error(n);return boneIds[n];});
  const attributes={
   POSITION:add(new Float32Array(position),'VEC3',34962,true),
   NORMAL:add(new Float32Array(normal),'VEC3',34962),
   COLOR_0:add(new Uint8Array(color),'VEC4',34962),
   JOINTS_0:add(new Uint8Array(ids),'VEC4',34962,false,false),
   WEIGHTS_0:add(new Uint8Array(weights),'VEC4',34962)
  };
  primitives.push({attributes,indices:add(new Uint16Array(index),'SCALAR',34963),material:materials.length});
  materials.push({name:material,pbrMetallicRoughness:{baseColorFactor:[...base,1],metallicFactor:0,roughnessFactor:material==='Hair'?.55:.87}});
 }
 skin.inverseBindMatrices=add(new Float32Array(skin.joints.flatMap(i=>world[i].clone().invert().toArray())),'MAT4');
 const times=new Map();
 for(const {target,input,values,interpolation}of tracks){
  if(!times.has(input))times.set(input,add(rig.read(input),'SCALAR',undefined,true));
  channels.push({sampler:samplers.length,target});
  samplers.push({interpolation,input:times.get(input),output:add(values,target.path==='rotation'?'VEC4':'VEC3')});
 }
 const json=JSON.stringify({asset:{version:'2.0',generator:'Inariyama Explorer',extras:{travelers:1}},scene:0,scenes:[{nodes:[24],extras:{visitorRobe:robe}}],nodes,skins:[skin],
  animations:[{name:'Idle',channels,samplers}],materials,meshes:[{name:'Traveler',primitives}],accessors,bufferViews,buffers:[{byteLength:size}]});
 const header=Buffer.from(json+' '.repeat((4-json.length%4)%4)),bytes=Buffer.alloc(28+header.length+size);
 bytes.write('glTF');bytes.writeUInt32LE(2,4);bytes.writeUInt32LE(bytes.length,8);bytes.writeUInt32LE(header.length,12);bytes.write('JSON',16);header.copy(bytes,20);
 bytes.writeUInt32LE(size,20+header.length);bytes.write('BIN',24+header.length);Buffer.concat(parts).copy(bytes,28+header.length);
 writeFileSync(join(output,name),bytes);
 console.log(file,bytes.length,'bytes',primitives.reduce((t,p)=>t+accessors[p.indices].count/3,0),'triangles');
}

for(const file of ['Casual_Male','Casual_Female','Kimono_Female'])build(file);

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
