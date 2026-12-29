import * as THREE from 'three';
import {refineShrineRoofs} from './shrine-roofs.mjs?v=12';
import {refinePeakLanterns} from './shrine-lanterns.mjs?v=10c';
import {refineShrineOfferings} from './shrine-offerings.mjs?v=12';

// Official shrine photographs show a pink Ninomine maku versus the red summit
// curtain. Retain the authored crest and calligraphy; folds are inferred.
export function refineShrineFinishes(object,granite){
  refineShrineOfferings(object);
  if(!['summit','ninomine','sannomine','mitsurugi'].includes(object.userData.zone))return;
  refineShrineRoofs(object);
  refinePeakLanterns(object);
  object.traverse(mesh=>{
    const dimensions=mesh.geometry?.parameters;
    // Preserve the original stone torii placement; give its kasagi the curved
    // silhouette visible in the Mitsurugi panorama instead of a straight box.
    if(object.userData.zone==='mitsurugi'&&mesh.geometry?.type==='BoxGeometry'&&dimensions.width===2.65&&dimensions.height===.16&&dimensions.depth===.24){
      const geo=new THREE.BoxGeometry(2.65,.16,.24,20,1,1),p=geo.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.16*Math.pow(Math.abs(p.getX(i)/1.325),2));
      geo.computeVertexNormals();mesh.geometry=geo;mesh.material=granite;
    }
    if(object.userData.zone==='mitsurugi'&&mesh.geometry?.type==='CylinderGeometry'&&dimensions.height===2.35&&dimensions.radiusTop===.11)mesh.material=granite;

    if(mesh.geometry?.type==='BoxGeometry'&&Math.abs(dimensions.height-.17)<.001&&dimensions.width>=3.6&&dimensions.depth<.5)mesh.material=granite;
    if(mesh.geometry?.type!=='PlaneGeometry'||Math.abs(mesh.geometry.parameters.height-1.08)>.001||!mesh.material.map)return;
    const width=mesh.geometry.parameters.width;
    const folded=new THREE.PlaneGeometry(width,1.08,32,4),p=folded.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*18)*.025);
    folded.computeVertexNormals();mesh.geometry=folded;
    if(object.userData.zone==='ninomine'){
      const source=mesh.material.map.image,canvas=document.createElement('canvas');
      canvas.width=source.width;canvas.height=source.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),d=pixels.data;
      for(let i=0;i<d.length;i+=4)if(d[i]>d[i+1]*1.35&&d[i]>d[i+2]*1.2){
        d[i]=Math.min(255,d[i]*.65+80);d[i+1]=d[i+1]*.5+95;d[i+2]=d[i+2]*.5+105;
      }
      ctx.putImageData(pixels,0,0);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      mesh.material=mesh.material.clone();mesh.material.map=texture;mesh.material.roughness=.9;
    }
  });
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
