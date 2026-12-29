import * as THREE from 'three';

// Original procedural interpretation of the metal panels and side guidance
// strip visible at 00:39 in K0UC5GkHbaU. Panel/strip dimensions are inferred.
export function keihanRampMaterial(){
 const width=512,height=256,color=new Uint8Array(width*height*4),relief=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height,tactile=u>=.72&&u<.84;
  const panel=u*6%1,bar=(u-.72)/.12*4%1;
  const seam=tactile ? y%128<3 : panel<.018||v<.012;
  const slot=panel>.10&&panel<.90;
  const groove=slot&&y%32>=12&&y%32<18;
  const bolt=Math.abs(Math.abs(panel-.5)-.43)<.017&&Math.abs(Math.abs(v-.5)-.447)<.012;
  const ridge=bar>.1&&bar<.54&&y%128>6&&y%128<124;
  // Tread and plate edges polish in traffic. Retain the darker channels
  // along the parapets and the small returning edge on each pressed slot.
  const lip=tactile ? ridge&&bar<.21 : (slot&&y%32===18)||panel>.973;
  const grain=((x*13+y*7)%11)-5+(((x*1337)^(y*257))&15)-7;
  const wear=14*Math.sin(u*Math.PI)-22*(Math.abs(u-.5)*2)**6;
  const rgb=tactile?[198,150,47]:[135,130,122];
  const recess=!tactile&&(groove||bolt);
  const shade=wear+(seam?-46:recess?-52:lip?31:tactile&&ridge?14:0);
  const b=seam?93:recess?85:tactile&&ridge?163:128;
  const i=(y*width+x)*4;for(let k=0;k<3;k++){color[i+k]=Math.max(0,rgb[k]+shade+grain);relief[i+k]=b;}color[i+3]=relief[i+3]=255;
 }
 const texture=(data,srgb=false)=>{const t=new THREE.DataTexture(data,width,height);t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;};
 const material=new THREE.MeshStandardMaterial({map:texture(color,true),bumpMap:texture(relief),bumpScale:.004,roughness:.67,metalness:.26});
 material.name='Keihan grooved ramp panels and tactile guide';
 material.userData={source:'https://youtu.be/K0UC5GkHbaU?t=39',textureOrigin:'Original procedural texture; no video pixels copied',panelLength:.75,tactileAcross:[.72,.84],dimensions:'Inferred appearance; existing ramp geometry unchanged'};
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
