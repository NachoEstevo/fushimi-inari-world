import * as THREE from 'three';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// Adjacent parts can share an explicit site key. The sector pass can then
// merge them after floor and collision queries. Pooling the whole map by
// texture would draw distant buildings behind otherwise culled sectors.
const siteMaterials=new WeakMap();

// One opaque vertex-colour batch per compound, including depth-bearing
// details. No intermediate Object3D, material or geometry per timber.
export function precinctPanels(site){
 const points=[],uv=[],colors=[],palette=new Map();
 function face(vertices,tint,light=1){
  if(!palette.has(tint))palette.set(tint,new THREE.Color(tint));
  const {r,g,b}=palette.get(tint);
  for(const i of vertices.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const [x,y,z]=vertices[i],gain=light*(i<2?.88:1);
   points.push(x,y,z);uv.push(.74*(x-z),.71*(y+.27*z+.19*x));
   colors.push(r*gain,g*gain,b*gain);
  }
 }
 function box(x,y,z,w,h,d,tint){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,l=y-h/2,r=y+h/2;
  for(const z of [c,e])face([[a,l,z],[b,l,z],[b,r,z],[a,r,z]],tint);
  for(const x of [a,b])face([[x,l,c],[x,l,e],[x,r,e],[x,r,c]],tint);
  for(const y of [l,r])face([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],tint,y===l?.72:1);
 }
 function finish(group,materials,name){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const map=materials.architecturalSurfaceLibrary?.getMaps('plaster')?.map??null;
  // Resolve the current library texture before reuse. Streaming fills it
  // in place, while a replacement must receive an independent material.
  let mat=siteMaterials.get(site);
  if(!mat||mat.map!==map){
   mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91,side:THREE.DoubleSide,map});
   if(site&&map?.isTexture)siteMaterials.set(site,mat);
  }
  const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;
  mesh.receiveShadow=mesh.castShadow=true;group.add(mesh);
  return points.length/9;
 }
 return {face,box,finish,get vertexCount(){return points.length/3;}};
}

const timber=0x684f3a,shadow=0x453832,sill=0x917056;
export function timberWalls(face,ring,base,floor,height,kind,common=-1){
 const sign=Math.sign(polygonArea(ring));
 const top=floor+height,house=kind==='ochaya'||kind==='residence';
 const service=kind==='service'||kind==='kagura';
 const plaster=service?0xfff8ed:kind==='office'?0xece9dc:kind==='ochaya'?0xe0b479:0xe1c99e;
 for(let i=0;i<ring.length;i++){
  if(i===common)continue;
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const pt=(u,y,out)=>[a[0]+(dx*u+dz*sign*out)/length,y,a[1]+(dz*u-dx*sign*out)/length];
  const panel=(l,r,y,b,out,tint,lit=1)=>face([pt(l,y,out),pt(r,y,out),pt(r,b,out),pt(l,b,out)],tint,lit);
  panel(0,length,base,floor+(service?.27:.15),0,0x999382,.73);
  if(kind==='kagura'&&i>=3&&i<=7){
   const rows=Math.ceil((floor+.27-base)/.34),step=(floor+.27-base)/rows;
   for(let j=0;j<rows;j++){
    const low=base+j*step,high=low+step-.018;
    const run=1.12+.16*Math.sin(2*j);
    for(let l=-(j%2)*run*.49;l<length-.05;l+=run){
     panel(Math.max(0,l),Math.min(length,l+run-.021),low,high,.018,0xbab6a4,.72+.15*Math.cos(l*7-j));
    }
   }
  }
  if(kind==='kagura'&&i===7)continue;
  if(service){
   panel(0,length,floor+.27,top,0,plaster);
   panel(0,length,floor+.28,floor+.79,.016,timber,.74);
   for(const y of [.77,2.18,2.89,height-.16])panel(0,length,floor+y,floor+y+.13,.036,shadow);
   const bays=Math.ceil(length/2.56),step=length/bays;
   const publicFace=kind==='service'?i===13:i===6||i===8||i===9||i===12;
   function projection(u,lo,hi,start,end,color){
    face([pt(u,lo,start),pt(u,lo,end),pt(u,hi,end),pt(u,hi,start)],color);
   }
   for(let j=0;j<=bays;j++){
    const u=Math.min(length-.074,Math.max(.074,j*step));
    panel(u-.074,u+.074,floor+.24,top,.074,shadow);
    panel(u-.046,u+.046,floor+.21,floor+.49,.082,0x979186);
    if(publicFace)for(const k of [-1,1])projection(u+.074*k,floor+.245,top,0,.074,shadow);
   }
   if(length>1.6){
    for(let j=0;j<bays;j++){
     const l=j*step+.095,r=(j+1)*step-.095;
     const door=kind==='service'?i===13&&j===1:i===12||i===9;
     const lo=floor+(door?.27:1.64),hi=floor+(door?2.89:2.19);
     panel(l,r,lo,hi,.026,0x372822);
     const bars=door?17:Math.ceil((r-l)/.143);
     for(let k=0;k<bars;k++){
      const u=l+(k+.5)*(r-l)/bars;
      const width=door?.042:.028;
      panel(u-width,u+width,lo,hi,.081,door?0xc78e55:0x76523c);
      if(publicFace)for(const k of [-1,1])projection(u+k*width,lo,hi,.026,.081,0x643d22);
     }
     panel(l,r,hi-.095,hi,.093,shadow);
     if(door){
      const u=(l+r)/2;
      panel(l,r,lo,lo+.13,.095,timber);
      panel(l,r,hi-.53,hi-.47,.095,timber);
      panel(u-.055,u+.055,lo,hi,.096,0x7c4c2a);
      for(const t of [.18,.41,.73])panel(l,r,lo+t,lo+t+.038,.097,0x926439);
      for(const k of [-1,1]){
       const v=u+k*.122;
       panel(v-.052,v+.052,lo+.98,lo+1.24,.109,0x39332c);
       panel(v-.023,v+.023,lo+1.05,lo+1.18,.117,0xd4a459);
      }
      face([pt(l-.06,lo,.075),pt(r+.06,lo,.075),pt(r+.06,lo-.047,.457),pt(l-.06,lo-.047,.457)],0xb4b3a7);
      panel(l-.06,r+.06,lo-.268,lo-.046,.457,0x8d8e85);
     }else panel(l,r,lo-.08,lo,.088,timber);
     if(publicFace){
      const cap=top-.232;
      for(const y of [cap,cap-.056]){
       face([pt(l-.09,y,.059),pt(r+.09,y,.059),pt(r+.09,y-.052,.274),pt(l-.09,y-.052,.274)],0x60422d);
      }
      panel(l-.09,r+.09,cap-.122,cap-.049,.274,0x68482f);
      const n=Math.ceil((r-l)/.175);
      for(let k=0;k<n;k++){
       const u=l+(k+.5)*(r-l)/n;
       panel(u-.019,u+.019,floor+.32,floor+.78,.033,0x4b3628);
      }
     }
    }
   }
   continue;
  }
  panel(0,length,floor+.15,top,0,plaster);
  panel(0,length,floor+.15,floor+.52,.018,kind==='office'?shadow:timber);
  panel(0,length,floor+.47,floor+.56,.037,sill);
  panel(0,length,top-.24,top,.019,shadow);
  panel(0,length,top-.31,top-.23,.061,timber);
  const bays=Math.max(1,Math.round(length/(house?2.08:2.45)));
  const step=length/bays;
  for(let j=0;j<=bays;j++){
   const u=THREE.MathUtils.clamp(j*step,.057,length-.057);
   panel(u-.052,u+.052,floor+.125,top,.055,timber,.81);
  }
  if(length<1.38)continue;
  const gate=kind==='portal';
  const count=gate?1:bays;
  for(let j=0;j<count;j++){
   const center=(j+.5)*length/count,width=length/(2*count)-(gate?.165:.12);
   const l=center-width,r=center+width;
   if(!gate&&j%4===2&&kind!=='ochaya')continue;
   const bottom=floor+(gate?.13:house?.53:.8),high=top-.45;
   const blind=house&&(j+i)%4===1;
   const paper=house||kind==='annex'&&(j+i)%3===0;
   panel(l-.038,r+.038,bottom-.05,high+.067,.061,shadow);
   const color=gate?0x876243:blind?0xb18e64:paper?0xf0e7ce:0x88948c;
   panel(l,r,bottom,high,.073,color,.73+.18*Math.cos(2.41*j-i));
   const strips=gate?Math.round(width*11):blind?3:paper?6:4;
   for(let k=1;k<strips;k++){
    const u=l+2*width*k/strips,w=k===strips/2?.027:.012;
    panel(u-w,u+w,bottom,high,.088,shadow);
   }
   const bars=gate?[.11,.52,.89]:blind?[.12,.23,.34,.45,.56,.67,.78,.89]:paper?[.24,.49,.74]:[.68];
   for(const t of bars){
    const y=bottom+t*(high-bottom);
    panel(l,r,y,y+(gate?.086:.024),.095,gate?shadow:timber);
   }
   if(gate){
    for(const u of [l+.085,r-.085,center]){
     panel(u-.036,u+.036,bottom,high,.098,0x3c3830);
     for(const t of bars){
      const y=bottom+t*(high-bottom);
      panel(u-.05,u+.05,y-.021,y+.105,.107,0x282b25);
      panel(u-.022,u+.022,y+.022,y+.064,.114,0xc4995e);
     }
    }
   }else{
    if(paper){
     panel(l,r,bottom,bottom+.216,.103,0x907053,.86);
     panel(l,r,bottom+.208,bottom+.248,.106,shadow);
    }else{
     panel(l,r,bottom,bottom+.16,.094,0x44332c);
     panel(center-.024,center+.024,bottom,high,.103,sill);
    }
    face([pt(l-.046,bottom-.042,.031),pt(r+.046,bottom-.042,.031),pt(r+.046,bottom-.081,.173),pt(l-.046,bottom-.081,.173)],timber);
    face([pt(l-.06,high+.09,.038),pt(r+.06,high+.09,.038),pt(r+.06,high+.023,.229),pt(l-.06,high+.023,.229)],timber);
   }
  }
 }
 if(service)return;
 const border=ring.map(p=>new THREE.Vector2(...p));
 for(const tri of THREE.ShapeUtils.triangulateShape(border,[])){
  face(tri.map(i=>[ring[i][0],top,ring[i][1]]),shadow);
 }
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
