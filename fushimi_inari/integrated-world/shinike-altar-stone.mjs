import * as THREE from 'three';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

// 2019 frontal photograph and 2021 transcription identify 藤吉大神 (left)
// and 藤川大神 (right). The lintel reads 金光大神 from right to left; the
// upright nameboard above it reads 天地の大神.
// https://soulpeace.hatenablog.com/entry/2019/06/14/214805
// https://hayabusa8823.hatenablog.com/entry/2021/01/27/073000
export function appendShinikeAltarStone(parts){
 const map=textureStreaming.load(new URL('../assets/textures/shinike-dedication-v1.webp',import.meta.url).href);
 map.colorSpace=THREE.SRGBColorSpace;
 const rock=new THREE.MeshStandardMaterial({name:'Shin-ike twin dedication stone',color:'#e0d9cc',map,roughness:.98});
 const support=new THREE.SphereGeometry(1,16,8),p=support.attributes.position,uv=support.attributes.uv;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const contour=1+.10*Math.sin(x*4.7+z*5.1)+.055*Math.cos(z*6-y*2);
  p.setXYZ(i,x*.59*contour+.015*y,.58+y*.204+.018*x,z*.38*contour-.19);
  uv.setXY(i,.655+.175*(x*.5+.5),.55+.39*((y+z*.3)/2+.5));
 }
 support.computeVertexNormals();parts.put(support,rock,false);
 // Broad weathered foot and a sloping right flank as seen under the nuki.
 // Bevel only the margin so a single unbroken face catches the inscriptions.
 const contour=[[-.33,0],[-.40,.06],[-.424,.33],[-.403,.60],[-.350,.83],[-.24,1.02],
  [-.12,1.085],[.055,1.105],[.18,1.012],[.30,.83],[.356,.63],[.411,.37],[.430,.17],[.397,.044],[.25,.010]];
 const outline=new THREE.Shape();outline.moveTo(...contour[0]);for(const point of contour.slice(1))outline.lineTo(...point);outline.closePath();
 const marker=new THREE.ExtrudeGeometry(outline,{depth:.226,bevelSize:.021,bevelThickness:.025,bevelSegments:2});
 const q=marker.attributes.position,n=marker.attributes.normal,mu=marker.attributes.uv;
 for(let i=0;i<q.count;i++){
  const x=q.getX(i),y=q.getY(i),z=q.getZ(i),lettered=n.getZ(i)>.98;
  if(lettered)mu.setXY(i,(.5+x/.96)*.622,.06+y/1.13*.88);
  else mu.setXY(i,.655+.175*(.5+x/.96),.55+y/1.13*.39);
 }
 parts.put(marker.translate(0,.754,-.37),rock,false);
 // The printed surfaces sit just in front of the existing solid lintels.
 // The long ochre plank is packed vertically in the atlas to retain resolution.
 const crossbar=new THREE.PlaneGeometry(1.075,.101),nameboard=new THREE.PlaneGeometry(.157,.266);
 const crossUV=crossbar.attributes.uv,nameUV=nameboard.attributes.uv;
 for(let i=0;i<4;i++){
  const u=crossUV.getX(i),v=crossUV.getY(i);
  crossUV.setXY(i,(222+(1-v)*29)/256,(5+u*246)/256);
  nameUV.setXY(i,(167+nameUV.getX(i)*48)/256,(5+nameUV.getY(i)*116)/256);
 }
 parts.put(crossbar.translate(0,1.72,.168),rock,false);
 parts.put(nameboard.translate(0,1.84,.173),rock,false);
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
