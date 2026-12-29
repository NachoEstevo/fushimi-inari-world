// Historical June 2012 street-view capture: fushimi_inari/outputs/r49/north-close.png.
// Lower western wing has timber boards and a green shop awning; dimensions are inferred.
import * as THREE from 'three';

export function northCourtTimberTexture(){
 const size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const grain=Math.sin(x*.59+Math.sin(y*.035)*.6)*3+Math.sin(x*.17+y*.014)*2;
  const noise=((x*17+y*31)%9)-4,value=Math.round(224+grain+noise*.6),i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;
 }
 const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);texture.name='North court fine weathered timber';texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.needsUpdate=true;return texture;
}

export function northCourtLowFrontEdges(points,local){
 const edges=[];
 for(let i=0;i<points.length;i++){
  const a=local(points[i]),b=local(points[(i+1)%points.length]);
  if(a[1]>=1.95||b[1]>=1.95||Math.abs(a[1]-b[1])>.12||Math.abs(a[0]-b[0])<2)continue;
  edges.push({u0:Math.min(a[0],b[0]),u1:Math.max(a[0],b[0]),v:(a[1]+b[1])/2});
 }
 return edges;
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
