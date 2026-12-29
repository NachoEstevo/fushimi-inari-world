import {kandakaraWorship} from './kandakara-worship.mjs';
import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

const ID='way/626313677', NAME='Kandakara mapped shrine';
const SOURCE='https://kyototemples.jp/archives/3569';

const risers=3,rise=.15,tread=.46,start=.11;
const tableDepth=2.05,tableHalf=.25;
// The visual stone also runs underneath the table. Only the corridor between
// the railings is walkable. Use the exact same local frame as the treads.
export function kandakaraStepHeight(approach,x,z){
 if(!approach||Math.abs(x-approach.x)>2||Math.abs(z-approach.z)>1)return;
 const dx=x-approach.x,dz=z-approach.z;
 const v=-dx*approach.tz+dz*approach.tx;
 if(v<start||v>tableDepth-tableHalf-.3||Math.abs(dx*approach.tx+dz*approach.tz)>approach.halfWidth)return;
 return approach.floor+Math.min(risers,1+Math.floor((v-start)/tread))*rise;
}

// Clip each mapped roof triangle at the ridge so the pitched surface stays
// inside the concave OSM footprint, including the small projecting wings.
function clip(poly,axis,ridge,sign){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=sign*(a[axis]-ridge),db=sign*(b[axis]-ridge);
  if(da>=0)out.push(a);
  if((da<0&&db>0)||(da>0&&db<0)){
   const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
  }
 }
 return out;
}
// OSM identifies the concave footprint. The 2019 photograph shows an open
// west-facing timber worship hall, gable and four shide. Roof profile, heights
// and internal layout are inferred; the geometry remains in the mapped outline.
export function buildKandakaraShrine(root,features,surfaces,materials,targets,effect){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 const building=features.buildings.find(b=>b.id===ID);
 const ring=building?.points?.slice(0,-1);
 if(!ring||ring.length!==13||!ring.every(p=>Array.isArray(p)&&p.length>=3&&p.every(Number.isFinite)))return {builtIds:[],built:false};
 // The worship frontage is registered to the current west edge, not inferred
 // from arbitrary replacement polygon indices after a future map update.
 if(Math.hypot(ring[2][0]-382.238,ring[2][2]-67.092)>1)return {builtIds:[],built:false};
 const grades=ring.map(p=>surfaces.height(p[0],p[2]));
 if(!grades.every(Number.isFinite))return {builtIds:[],built:false};
 const base=Math.min(...grades),eave=Math.max(...grades)+2.8;
 // Pitch the west hall independently of the asymmetrical rear wings.
 const rear=ring.slice(4).concat([ring[0]]);
 const shape=rear.map(p=>new THREE.Vector2(p[0],p[2]));
 const triangles=THREE.ShapeUtils.triangulateShape(shape,[]);
 if(!triangles.length)return {builtIds:[],built:false};
 const xs=rear.map(p=>p[0]),zs=rear.map(p=>p[2]);
 const axis=Math.max(...xs)-Math.min(...xs)>Math.max(...zs)-Math.min(...zs)?1:0;
 const values=axis===0?xs:zs,min=Math.min(...values),max=Math.max(...values),ridge=(min+max)/2;
 const roofHeight=p=>eave+1.25*(1-Math.abs(p[axis]-ridge)/((max-min)/2));
 const group=new THREE.Group();group.name=NAME;const parts=staticParts(group);
 const woodMap=textureStreaming.load(new URL('../assets/textures/kandakara-cedar-albedo-v1.webp',import.meta.url).href);
 woodMap.colorSpace=THREE.SRGBColorSpace;woodMap.wrapS=woodMap.wrapT=THREE.RepeatWrapping;
 const wood=new THREE.MeshStandardMaterial({color:'#e4d6c4',map:woodMap,roughness:.9,side:THREE.DoubleSide,vertexColors:true,
  normalMap:materials.vermilionMat?.normalMap??null,roughnessMap:materials.vermilionMat?.roughnessMap??null,
  normalScale:new THREE.Vector2(.16,.16)});
 wood.name='Kandakara timber';
 // Static local contact shading uses existing vertices and the timber batch.
 // Depth is measured from the registered west frontage; the transition is
 // gentle so the exposed posts remain light while the hall reads recessed.
 const shadeWood=geometry=>{
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const foot=THREE.MathUtils.clamp(1-(p.getY(i)-base)/.42,0,1),under=Math.max(0,-n.getY(i));
   const depth=THREE.MathUtils.clamp((p.getX(i)-ring[2][0]-.55)/4,0,1);
   const interior=depth*depth*(3-2*depth);
   const shade=(1-.13*foot-.10*under)*(1-.34*interior);colors.set([shade,shade,shade],i*3);
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));return geometry;
 };
 const roof=materials.copperRoofMat?.clone()??new THREE.MeshStandardMaterial();
 roof.name='Kandakara dark roof';roof.color.set('#485950');roof.map=null;roof.roughness=.9;roof.metalness=.08;roof.side=THREE.DoubleSide;
 const rope=new THREE.MeshStandardMaterial({color:'#c0aa7d',roughness:1});
 const paper=new THREE.MeshStandardMaterial({color:'#eeeae0',roughness:1,side:THREE.DoubleSide});
 const stone=(materials.entryStoneMat??materials.stoneMat??new THREE.MeshStandardMaterial({color:'#a3a297',roughness:1})).clone();
 stone.name='Kandakara cut granite';stone.vertexColors=true;
 const wall=[];
 for(let i=0;i<rear.length;i++){
  const a=rear[i],b=rear[(i+1)%rear.length];
  wall.push(a[0],base,a[2],b[0],base,b[2],b[0],eave,b[2],a[0],base,a[2],b[0],eave,b[2],a[0],eave,a[2]);
 }
 // Close the gable below the pitch, splitting edges at the ridge.
 for(let i=0;i<rear.length;i++){
  const a=[rear[i][0],rear[i][2]],b=[rear[(i+1)%rear.length][0],rear[(i+1)%rear.length][2]];
  const split=(a[axis]-ridge)*(b[axis]-ridge)<0;
  const t=split?(ridge-a[axis])/(b[axis]-a[axis]):0;
  const edge=split?[a,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],b]:[a,b];
  for(let j=1;j<edge.length;j++){
   const p=edge[j-1],q=edge[j];wall.push(p[0],eave,p[1],q[0],eave,q[1],q[0],roofHeight(q),q[1],p[0],eave,p[1],q[0],roofHeight(q),q[1],p[0],roofHeight(p),p[1]);
  }
 }
 const wallGeometry=new THREE.BufferGeometry();wallGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wall,3));wallGeometry.computeVertexNormals();parts.put(shadeWood(wallGeometry),wood);
 const roofVertices=[];
 for(const tri of triangles){
  const points=tri.map(i=>[rear[i][0],rear[i][2]]);
  for(const sign of [-1,1]){
   const polygon=clip(points,axis,ridge,sign);
   for(let i=1;i+1<polygon.length;i++)for(const p of [polygon[0],polygon[i],polygon[i+1]])roofVertices.push(p[0],roofHeight(p),p[1]);
  }
 }
 parts.sheet(roofVertices,roof);
 // The mapped approach terminates at the west-facing worship frontage.
 // The photo shows an open hall, thick posts, lintels, rafters, rope, four
 // streamers and low lattice. Keep details inside the registered footprint.
 const a=ring[1],b=ring[3],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
 const tx=dx/length,tz=dz/length;
 const at=(t,y,inset=.16)=>[a[0]+dx*t-inset*tz,y,a[2]+dz*t+inset*tx];
 const beam=(u,v,r,material=wood)=>{
  if(material!==wood)return parts.beam(u,v,r,material,r,6);
  const start=new THREE.Vector3(...u),end=new THREE.Vector3(...v),delta=end.clone().sub(start);
  const geometry=new THREE.BoxGeometry(r*2,delta.length(),r*2);
  // Box coordinates are still in beam space here: V follows its long axis.
  const positions=geometry.attributes.position,normal=geometry.attributes.normal,uv=geometry.attributes.uv;
  for(let i=0;i<positions.count;i++){
   const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));
   uv.setXY(i,(nx>ny?positions.getZ(i):positions.getX(i))/1.5,(ny>.9?positions.getZ(i):positions.getY(i))/1.5);
  }
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
  return parts.put(shadeWood(geometry.translate(...start.add(end).multiplyScalar(.5).toArray())),material,false);
 };
 const yaw=Math.atan2(-dz,dx);
 const box=(width,height,depth,t,y,inset,material)=>{
  const geometry=new THREE.BoxGeometry(width,height,depth).rotateY(yaw).translate(...at(t,y,inset));
  if(material===stone){
   const p=geometry.attributes.position,n=geometry.attributes.normal,rgb=[];
   for(let i=0;i<p.count;i++){
    const light=n.getY(i)>.9?1:Math.abs(p.getY(i)-y-height/2)<.001?.84:.5;
    rgb.push(light,light,light*.97);
   }
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  }
  parts.put(material===wood?shadeWood(geometry):geometry,material);
 };
 const frontGrade=surfaces.height(ring[2][0],ring[2][2]);
 const [x,,z]=at(.5,frontGrade,0);
 const approach={x,z,tx,tz,floor:frontGrade,halfWidth:.21*length-.32};
 const counterY=frontGrade+risers*rise,landingBottom=Math.min(base,frontGrade);
 const landing=start+risers*tread;
 for(let i=0;i<risers;i++){
  const h=frontGrade+(i+1)*rise-landingBottom+.24;
  box(length*.66,h,tread,.5,landingBottom-.24+h/2,start+(i+.5)*tread,stone);
 }
 box(length*.66,counterY-landingBottom,2.3,.5,(counterY+landingBottom)/2,landing+1.15,stone);
 box(1.5,.1,tableHalf*2,.5,counterY+.82,tableDepth,wood);
 for(const t of [.5-0.6/length,.5+0.6/length])for(const depth of [1.88,2.22])
  box(.08,.77,.08,t,counterY+.385,depth,wood);
 // Keep the open lattice visible in front of the recessed backing.
 for(const t of [.21,.36,.64,.79])beam(at(t,counterY+.04,3.3),at(t,eave-.12,3.3),.035);
 for(const y of [counterY+.48,counterY+1.05,counterY+1.62]){
  beam(at(.21,y,3.3),at(.36,y,3.3),.025);
  beam(at(.64,y,3.3),at(.79,y,3.3),.025);
 }
 beam(at(.36,counterY+.04,3.3),at(.36,eave-.12,3.3),.065);
 beam(at(.64,counterY+.04,3.3),at(.64,eave-.12,3.3),.065);
 beam(at(.36,eave-.12,3.3),at(.64,eave-.12,3.3),.065);
 // Narrow stone joints beneath the table, clear of the walkable edge.
 for(const t of [.32,.5,.68]){
  box(.012,.009,2.22,t,counterY+.001,2.64,roof);
 }
 westHall({parts,at,beam,box,eave,base,wood,roof,stone,rope});
 for(const t of [.31,.43,.57,.69]){
  // A folded paper zigzag, all on the open facade plane.
  const vertices=[],step=.095,w=.095;
  for(let i=0;i<6;i++){
   const t0=t+(i%2?-.012:.012),t1=t+(i%2?.012:-.012);
   const y0=eave-.39-i*step,y1=y0-step;
   const p=at(t0-w/length/2,y0,.17),q=at(t0+w/length/2,y0,.17);
   const r=at(t1-w/length/2,y1,.17),s=at(t1+w/length/2,y1,.17);
   vertices.push(...p,...q,...r,...r,...q,...s);
  }
  parts.sheet(vertices,paper);
 }
 // Two low railings: horizontal rails and crossed thin lattice inside posts.
 for(const [lo,hi] of [[.10,.29],[.71,.90]]){
  const post=lo<.5?hi:lo;
  box(.09,counterY+1-base,.09,post,(base+counterY+1)/2,.38,wood);
  box(.105,.05,.105,post,counterY+1,.38,roof);
  for(const y of [counterY+.25,counterY+.95])beam(at(lo,y,.38),at(hi,y,.38),.035);
  for(let i=0;i<5;i++){
   const t=lo+(hi-lo)*i/5,u=lo+(hi-lo)*(i+1)/5;
   beam(at(t,counterY+.25,.38),at(u,counterY+.95,.38),.016);
   beam(at(t,counterY+.95,.38),at(u,counterY+.25,.38),.016);
  }
 }
 const stats=parts.flush();
 stats.triangles+=kandakaraWorship(group,materials,at(.5,counterY+.87,tableDepth),yaw,targets,effect,eave-counterY-.87);
 stats.batches++;stats.primitives++;
 group.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 const [px,py,pz]=at(.5,eave+.424,tableDepth-1.755);
 const tablet={x:px,y:py,z:pz,yaw:yaw+Math.PI};
 group.userData={tablet,built:true,builtIds:[ID],source:SOURCE,sourceDate:'2019',dimensionsInferred:true,roofInferred:true,front:'west approach',frontGrade,landingY:counterY,shide:4,steps:risers,stepRise:rise,approach,landingInferred:true,counterInferred:true,extraLights:0,extraColliders:0,...stats};
 root.add(group);return group.userData;
}

// The front gable follows the worship axis. Fold the metal over its edges
// and recess the siding, leaving the brackets and fascia in the light.
function westHall({parts,at,beam,box,eave,base,wood,roof,stone,rope}){
 const skin=[],steps=16;
 const height=t=>eave+.16+1.34*(1-Math.abs(2*t-1))**1.4+.09*(2*t-1)**8;
 const quad=(a,b,c,d)=>skin.push(...a,...b,...d,...d,...b,...c);
 for(let i=0;i<steps;i++){
  const l=i/steps,r=(i+1)/steps,h=height(l),k=height(r);
  for(const offset of [0,-.11]){
   quad(at(l,h+offset,.02),at(r,k+offset,.02),at(r,k+offset,4.59),at(l,h+offset,4.59));
  }
  quad(at(l,h,.02),at(l,h-.11,.02),at(r,k-.11,.02),at(r,k,.02));
  quad(at(l,h,4.59),at(r,k,4.59),at(r,eave,4.59),at(l,eave,4.59));
  quad(at(l,h-.1,.55),at(r,k-.1,.55),at(r,eave-.1,.55),at(l,eave-.1,.55));
  beam(at(l,h-.165,.123),at(r,k-.165,.123),.054);
  if(i>0&&i%2===0){
   box(.11,h-eave-.08,.106,l,(eave+h-.08)/2,.463,wood);
   box(.137,.12,.24,l,h-.178,.237,wood);
  }
 }
 for(const t of [0,1]){
  const y=height(t);
  quad(at(t,y,.02),at(t,y,4.59),at(t,y-.11,4.59),at(t,y-.11,.02));
 }
 parts.sheet(skin,roof);
 box(.25,.16,4.59,.5,height(.5)+.038,2.305,roof);
 box(.21,.24,.13,.5,height(.5),.08,roof);
 box(5.14,.16,.43,.5,eave-.035,.35,wood);
 for(const side of [-1,1]){
  const t=.5+side*.42;
  box(.15,eave-base+.34,4.01,.5+side*.451,(eave+base-.18)/2,2.62,wood);
  box(.196,.146,4.49,.5+side*.452,eave+.042,2.342,wood);
  box(.365,.63,.4,t,base+.095,.31,stone);
  beam(at(t,base+.39,.31),at(t,eave-.02,.31),.12);
  box(.264,.13,.265,t,base+.47,.31,roof);
  box(.394,.173,.438,t,eave-.33,.289,wood);
  box(.558,.139,.52,t,eave-.194,.318,wood);
  box(.23,.16,.47,t,eave-.06,.26,wood);
 }
 beam(at(.08,eave-.18,.24),at(.92,eave-.18,.24),.112);
 beam(at(.08,eave-.36,.206),at(.92,eave-.36,.206),.045,rope);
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
