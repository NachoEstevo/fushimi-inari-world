// Offline with cwebp. Regenerate after moving the approach or changing its
// ground mask. See assets/textures/streets/CREDITS.md for the aggregate.
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {heightAt} from '../fushimi_inari/geography/geo-core.mjs';
import {createInariStationArrivalSpec} from '../fushimi_inari/integrated-world/inari-station-arrival-spec.mjs';
import {districtTrace,boundaryLanes} from '../fushimi_inari/integrated-world/hommachi-lanes.mjs';
import {hommachiVerge,northTrace} from '../fushimi_inari/integrated-world/hommachi-verge.mjs';
import {buildInariParking} from '../fushimi_inari/integrated-world/inari-parking.mjs';
import {visitorParkingLayout} from '../fushimi_inari/integrated-world/inari-parking-bays.mjs';
import {buildEntranceAreaSurfaces} from '../fushimi_inari/integrated-world/entrance-area-surfaces.mjs';
import {makePathSurfaces} from '../fushimi_inari/integrated-world/path-surfaces.mjs';
import {pathWidth} from '../fushimi_inari/geography/geo-core.mjs';
import {roadField,streetSignature} from '../fushimi_inari/integrated-world/street-finish.mjs';
import {makeKeihanStreetGroundMask} from '../fushimi_inari/integrated-world/keihan-street-ground.mjs';

const root=new URL('../fushimi_inari/',import.meta.url);
const features=JSON.parse(await readFile(new URL('geography/features.json',root)));
const layout=makeKeihanStreetGroundMask(features);
const {x:x0,z:z0,width,depth,scale}=roadField;
const W=width*scale,H=depth*scale,N=W*H;
const out=Buffer.alloc(N*3),contact=new Float32Array(N),radius=new Float32Array(N);
const road=new Float32Array(N).fill(30),wear=new Float32Array(N);
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const pulse=(d,chamfer)=>Math.exp(-((d/chamfer)**2));
const small=(v,min,max)=>Math.min(max,Math.max(min,v));

// Rasterize the narrow band belonging to one segment. Retain the exact
// projected ends, so the union of smooth caps still covers acute road bends.
function band([x,z],[a,b],r,add){
 const startX=Math.max(0,Math.floor((Math.min(a,x)-x0-r)*scale));
 const startZ=Math.max(0,Math.floor((Math.min(b,z)-z0-r)*scale));
 const endX=Math.min(W,Math.ceil((Math.max(a,x)-x0+r)*scale));
 const endZ=Math.min(H,Math.ceil((Math.max(b,z)-z0+r)*scale));
 const dx=a-x,dz=b-z,d2=dx*dx+dz*dz;
 for(let iy=startZ;iy<endZ;iy++)for(let ix=startX;ix<endX;ix++){
  const u=x0+(ix+.5)/scale-x,v=z0+(iy+.5)/scale-z;
  const t=d2?small((u*dx+v*dz)/d2,0,1):0;
  const d=Math.hypot(u-dx*t,v-dz*t);
  if(d<=r)add(iy*W+ix,d);
 }
}

for(const {a,b,radius:r}of layout.segments){
 band(a,b,r+.5,(i,d)=>radius[i]=Math.max(radius[i],r+.5-d));
}

// Broad light loss and a tighter dirt line at each mapped wall. Work in
// plan here, as the building fronts and the lanes follow different grades.
for(const b of features.buildings){
 const p=b.points;
 for(let k=1;k<p.length;k++){
  const [x,,z]=p[k-1],[a,,v]=p[k];
  band([x,z],[a,v],4.5,(i,d)=>{
   const shade=.42*Math.exp(-d/.46)+.27*pulse(d,2.35);
   contact[i]=Math.max(contact[i],shade);
  });
 }
}

// Wheel paths polish the centre of each lane while aggregate and surface
// deposits collect at its edges. The brush stops at the pedestrian streets.
for(const p of features.paths){
 const t=p.tags;
 if(!['secondary','service','tertiary','residential','unclassified'].includes(t?.highway))continue;
 const w=pathWidth(t)/2;
 for(let k=1;k<p.points.length;k++){
  const [x,,z]=p.points[k-1],[a,,b]=p.points[k];
  band([x,z],[a,b],w+.7,(i,d)=>{
   if(d>=road[i])return;
   road[i]=d;
   const track=w>2.5?Math.abs(d-w*.46):d;
   const wheels=pulse(track-.71,.37);
   const edge=pulse(d-w+.08,.41);
   wear[i]=.2*wheels+.055*edge;
   contact[i]=Math.max(contact[i],.12*edge+.115*wheels+.04*pulse(track,1.03));
  });
 }
}

// Contact at the outer bridge rails, inner bollards and twin lamp poles.
const bridge=features.paths.find(p=>p.id==='way/105449702');
const [bx,,bz]=bridge.points.at(-1),[ex,,ez]=bridge.points[0];
const L=Math.hypot(ex-bx,ez-bz),dx=(ex-bx)/L,dz=(ez-bz)/L;
const apron=new Uint8Array(N);
band([bx,bz],[ex,ez],8.5,i=>apron[i]=1);
const at=(u,v)=>[bx+u*dx-dz*v,bz+u*dz+dx*v];
const base=(p,s)=>band(p,p,s*3,(i,d)=>contact[i]=Math.max(contact[i],.58*pulse(d,s)));
for(const v of [-3,6.25]){
 band(at(0,v),at(L,v),1.6,(i,d)=>contact[i]=Math.max(contact[i],.39*pulse(d,.48)));
 const n=Math.ceil(L/2.35);
 for(let k=0;k<=n;k++)base(at(L*k/n,v),.28);
}
for(let u=2;u<L;u+=3.4)base(at(u,3.2),.23);
for(const p of [[-193.12,-87.464],[-177,-81]])base(p,.27);

// Shallow ambient contact at the crossing bases and rails, including
// the oblique concrete road panels by Jizo and the station forecourt.
for(const [x,z]of [[-210.65,-89.65],[-199.2,-81],[-142.05,141.55],[-146.329,155.237],[-137.88,150.75],
 [-152.61,69.8],[-151.45,84.31],[-150,100.011],[-146.332,111.26],[-142,122.78],
 [-153.21,26.47],[-152.771,50.81],[-158.19,86.04]])base([x,z],.43);
for(const [x,z,s]of [[-207.745,-85.761,.079],[-203.649,-85.382,.079],[-147.09,146.385,.402],[-145.22,141.209,.394]]){
 const dz=Math.sqrt(1-s*s);
 band([x-s*5,z-dz*5],[x+s*5,z+dz*5],2.24,(i,d)=>{
  contact[i]=Math.max(contact[i],.26*pulse(d-1,.26)+.09*pulse(d,1.63));
 });
}

// Place contact under the actual roadside furniture. The railings have
// surveyed bearings and the angled paid bays use a different spacing.
const json=async name=>JSON.parse(await readFile(new URL('geography/'+name+'.json',root)));
const terrain=await json('terrain'),lots=await json('sources/entrance-surfaces-r54');
const network=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const area=new THREE.Group(),solids=[];
const ground=buildEntranceAreaSurfaces(area,lots,features,network.terrainHeight,null,network);
const park=buildInariParking(area,features,ground,await json('sources/entrance-barriers'),network,null,solids);
if(!park)throw Error('Expected both mapped car parks');
const trace=northTrace(features,network);
if(!trace)throw Error('Missing north street. Check its painted verges before baking.');
hommachiVerge(area,trace,park,network,solids,[]);
const boundary=districtTrace(features,network);
if(!boundary)throw Error('Missing Han’eikai lanes');
boundaryLanes(area,boundary,park,network,solids);
function shadeFoot(a,b,r,opacity){
 band(a,b,r*3,(i,d)=>{
  contact[i]=Math.max(contact[i],opacity*pulse(d,r)+.13*pulse(d,r*2.36));
  apron[i]=1;
 });
}
// The recessed service apron, ramp wall and station guide are outside
// the generic street band. Keep their contact registered to the hall.
const {local}=createInariStationArrivalSpec(features,network);
shadeFoot(local(3.362,-13.829),local(3.362,-2.21),.541,.41);
shadeFoot(local(4.9,2.21),local(4.9,12.563),.271,.47);
shadeFoot(local(3.94,-4.93),local(3.94,-4.46),.538,.66);
for(const [u,v,r]of [[4.02,-3.38,.242],[5.086,2.376,.185],[5.086,3.028,.185]]){
 shadeFoot(local(u,v),local(u,v),r,.55);
}
for(const {type,args}of solids){
 const [x,z,w,d,yaw]=args;
 if(type==='cylinder'){base([x,z],w+.31);continue;}
 if(args.at(-1).startsWith('jr_parked_'))continue; // detailed chassis contact in the mesh
 const span=Math.abs(w-d);
 const u=w>d?span*Math.cos(yaw):span*Math.sin(yaw);
 const v=w>d?-span*Math.sin(yaw):span*Math.cos(yaw);
 shadeFoot([x-u,z-v],[x+u,z+v],Math.min(w,d)+.239,.54);
}
const [vx,,vz]=park.drinkMachine.position;
shadeFoot([vx,vz-.26],[vx,vz+.26],.605,.52);
for(const {at,n}of visitorParkingLayout(()=>0).bays){
 for(let i=0;i<n;i++)for(const u of [-.658,.658]){
  shadeFoot(at(i,-1.88,u-.186),at(i,-1.88,u+.186),.189,.33);
 }
}
for(const {x,z,w}of park.pools)if(w<1)shadeFoot([x,z],[x,z],.25,.39);

// R is visibility, G is perceptual roughness, B is the terrain mask.
// Preserve a base grey outside the field with clamped sampling.
for(let i=0;i<N;i++){
 const u=i%W,v=Math.floor(i/W);
 const fade=smooth(Math.min(u,v,W-1-u,H-1-v)/(3*scale));
 // Adjacent lanes account for all contact receivers. Make the unused
 // parts of the image constant and quantize only the two light channels.
 const used=road[i]<30||radius[i]>0||apron[i];
 out[3*i]=used?255-4*Math.round(63.75*fade*contact[i]):255;
 out[3*i+1]=255-4*Math.round(63.75*fade*wear[i]);
 out[3*i+2]=Math.round(255*smooth(radius[i]));
}
const dir=new URL('assets/textures/streets/',root);
await mkdir(dir,{recursive:true});
const file=fileURLToPath(new URL('approach-v1.webp',dir));
// Avoid blocking a large stdin pipe in spawnSync on macOS.
const scratch=await mkdtemp(join(tmpdir(),'inari-street-'));
try{
 const raster=join(scratch,'approach.ppm');
 await writeFile(raster,Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),out]));
 execFileSync('cwebp',['-quiet','-lossless','-m','5','-o',file,raster]);
}finally{
 await rm(scratch,{recursive:true,force:true});
}
console.log('Approach',W,H,'signature',streetSignature(layout),(await readFile(file)).length,'bytes');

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
