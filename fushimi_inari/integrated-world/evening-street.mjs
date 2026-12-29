import * as THREE from 'three';
import {merchantPrintTexture,printBounds,printSize} from './keihan-merchant-print.mjs';
import {panes,shopPrints,windowBox,letteringBox,eveningShopPrint} from './evening-shop-print.mjs';
import {roadField} from './street-finish.mjs';

// Index just the illuminated areas of the shared print. At this scale even
// the 3px inset survives the rounding of normalized, packed UVs.
const [cols,rows]=printSize.map(n=>n/4);
const cell=(v,size)=>Math.round(v*size*4)>>2;
function printIndex(){
 const grid=new Uint8Array(cols*rows),entries=[null];
 for(const id of shopPrints){
  const box=printBounds(id),[u,v,s,t]=box;
  const index=entries.push({id,box,lit:letteringBox(id),pane:panes.includes(id)})-1;
  for(let j=cell(v,rows);j<=cell(t,rows);j++)
   grid.fill(index,j*cols+cell(u,cols),j*cols+cell(s,cols)+1);
 }
 // Snap to the source texel first. A corner exactly at a 4px boundary
 // can round either way in Float32 or in the normalized sector buffers.
 return (u,v)=>entries[grid[cell(u,cols)+cell(v,rows)*cols]];
}

const findPrint=printIndex(),plain={id:'window',box:[0,0,1,1],pane:true};
// Unprinted linen swatch, away from the room strip even as signs are added.
const darkU=Math.round(65535*.938),darkV=Math.round(65535*(1-431/(printSize[1]/2+96)));
const stamps=Array.from({length:8},(_,i)=>windowBox(i));
function roomChoice(x,y,z){
 let h=Math.imul(Math.round(x*4),374761393)^Math.imul(Math.round(z*4),668265263)^Math.round(y*2);
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)%18;
}

// Each rectangular pane has a diagonal spanning both axes in UV0. Its
// midpoint stays the same after indexing, triangle reordering or cell splits.
// Only use UV1. The original artwork, normals and daytime UVs remain intact.
export function mapShopLight(mesh,unprinted=false,pools=[]){
 const g=mesh.geometry,{position:p,uv,normal:n}=g.attributes,index=g.index;
 if(!uv||!p||g.attributes.uv1)return 0;
 const data=new Uint16Array(p.count*2);
 for(let i=0;i<p.count;i++){data[i*2]=darkU;data[i*2+1]=darkV;}
 const corners=[0,0,0],center=new THREE.Vector3(),normal=new THREE.Vector3();
 let faces=0;
 const count=index?.count??p.count;
 for(let j=0;j<count;j+=3){
  const a=index?index.getX(j):j;
  const tile=unprinted?plain:findPrint(uv.getX(a),uv.getY(a));
  if(!tile)continue;
  const b=index?index.getX(j+1):j+1,c=index?index.getX(j+2):j+2;
  const {id,pane,box:[u,v,s,t]}=tile;
  const du=s-u,dv=t-v;
  const u0=uv.getX(a),v0=uv.getY(a),u1=uv.getX(b),v1=uv.getY(b);
  // The two source windings are both in use, including THREE.PlaneGeometry.
  const across=(i,k)=>Math.abs(uv.getX(i)-uv.getX(k))>du*.96&&Math.abs(uv.getY(i)-uv.getY(k))>dv*.96;
  let l=a,r=c;
  if(Math.abs(u0-u1)>du*.96&&Math.abs(v0-v1)>dv*.96)r=b;
  else if(!across(l,r))l=b;
  const whole=across(l,r);
  const h=Math.abs(p.getY(l)-p.getY(r)),w=Math.hypot(p.getX(l)-p.getX(r),p.getZ(l)-p.getZ(r));
  const lamp=id==='lantern'||id==='chouchin';
  if((pane||id==='screen')&&(!whole||h<(id==='blinds'?.79:.51)||w<.38))continue;
  center.set((p.getX(l)+p.getX(r))*.5,(p.getY(l)+p.getY(r))*.5,(p.getZ(l)+p.getZ(r))*.5).applyMatrix4(mesh.matrixWorld);
  const seed=roomChoice(center.x,center.y,center.z);
  if(pane&&(seed>=(id==='window'?10:id==='glass'?7:5)))continue;
  if(id==='screen'&&seed>9)continue;
  const [x,y,x1,y1]=pane?stamps[seed%8]:tile.lit;
  corners[0]=a;corners[1]=b;corners[2]=c;
  for(const i of corners){
   data[2*i]=Math.round(65535*(x+(uv.getX(i)-u)*(x1-x)/du));
   data[2*i+1]=Math.round(65535*(y+(uv.getY(i)-v)*(y1-y)/dv));
  }
  faces++;
  // Use only one triangle per display. Link the spread and orientation
  // to the actual frontage. No extra geometry or moving light per shop.
  if(!n||(!lamp&&(!whole||w*h<.26))||(pane&&h<1.63)||id==='blinds')continue;
  if(uv.getY(a)+uv.getY(b)+uv.getY(c)>1.5*(v+t))continue;
  normal.fromBufferAttribute(n,a).transformDirection(mesh.matrixWorld);
  if(Math.abs(normal.y)>.26)continue;
  const offset=lamp?.16:pane?.57:.44;
  pools.push({x:center.x+normal.x*offset,z:center.z+normal.z*offset,nx:normal.x,nz:normal.z,
   w:lamp?.71:Math.min(w,5),power:lamp?.48:pane?.61:.7,cool:pane&&(seed===1||seed===6)});
 }
 g.setAttribute('uv1',new THREE.BufferAttribute(data,2,true));
 return faces;
}

function pavementLight(pools){
 const {x,z,width,depth}=roadField,canvas=document.createElement('canvas');
 canvas.width=width*2;canvas.height=depth*2;
 const c=canvas.getContext('2d');if(!c)return null;
 c.fillStyle='black';c.fillRect(0,0,canvas.width,canvas.height);
 // Close rows of lantern facets produce a single, bounded reflection.
 const occupied=new Set();
 for(const p of pools.sort((a,b)=>b.power-a.power)){
  const u=(p.x-x)*2,v=(p.z-z)*2;
  if(u<6||v<6||u>canvas.width-6||v>canvas.height-6)continue;
  const key=Math.floor(u*.4)+Math.floor(v*.4)*canvas.width;
  if(occupied.has(key))continue;
  occupied.add(key);
  c.save();c.translate(u,v);c.rotate(Math.atan2(-p.nx,p.nz));
  c.scale(4+p.w,5.8+.25*p.w);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,p.cool?'#92cadd':'#ffc17b');
  g.addColorStop(.38,p.cool?'#518cac':'#bf7947');g.addColorStop(1,'black');
  c.globalAlpha=p.power;c.globalCompositeOperation='lighten';c.fillStyle=g;c.fillRect(-1,-1,2,2);
  c.restore();
 }
 const t=new THREE.CanvasTexture(canvas);
 t.name='Inari · shop light on paving';t.flipY=false;t.channel=1;t.colorSpace=THREE.SRGBColorSpace;
 return t;
}

export function installEveningStreet(scene,assembly,emitters){
 const shops=new Set(),roads=new Set(),pools=[...(assembly.inariParking?.pools??[])];
 const field=assembly.streetFinish?.field,source=merchantPrintTexture(assembly.root);
 let faces=0;
 if(source.isCanvasTexture)scene.traverse(mesh=>{
  const m=mesh.material;
  if(!mesh.isMesh||!m?.isMeshStandardMaterial||!mesh.geometry.attributes.uv)return;
  const plain=m.name==='Keihan residential windows';
  if((plain||m.map===source)&&!m.emissiveMap&&!mesh.geometry.attributes.uv1){
   faces+=mapShopLight(mesh,plain,pools);shops.add(m);
  }
  if(field&&m.aoMap===field&&m.roughnessMap===field&&!m.lightMap)roads.add(m);
 });
 for(const [x,,z]of emitters)pools.push({x,z,nx:0,nz:1,w:2.2,power:.79});
 const light=shops.size?eveningShopPrint(source):null;
 const paving=roads.size?pavementLight(pools):null;
 if(light)for(const m of shops){m.emissiveMap=light;m.emissive.setScalar(1);}
 if(paving)for(const m of roads)m.lightMap=paving;
 return {
  stats:{faces,printMaterials:shops.size,roadMaterials:roads.size,pools:pools.length},
  setMode(mode){
   const night=mode==='night',gold=mode==='gold';
   if(light)for(const m of shops)m.emissiveIntensity=night?.88:gold?.36:0;
   if(paving)for(const m of roads)m.lightMapIntensity=night?5.3:gold?1.55:0;
  }
 };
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
