import {Color,MeshStandardMaterial,MeshStandardNodeMaterial} from 'three/webgpu';
import {materialColor,materialEmissive,normalView,positionViewDirection,smoothstep,uniform} from 'three/tsl';

// Shared linear-light endpoints for the cloud deck, reflected sky, mist and
// hemispherical fill. A little residual light survives below the bank at dusk.
function profile(horizon,ceiling,underside,sky,ground,sun,fill,density,veil){
 return {horizon:new Color(horizon),ceiling:new Color(ceiling),underside:new Color(underside),
  sky:new Color(sky),ground:new Color(ground),sun,fill,density,veil};
}
const profiles={
 day:profile(0xa9bac1,0x728695,0x4a6172,0xc6d5df,0x797572,.095,1.52,.00385,.57),
 gold:profile(0xbf9e93,0x776f80,0x464f65,0xd4c8c6,0x776860,.13,1.17,.00355,.57),
 night:profile(0x364555,0x172339,0x0c1321,0x8d9fbc,0x454b5c,.048,.72,.0042,.36)
};
export const rainLight=mode=>profiles[mode]??profiles.day;

// Only the exposed surface of a path catches the cloudy sky. The existing
// paving colour supplies the joint mask, and the normal map breaks up the
// sheen at glancing angles. No extra sampler or reflected scene is needed.
export function createPavingFilm(){
 const reflection=uniform(new Color(0));
 const grazing=normalView.dot(positionViewDirection).abs().saturate().oneMinus();
 const stone=smoothstep(.028,.19,materialColor.g);
 const sheen=reflection.mul(grazing.mul(grazing)).mul(stone);
 return {
  setRain(amount,mode){reflection.value.copy(rainLight(mode).horizon).multiplyScalar(amount*amount*.24);},
  finish(source){
   const material=new MeshStandardNodeMaterial();
   MeshStandardMaterial.prototype.copy.call(material,source);
   material.userData.worldMineralFinish=true;
   material.emissiveNode=materialEmissive.add(sheen);
   return material;
  }
 };
}

// Rebuild from the current clear look, never from the last interpolated light.
// The lamps and the camera's manual exposure are independent of cloud cover.
export function blendRainLight({scene,sun,hemi},mode,amount){
 const p=rainLight(mode);
 const fill=amount*(.72+.28*amount);
 sun.intensity+=(p.sun-sun.intensity)*amount;
 sun.color.lerp(p.sky,amount*.78);
 hemi.intensity+=(p.fill-hemi.intensity)*fill;
 hemi.color.lerp(p.sky,amount);
 hemi.groundColor.lerp(p.ground,amount);
 scene.environmentIntensity*=1-amount*.36;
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
