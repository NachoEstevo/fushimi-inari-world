import * as THREE from 'three';
import {paintPoster} from './shop-poster-art.mjs';

// Pictorial posters used to share 70 px cells with the lettered signs. They
// now live on one sheet of their own, about 500 px each, in both qualities.
// Shop builders keep calling panel(); large panels with these prints are
// collected here in world metres and drawn together.
const SIZE=2048,HEIGHT=2256;
// A print that exists only as a poster borrows this cell on the shared sheet.
export const posterFallback=Object.freeze({udon:'meal'});
export const posterCells=Object.freeze([
 ['owl',0,0,1024,152],['owl',0,152,1024,232],['owl',1024,0,484,384],
 ['steak',1508,0,540,500],
 ['boba',0,384,1024,424],['waffle',0,808,1024,408],
 ['boba',1024,384,484,384],['waffle',1024,768,484,384],
 ['boba',0,1216,358,520],['waffle',358,1216,420,520],['cone',778,1216,246,502],
 ['cone',1024,1152,484,410],['sandwich',1508,500,540,338],
 ['steak',1508,838,365,500],['salmonBowl',1024,1562,378,486],['salmonMenu',1402,1562,558,486],
 ['berries',1508,1338,540,224],['berries',0,1736,240,312],['visitorMap',240,1736,418,312],['berries',658,1736,366,244],
 ['udon',0,2048,460,208]
].map(([id,x,y,w,h])=>Object.freeze({id,x,y,w,h,aspect:w/h})));

const wanted=new Map();
for(const cell of posterCells){if(!wanted.has(cell.id))wanted.set(cell.id,[]);wanted.get(cell.id).push(cell);}
let queue=[],collecting=false;
// The assembled world draws the posters. A shop built alone keeps its own print.
export function collectShopPosters(){queue=[];collecting=true;}

const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
// Small panels are packaging or cup sleeves and keep the shared sign sheet.
export function queuePoster(id,corners){
 const cells=collecting&&wanted.get(id);if(!cells)return false;
 const w=span(corners[0],corners[1]),h=span(corners[0],corners[3]);
 if(w*h<.09||w<.24||h<.24)return false;
 const ratio=w/h,miss=c=>Math.abs(Math.log(c.aspect/ratio));
 const cell=cells.reduce((a,b)=>miss(b)<miss(a)?b:a);
 queue.push({cell,corners,ratio});return true;
}

function sheet(){
 const canvas=globalThis.document?.createElement?.('canvas'),context=canvas?.getContext?.('2d');
 if(!context)return null;
 canvas.width=SIZE;canvas.height=HEIGHT;
 for(const {id,x,y,w,h}of posterCells){context.save();context.translate(x,y);context.beginPath();context.rect(0,0,w,h);context.clip();paintPoster(context,id,w,h);context.restore();}
 const map=new THREE.CanvasTexture(canvas);map.name='Inari shop posters and menus';map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;return map;
}

// Trim at most 5% off a side to match the frame; the rest is a mild stretch.
function bounds({cell,ratio}){
 let {x,y,w,h}=cell;const q=cell.aspect/ratio,trim=Math.min(.05,Math.abs(1-1/Math.max(q,1/q)));
 if(q>1){x+=w*trim/2;w*=1-trim;}else{y+=h*trim/2;h*=1-trim;}
 return [(x+2)/SIZE,1-(y+h-2)/HEIGHT,(x+w-2)/SIZE,1-(y+2)/HEIGHT];
}

export function buildShopPosters(root){
 const jobs=queue;queue=[];collecting=false;
 const group=new THREE.Group();group.name='Inari shop posters';
 if(!jobs.length)return {group,count:0,setMode(){}};
 const map=sheet(),material=new THREE.MeshStandardMaterial({name:'Shop poster print',map,roughness:.62,side:THREE.DoubleSide,emissive:'#fff3e0',emissiveMap:map,emissiveIntensity:.10});
 const blocks=new Map();
 for(const job of jobs){const [x,,z]=job.corners[0],key=Math.floor(x/60)+','+Math.floor(z/60);if(!blocks.has(key))blocks.set(key,[]);blocks.get(key).push(job);}
 for(const [key,items]of blocks){
  const position=[],uv=[],index=[];
  for(const job of items){
   const [l,b,r,t]=bounds(job),n=position.length/3;
   for(const p of job.corners)position.push(...p);
   uv.push(l,b,r,b,r,t,l,t);index.push(n,n+1,n+2,n+2,n+3,n);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,material);mesh.name='Shop posters '+key;mesh.receiveShadow=true;group.add(mesh);
 }
 root.add(group);
 return {group,count:jobs.length,setMode(mode){material.emissiveIntensity=mode==='night'?.62:mode==='gold'?.30:.10;}};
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
