import * as THREE from 'three';
import {riceSheafCrest} from './ichinomine-refinements.mjs';

// Four gathered curtains and their nameboards share the old Gozendani
// curtain canvas. The small vertical inscriptions of donors are omitted.
const maps=new WeakMap();
const inscriptions=['納神大勢伊奉','納神大松力奉','納　　奉','神大村奥'];
const names=['荷田社','力松大神','奥村大神','伏見稲荷大社御膳谷奉拝所'];

export function valleyTextiles(materials,source){
 if(maps.has(materials))return maps.get(materials);
 const image=source?.image;
 let map=image?.width===1024&&image?.height===320&&image?.getContext?source:null;
 if(!map&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=320;
  map=new THREE.CanvasTexture(canvas);
 }
 if(!map)return null;
 const ctx=map.image.getContext('2d');
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate((i%2)*420,i<2?0:160);
  const purple=i===2,grad=ctx.createLinearGradient(0,0,0,160);
  grad.addColorStop(0,purple?'#341330':'#991a17');
  grad.addColorStop(.43,purple?'#5d295e':'#da3025');
  grad.addColorStop(1,purple?'#45194b':'#bc231c');
  ctx.fillStyle=grad;ctx.fillRect(0,0,420,160);
  for(const x of [82,338]){
   ctx.save();ctx.translate(x,85);ctx.scale(.677,.677);
   ctx.strokeStyle='#fcf2e4';riceSheafCrest(ctx,0,0);ctx.restore();
  }
  ctx.fillStyle='#fff3e4';ctx.font='bold 21px serif';
  ctx.fillText(inscriptions[i],210,38);
  ctx.fillStyle='#7e4929';ctx.fillRect(0,0,420,9);
  for(let x=8;x<420;x+=14){ctx.fillStyle='#d6b181';ctx.fillRect(x,7,6,7);}
  ctx.restore();
 }
 for(const [i,name]of names.entries()){
  const x=863+46*i,office=i===3;
  ctx.fillStyle=office?'#ceac80':'#392823';ctx.fillRect(x-23,0,46,320);
  ctx.strokeStyle='#d49e4f';ctx.lineWidth=2;
  if(!office)ctx.strokeRect(x-19,5,38,152);
  ctx.fillStyle=office?'#312623':'#f7cb86';
  ctx.font=office?'bold 21px serif':'bold 28px serif';
  [...name].forEach((ch,j)=>ctx.fillText(ch,x,office?23+22*j:81+(j-(name.length-1)/2)*34));
 }
 // Only the verified site and hall names stand in for the longer text.
 ctx.fillStyle='#cfa978';ctx.fillRect(840,161,138,159);
 ctx.fillStyle='#4b311f';ctx.font='bold 26px serif';
 for(const [i,column]of ['祈祷殿','奉拝所','御膳谷'].entries()){
  [...column].forEach((glyph,j)=>ctx.fillText(glyph,870+i*38,204+j*36));
 }
 ctx.restore();
 map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
 const mat=new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:.96});
 maps.set(materials,mat);
 return mat;
}

export function valleyCurtain(group,mat,index,{width,top,height,z,pull,plaque}){
 const xyz=[],uv=[],left=420*(index%2),row=index<2?0:160;
 const point=(u,v)=>{
  const t=1-Math.abs(u*2-1),lift=pull*t**1.38;
  const y=top-v*(height-lift);
  const fold=.022*Math.sin(93*u+v*.8)+.011*Math.cos(u*28+v*3);
  xyz.push((u-.5)*width,y,z+fold*(.4+.6*v));
  uv.push((left+4+412*u)/1024,1-(row+3+152*v)/320);
 };
 // Include the central tie in both halves of the grid.
 for(let i=0;i<24;i++)for(let j=0;j<4;j++){
  const a=i/24,b=(i+1)/24,c=j/4,d=(j+1)/4;
  point(a,c);point(a,d);point(b,d);point(a,c);point(b,d);point(b,c);
 }
 if(index===2){
  for(const [s,k]of [[-1,1],[-1,0],[1,0],[-1,1],[1,0],[1,1]]){
   xyz.push(1.183+s*.246,1.237+.451*(k-.5),1.87);
   uv.push((909+64*s)/1024,1-(313-145*k)/320);
  }
 }
 if(plaque){
  const [w,h,y,v]=plaque,x=863+(index===3?2:index)*46;
  for(const [s,k]of [[-1,1],[-1,0],[1,0],[-1,1],[1,0],[1,1]]){
   xyz.push(w*s*.5,y+h*(k-.5),v);uv.push((x+21*s)/1024,1-(160-158*k)/320);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,mat);
 mesh.name='Maku · gathered prayer curtain';mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 return xyz.length/9;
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
