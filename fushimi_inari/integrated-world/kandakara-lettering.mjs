import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

// A single mipmapped sheet. The three square fields are stacked on the
// sanctuary tablet and run horizontally on the two smaller buildings.
export function courtLettering(group,front,rest,hall){
 if(typeof document==='undefined')return 0;
 const canvas=document.createElement('canvas');
 canvas.width=512;canvas.height=512;
 const ctx=canvas.getContext?.('2d');
 if(!ctx)return 0;
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const material=new THREE.MeshStandardMaterial({map,roughness:.84});
 material.name='Kandakara · name boards';
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 104px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
 const parts=staticParts(group);
 function board(label,x,y,vertical,w,frame,u,h,v){
  const width=vertical?128:384,height=vertical?384:128;
  ctx.fillStyle=vertical?'#201c1a':'#e9c38b';ctx.fillRect(x,y,width,height);
  ctx.fillStyle=vertical?'#ffd879':'#34221a';
  for(const [i,c] of [...label].entries())ctx.fillText(c,x+64+(vertical?0:i*128),y+69+(vertical?i*128:0));
  const geo=new THREE.PlaneGeometry(w,w*height/width),uv=geo.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,(x+3+(width-6)*uv.getX(i))/512,1-(y+3+(height-6)*(1-uv.getY(i)))/512);
  geo.translate(u,h,v).rotateY(frame.yaw).translate(frame.x,frame.y,frame.z);
  parts.put(geo,material,false);
 }
 if(front)board('社務所',128,0,false,.931,front,0,2.35,.292);
 if(rest)board('休憩所',128,160,false,.75,rest,0,2.16,.01);
 board('神寶宮',0,0,true,.178,hall.tablet,0,0,.016);
 return parts.flush().triangles;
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
