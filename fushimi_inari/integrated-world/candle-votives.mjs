import * as THREE from 'three';

// Shared low-poly assets per cabinet: no light sources or transparent overdraw.
export function createVotiveAssets(){
  const flameGeometry=new THREE.LatheGeometry([
    new THREE.Vector2(0,-.04),new THREE.Vector2(.010,-.034),
    new THREE.Vector2(.014,-.018),new THREE.Vector2(.010,.004),
    new THREE.Vector2(.004,.024),new THREE.Vector2(0,.040)
  ],6);
  const positions=flameGeometry.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i),color=new THREE.Color();
    color.setRGB(1,y<-.022?.83:y<.008?.58:.32,y<-.022?.34:.055);
    colors.push(color.r,color.g,color.b);
  }
  flameGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const flameMaterial=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const waxMaterial=new THREE.MeshStandardMaterial({color:0xe5d3b0,roughness:.86,emissive:0x36200c,emissiveIntensity:.18});
  const wickGeometry=new THREE.CylinderGeometry(.0018,.0023,.012,4);
  const wickMaterial=new THREE.MeshBasicMaterial({color:0x302019});
  return {flameGeometry,flameMaterial,waxMaterial,wickGeometry,wickMaterial,
    dispose(){for(const asset of [flameGeometry,flameMaterial,waxMaterial,wickGeometry,wickMaterial])asset.dispose();}};
}

export const votiveFlicker=(time,phase)=>.94+.035*Math.sin(time*.0047+phase)+.025*Math.sin(time*.011+phase*1.7);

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
