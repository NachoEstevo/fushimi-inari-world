import * as THREE from 'three';

// A pair of feathered contact patches for nearby feet. Each patch is an
// indexed disk with an inner ring and a transparent outer edge. The same
// buffer covers the precinct, shopping street and station bench.
const worlds=new WeakMap();
const sides=10,size=1+sides*2,capacity=24;
const across=[],along=[];
for(let i=0;i<sides;i++){
 const angle=i*2*Math.PI/sides;
 across.push(Math.sin(angle));along.push(Math.cos(angle));
}

function createPatches(){
 const geometry=new THREE.BufferGeometry(),indices=[];
 const positions=new THREE.BufferAttribute(new Float32Array(size*capacity*3),3);
 const colors=new THREE.BufferAttribute(new Uint8Array(size*capacity*4),4,true);
 for(let i=0;i<capacity;i++){
  const base=i*size;
  for(let j=0;j<sides;j++){
   const a=base+1+j,b=base+1+(j+1)%sides;
   indices.push(base,a,b,a,a+sides,b,b,a+sides,b+sides);
  }
 }
 geometry.setIndex(indices);
 geometry.setAttribute('position',positions);
 geometry.setAttribute('color',colors);
 const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false});
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Visitor contacts';mesh.visible=false;mesh.frustumCulled=false;
 return mesh;
}

export const visitorContacts=root=>worlds.get(root);

export function installVisitorContacts(root){
 const mesh=createPatches(),{geometry}=mesh,other=new Set();
 const {position,color}=geometry.attributes;
 const slots=Array.from({length:capacity},()=>({}));
 let used=0,stamp,first,dirty=false;
 function patch(x,y,z,yaw,width,length,strength,pitch=0,roll=0){
  const alpha=Math.round(strength*255);
  if(used>=capacity||!alpha)return;
  const s=slots[used],index=used++*size;
  if(s.x===x&&s.y===y&&s.z===z&&s.yaw===yaw&&s.alpha===alpha&&s.pitch===pitch&&s.roll===roll&&s.width===width&&s.length===length)return;
  s.x=x;s.y=y;s.z=z;s.yaw=yaw;s.alpha=alpha;s.pitch=pitch;s.roll=roll;s.width=width;s.length=length;
  dirty=true;
  const sin=Math.sin(yaw),cos=Math.cos(yaw),rise=Math.tan(roll),grade=Math.tan(pitch);
  position.setXYZ(index,x,y+.004,z);color.array[index*4+3]=alpha;
  for(let j=0;j<sides;j++){
   const a=width*across[j],b=length*along[j],dx=a*cos+b*sin,dz=b*cos-a*sin,dy=a*rise-b*grade;
   const i=index+1+j;
   position.setXYZ(i,x+dx*.48,y+.004+dy*.48,z+dz*.48);
   position.setXYZ(i+sides,x+dx,y+.004+dy,z+dz);
   color.array[i*4+3]=Math.round(alpha*.62);
  }
 }
 function draw(p,eye){
  if(!p.root.visible)return;
  const {position:at}=p.root,d=at.distanceToSquared(eye);
  if(d>=144)return;
  const strength=1-THREE.MathUtils.smoothstep(d,49,144);
  if(p.cat){
   patch(at.x,at.y,at.z+.023,0,.165,.216,.515*strength);
   for(const side of [-1,1])patch(at.x+.041*side,at.y,at.z-.118,0,.044,.067,.53*strength);
  }else if(p.steps){
   for(const {pose:f} of p.steps.feet){
    const pitch=f.grade,y=f.floor;
    const shade=.56*strength*(1-.77*THREE.MathUtils.smoothstep(f.y-y,0,.095));
    patch(f.x+.044*Math.sin(f.yaw),y-.044*Math.tan(pitch),f.z+.044*Math.cos(f.yaw),f.yaw,.157,.222,shade,pitch,f.roll);
   }
  }else{
   // Beyond the range of the planted gait, use a single soft shadow.
   patch(at.x,at.y,at.z,p.root.rotation.y,.3,.237,strength*.28);
  }
 }
 const contacts={
  mesh,
  watch(person){other.add(person);return ()=>other.delete(person);},
  update(camera,time,people){
   // Both pedestrian groups advance on the same viewer clock. Collect
   // after each has moved, retaining the exact height of its last step.
   if(!first||stamp!==time||first===people){
    stamp=time;first=people;used=0;
    for(const p of other)draw(p,camera.position);
   }
   for(const p of people)draw(p,camera.position);
   mesh.visible=used>0;
   geometry.setDrawRange(0,used*sides*9);
   if(dirty){position.needsUpdate=true;color.needsUpdate=true;dirty=false;}
  },
  dispose(){worlds.delete(root);first=null;other.clear();mesh.removeFromParent();geometry.dispose();mesh.material.dispose();}
 };
 root.add(mesh);worlds.set(root,contacts);return contacts;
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
