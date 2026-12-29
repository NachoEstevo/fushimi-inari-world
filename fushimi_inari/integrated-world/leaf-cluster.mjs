import * as THREE from 'three';
let material;

// Small evergreen sprays with a cutout silhouette. Shared by all LOD levels;
// alphaTest writes depth, avoiding transparent sorting of thousands of crowns.
export function leafClusterMaterial(){
  if(material)return material;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.strokeStyle='#78866a';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(20,108);ctx.lineTo(106,20);ctx.stroke();
  for(let i=0;i<9;i++){
    const t=(i+1)/10,side=i%2?1:-1;
    const x=20+t*86+side*10,y=108-t*88+side*10;
    ctx.save();ctx.translate(x,y);ctx.rotate(side>0?.15:-1.55);
    ctx.fillStyle=i%3===0?'#c1cda8':i%3===1?'#a0b589':'#d4ddbf';
    ctx.beginPath();ctx.ellipse(0,0,17,6.5,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#829c69';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(14,0);ctx.stroke();ctx.restore();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  material=new THREE.MeshStandardMaterial({map,alphaTest:.4,alphaToCoverage:true,vertexColors:true,side:THREE.DoubleSide,roughness:.78});
  return material;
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
