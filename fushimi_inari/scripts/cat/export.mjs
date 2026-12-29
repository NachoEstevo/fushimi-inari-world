// Offline finish for the CC0 station cat. The seated body, paw weights,
// joints, inverse binds, four authored clips and blink timing stay intact.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {BufferGeometry,Float32BufferAttribute,MathUtils} from 'three';
import {sculptHead,closedEye} from './portrait.mjs';
import {createSculpture,shade} from '../visitors/sculpture.mjs';

const [original,destination]=process.argv.slice(2);
const source=readFileSync(original);
if(createHash('sha256').update(source).digest('hex')!=='186f5dba16f9d5d766c0e8b025295f52157e075a0fa4369a5050d2a2b0b53d23')
 throw Error('Expected the seated 28-joint Mugi source. See cat/CREDITS.md.');
const jsonEnd=20+source.readUInt32LE(12),gltf=JSON.parse(source.subarray(20,jsonEnd));
const joint=Object.fromEntries(gltf.skins[0].joints.map((i,b)=>[gltf.nodes[i].name,b]));
function data(i){
 const {byteOffset,byteLength}=gltf.bufferViews[i];
 const offset=source.byteOffset+jsonEnd+8+byteOffset;
 return new (gltf.accessors[i].componentType===5123?Uint16Array:Float32Array)(source.buffer.slice(offset,offset+byteLength));
}
const originalP=data(0),originalJ=data(3),originalW=data(4),originalI=data(5);
const P=[],C=[],B=[],J=[],W=[],I=[];
const bell=(x,width)=>Math.exp(-((x/width)**2));
const ease=MathUtils.smoothstep;
function vertex(point,rgb,ids,weights,blink=[0,0,0]){
 P.push(...point.map(x=>x/1000));
 C.push(...rgb.map(c=>Math.max(0,Math.min(255,Math.round(c*255)))),255);
 B.push(...blink.map(x=>x/1000));J.push(...ids);W.push(...weights);
}
function torso(){
 // Millimetres in bind space. Widen the coat at the chest and ankle,
 // preserving the existing support patches and the baked paw trajectories.
 for(let i=733;i<3085;i++){
  let [x,y,z]=Array.from(originalP.slice(3*i,3*i+3),n=>1000*n);
  const front=z<-55,side=Math.sign(x),ax=Math.abs(x);
  const ankle=ease(-z,58,87)*ease(ax,15,29)*(1-ease(y,92,155));
  const rib=ease(y,40,130)*(1-ease(y,205,248));
  const neck=ease(y,199,233)*ease(-z,43,103);
  const foot=ease(y,0,7)*(1-ease(y,14,34));
  x+=.074*x*rib+.34*x*neck+.28*(x-side*38)*ankle*ease(y,13,40);
  z+= .038*(z+18)*rib+.43*(z+112)*neck+.19*(z+95)*ankle*ease(y,17,46);
  z-=4*foot*ease(-z,103,120);
  const sock=(1-ease(y,front?27:14,front?42:25))*ease(ax,16,33);
  const bib=ease(-z,104,134)*ease(y,98,178)*(1-ease(ax,16,44));
  const white=Math.max(sock,bib);
  const flank=ease(ax,24,56)*ease(y,61,169);
  const stripe=bell(Math.cos((z+.3*y+11*Math.sin(y*.034))*.061),.63);
  const leg=bell(y-57,5)+bell(y-73,6)+bell(y-93,6);
  const shadow=1-.61*flank*stripe-.52*leg*ankle-.24*neck;
  const coat=shade('#85878c',shadow*(.91+.16*ease(y,22,185)));
  const cream=shade('#fff4dd',.86+.14*ease(y,0,34));
  const rgb=coat.map((v,k)=>MathUtils.lerp(v,cream[k],white));
  vertex([x,y,z],rgb,originalJ.slice(i*4,i*4+4),originalW.slice(i*4,i*4+4));
 }
 for(let i=0;i<originalI.length;i+=3){
  if(originalI[i]>=733&&originalI[i]<3085)I.push(originalI[i]-733,originalI[i+1]-733,originalI[i+2]-733);
 }
}
function tail(){
 // Retain the original centreline, the gradual pelvis-to-tip skin blend
 // and clearance from the seat. The cross section rounds off at the tip.
 const base=P.length/3;
 for(let ring=0;ring<=14;ring++){
  const j=3085+ring*20,center=[0,0,0];
  for(let n=0;n<10;n++)for(let k=0;k<3;k++)center[k]+=originalP[3*(j+n)+k]*100;
  const radius=ring===14?3:ring===13?8:12.5-.18*ring;
  const scale=radius/(8-6.2*ring/14);
  for(let n=0;n<10;n++){
   const i=j+n,p=center.map((v,k)=>v+(1000*originalP[3*i+k]-v)*scale);
   const tint=ring>=13?'#f3e7d3':ring%3?'#838588':'#484f5b';
   vertex(p,shade(tint,.91+.11*Math.cos(n*Math.PI/5)),originalJ.slice(4*i,4*i+4),originalW.slice(4*i,4*i+4));
   if(ring){
    const a=base+(ring-1)*10+n,b=base+(ring-1)*10+(n+1)%10;
    I.push(a,b,a+10,b,b+10,a+10);
   }
  }
 }
 for(let n=1;n<9;n++)I.push(base,base+n+1,base+n,base+140,base+140+n,base+141+n);
}
function face(){
 const pen=createSculpture();sculptHead(pen);
 for(const [region,d]of pen.batches()){
  const base=P.length/3;
  for(let i=0;i<d.position.length/3;i++){
   const p=d.position.slice(3*i,3*i+3);
   const j=d.joints.slice(4*i,4*i+4).map(n=>joint[n]);
   if(j.includes(undefined))throw Error('Unknown Mugi joint');
   const weights=d.weights.slice(4*i,4*i+4).map(w=>w/255);
   vertex(p,d.color.slice(i*4,i*4+3).map(v=>v/255),j,weights,region==='eyes'?closedEye(...p):undefined);
  }
  I.push(...d.index.map(i=>base+i));
 }
}
torso();tail();face();
const mesh=new BufferGeometry();
mesh.setAttribute('position',new Float32BufferAttribute(P,3));
mesh.setIndex(I);mesh.computeVertexNormals();
// Quantize insignificant normal components before compression. Keep full
// float positions and weights so the baked paw contacts remain exact.
const N=mesh.attributes.normal.array;
for(let i=0;i<N.length;i++)N[i]=Math.round(N[i]*2048)/2048;
const geometry=[mesh.attributes.position.array,mesh.attributes.normal.array,new Uint8Array(C),new Uint8Array(J),
 new Float32Array(W),new Uint16Array(I),new Float32Array(B)];
const chunks=[];
let length=0;
for(const [i,view]of gltf.bufferViews.entries()){
 const arr=geometry[i]??data(i),a=gltf.accessors[i];
 if(i===2){a.type='VEC4';a.normalized=true;}
 if(i===2||i===3)a.componentType=5121;
 if(i<geometry.length){
  a.count=arr.length/({VEC3:3,VEC4:4,SCALAR:1}[a.type]);
  if(a.min)for(let k=0;k<3;k++){
   const values=arr.filter((_,n)=>n%3===k);
   a.min[k]=Math.min(...values);a.max[k]=Math.max(...values);
  }
 }
 view.byteOffset=length;view.byteLength=arr.byteLength;
 const pad=(4-arr.byteLength%4)%4;
 chunks.push(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength),Buffer.alloc(pad));
 length+=arr.byteLength+pad;
}
gltf.materials[0].name='Mugi · silver tabby';
gltf.buffers[0].byteLength=length;
const meta=Buffer.from(JSON.stringify(gltf)),padding=(4-meta.length%4)%4;
const header=Buffer.alloc(20),bin=Buffer.alloc(8);
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+meta.length+padding+length,8);
header.writeUInt32LE(meta.length+padding,12);header.write('JSON',16);
bin.writeUInt32LE(length);bin.write('BIN',4);
const file=Buffer.concat([header,meta,Buffer.alloc(padding,32),bin,...chunks]);
const compressed=gzipSync(file,{level:9});
console.log(P.length/3,'vertices',I.length/3,'triangles',file.length,'bytes',compressed.length,'gzip');
if(I.length>3*6500)throw Error('Cat exceeds seat budget');
writeFileSync(destination,file);writeFileSync(destination+'.gz',compressed);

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
