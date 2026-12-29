import * as THREE from 'three';

// Four elevations in one sheet. The tall west and north walls follow the
// building fronts. The two oblique ones run along the sloping tea garden.
// Each plane is nx*x+nz*z = limit, with its normal pointing out of the pond.
const sides=[
 {nx:-1,nz:0,limit:-103}, {nx:0,nz:-1,limit:132},
 {nx:1,nz:.72,limit:64}, {nx:-1,nz:1,limit:-205}
];
const width=384,rows=80,rise=16,span=96;
const climates={
 day:{sky:0xb9d3df,gain:.74},gold:{sky:0xfaa778,gain:.43},night:{sky:0x4c6c91,gain:.15}
};
const gap=(side,x,z)=>side.limit-side.nx*x-side.nz*z;
function nearestSide(x,z){
 let best=Infinity,index=0;
 for(let k=0;k<4;k++){
  const side=sides[k],d=gap(side,x,z)/Math.hypot(side.nx,side.nz);
  if(d<best){index=k;best=d;}
 }
 return index;
}
const column=(k,x,z)=>width*(k%2?x-94:z+149)/span;

// Draw triangles in the near-orthographic view of each facade. The depth
// test matters for recessed panels and the corners of overlapping roofs.
function paintBuildings(geometry,level,data){
 const {position:p,color:c}=geometry.attributes;
 const tint=new THREE.Color(),depth=new Float32Array(width*rows*2).fill(Infinity);
 for(let i=0;i<p.count;i+=3){
  const x=p.getX(i),z=p.getZ(i),k=nearestSide(x,z);
  if(k>=2)continue;
  const u=column(k,x,z),v=(p.getY(i)-level)*rows/rise;
  const a=column(k,p.getX(i+1),p.getZ(i+1))-u,b=(p.getY(i+1)-p.getY(i))*rows/rise;
  const d=column(k,p.getX(i+2),p.getZ(i+2))-u,e=(p.getY(i+2)-p.getY(i))*rows/rise;
  const det=a*e-b*d;
  if(Math.abs(det)<.001)continue;
  const x0=Math.max(0,Math.floor(u+Math.min(0,a,d))),x1=Math.min(width,Math.ceil(u+Math.max(0,a,d)));
  const y0=Math.max(0,Math.floor(v+Math.min(0,b,e))),y1=Math.min(rows-2,Math.ceil(v+Math.max(0,b,e)));
  const side=sides[k],base=-gap(side,x,z);
  const dz1=-gap(side,p.getX(i+1),p.getZ(i+1))-base,dz2=-gap(side,p.getX(i+2),p.getZ(i+2))-base;
  const rgb=tint.fromBufferAttribute(c,i).multiplyScalar(.63).getHex();
  for(let y=y0;y<y1;y++)for(let col=x0;col<x1;col++){
   const du=col+.5-u,dv=y+.5-v;
   const r=(du*e-dv*d)/det,s=(dv*a-du*b)/det;
   if(r<0||s<0||r+s>1)continue;
   const j=(k*rows+y)*width+col,distance=base+r*dz1+s*dz2;
   if(distance>depth[j]+.001)continue;
   depth[j]=distance;
   data[4*j]=rgb>>16;data[4*j+1]=rgb>>8;data[4*j+2]=rgb;data[4*j+3]=0;
  }
 }
}

// Rasterize the existing facade panels, garden and stone margins at setup.
// No reflection camera, offscreen render pass or update when walking.
// Alpha denotes open sky; RGB is shaded material colour in sRGB.
export function gardenElevations(root,pond){
 const {waterLevel}=pond.ponds[0];
 const data=new Uint8Array(width*rows*4*4);
 for(let i=3;i<data.length;i+=4)data[i]=255;
 function stripe(k,x,lo,hi,rgb){
  if(x<0||x>=width)return;
  const a=Math.max(0,Math.floor((lo-waterLevel)*rows/rise));
  const b=Math.min(rows-2,Math.ceil((hi-waterLevel)*rows/rise));
  for(let y=a;y<b;y++){
   const p=((k*rows+y)*width+x)*4;
   data[p]=rgb>>16;data[p+1]=rgb>>8;data[p+2]=rgb;data[p+3]=0;
  }
 }
 const building=root.getObjectByName('Yashimaga west and north mapped buildings');
 if(building)paintBuildings(building.geometry,waterLevel,data);
 const bank=waterLevel;
 for(let k=0;k<4;k++)for(let i=0;i<width;i++){
  const x=k%2?94+i*span/width:0,z=k%2?0:i*span/width-149;
  const h=(k===2?1.88:k===3?.96:.55)+.14*Math.sin((x+z)*.85)+.09*Math.sin(i*4.73);
  stripe(k,i,bank,bank+h,k===0?0x464a35:0x394620);
  stripe(k,i,bank,bank+.24+.12*Math.sin(i*2.4),0x282e22);
 }
 // Locate the real berm and the tree stems in front of those walls.
 for(const {x,y,z,tree} of pond.garden?.roots??[]){
  const k=nearestSide(x,z),u=Math.floor(column(k,x,z));
  if(tree)stripe(k,u,bank,y+(x>142||z> -92?2.52:5),0x473527);
  stripe(k,u,bank,y,0x3e4926);
 }
 const leaves=root.getObjectByName('Yashimaga layered evergreen foliage');
 const m=new THREE.Matrix4(),size=new THREE.Vector3();
 if(leaves){
  for(let i=0;i<leaves.count;i++){
   leaves.getMatrixAt(i,m);size.setFromMatrixScale(m);
   const x=m.elements[12],y=m.elements[13],z=m.elements[14],k=nearestSide(x,z),cx=column(k,x,z);
   const r=size.x*width/span;
   for(let u=Math.floor(cx-r);u<cx+r;u++){
    const t=(u+.5-cx)/r;
    const v=Math.sqrt(Math.max(0,1-t*t));
    const edge=.17*Math.sin(u*5.61+i)+.12*Math.cos(u*9.12-i);
    const bottom=y-size.y*(v*.78+edge),top=y+size.y*(v+edge);
    stripe(k,u,bottom,top,i%3?0x2d4527:0x223623);
    stripe(k,u,top-size.y*v*.34,top,u%3?0x475d32:0x576837);
   }
  }
 }
 const atlas=new THREE.DataTexture(data,width,4*rows);
 atlas.name='Yashimaga · reflected garden and facades';
 atlas.colorSpace=THREE.SRGBColorSpace;atlas.magFilter=THREE.LinearFilter;
 atlas.minFilter=THREE.LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true;
 return atlas;
}

// Intersect a reflected world ray with the nearest bank plane. The short
// inlets extend past these four faces; fade to sheltered water there.
export function installGardenReflections(root,pond,material){
 if(!material?.isNodeMaterial||!THREE.TSL||!material.userData.waterAppearance||material.envNode)return;
 const {Fn,positionWorld,normalWorld,vec2,vec4,texture,uniform,smoothstep}=THREE.TSL;
 const atlas=gardenElevations(root,pond);
 const sky=uniform(new THREE.Color()),gain=uniform(1);
 const nx=vec4(...sides.map(s=>s.nx)),nz=vec4(...sides.map(s=>s.nz));
 const margin=vec4(...sides.map(s=>s.limit)).sub(positionWorld.x.mul(nx)).sub(positionWorld.z.mul(nz));
 const near=margin.x.min(margin.y).min(margin.z.min(margin.w));
 const open=smoothstep(-.62,2.5,near);
 material.metalness=0;
 material.roughnessNode=uniform(.086);
 material.colorNode=material.colorNode.mul(open.mul(.19).add(.32)).mul(THREE.TSL.vec3(.82,1,1.17));
 material.envNode=Fn(builder=>{
  const ray=builder.context.getUV();
  if(ray===normalWorld)return sky.mul(.42);
  const speed=ray.x.mul(nx).add(ray.z.mul(nz));
  const t=margin.max(2.15).div(speed.max(.001)).toVar();
  const distance=t.x.min(t.y).min(t.z.min(t.w)).toVar();
  const wall=distance.equal(t.x).select(0,distance.equal(t.y).select(1,distance.equal(t.z).select(2,3)));
  const p=positionWorld.xz.add(ray.xz.mul(distance));
  const u=distance.equal(t.x.min(t.z)).select(p.y.add(149),p.x.sub(94)).div(span);
  const v=ray.y.mul(distance).div(rise).clamp(2/rows,1-2/rows);
  const image=texture(atlas,vec2(u,v.add(wall).mul(.25))).level(distance.mul(.021).clamp(.15,1.45));
  return image.rgb.mul(gain).add(sky.mul(image.a)).mul(open.mul(2.56).add(1.11));
 })();
 const effect=material.userData.waterAppearance,{setMode}=effect;
 effect.setMode=mode=>{
  setMode(mode);
  sky.value.set(climates[mode].sky);
  gain.value=climates[mode].gain;
 };
 effect.setMode(effect.mode);
 material.addEventListener('dispose',()=>atlas.dispose());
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
