import {attribute,positionLocal,materialColor,materialNormal,normalView,vec2,vec3,float,mix,smoothstep,sin,dot,fract,floor,max,texture,varying} from 'three/tsl';

// Keep terrain coordinates interpolated from the original, unsplit geometry.
export const terrainXZ=varying(positionLocal.xz,'terrainGroundXZ');
export const groundHash=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453));
const noise=p=>{
 const i=floor(p),f=fract(p),s=f.mul(f).mul(float(3).sub(f.mul(2)));
 return mix(mix(groundHash(i),groundHash(i.add(vec2(1,0))),s.x),mix(groundHash(i.add(vec2(0,1))),groundHash(i.add(vec2(1,1))),s.x),s.y);
};

// Synchronous TSL counterpart of courtyard-ground.mjs. The caller supplies a
// MeshStandardNodeMaterial with the original maps and physical properties.
export function blendCourtyardGround(material,gravel,romon,weights){
 // Streaming indexes direct material texture references. Keep this same
 // Texture visible to that index while the graph samples its updated image.
 material.terrainGravelMap=gravel.map;
 const offset=terrainXZ.sub(vec2(romon.target[0],romon.target[2]));
 const c=Math.cos(romon.yaw),s=Math.sin(romon.yaw);
 const local=vec2(offset.x.mul(c).sub(offset.y.mul(s)),offset.x.mul(s).add(offset.y.mul(c)));
 const court=float(1).sub(smoothstep(29.7,30.3,local.x.abs()))
  .mul(smoothstep(-55.3,-54.7,local.y)).mul(float(1).sub(smoothstep(21.7,22.3,local.y)));
 const grass=weights?.y??varying(attribute('precinctGrass','float'),'precinctGrassWeight');
 const cover=weights?.x??varying(attribute('groundCover','float'),'groundCoverWeight');
 const base=material.colorNode??materialColor;
 const fleck=dot(base.rgb,vec3(.299,.587,.114));
 const patch=float(.5).add(sin(terrainXZ.x.mul(.17).add(sin(terrainXZ.y.mul(.11)))).mul(sin(terrainXZ.y.mul(.19))).mul(.5));
 const grassPatch=noise(terrainXZ.mul(.37)).mul(.65).add(noise(terrainXZ.mul(1.13)).mul(.35));
 // Broken banks of moss over the original cedar litter. Reuse the precinct
 // noise and soil sample; keep the fine needle/stone contrast on the slopes.
 const moss=patch.mul(.48).add(grassPatch.mul(.95)).sub(.20).saturate();
 const greens=mix(vec3(.03,.039,.021),vec3(.099,.15,.039),moss).mul(fleck.mul(10).add(.28));
 const precinct=mix(vec3(.075,.145,.033),vec3(.17,.255,.073),grassPatch).mul(noise(terrainXZ.mul(24)).mul(.23).add(.87));
 material.colorNode=mix(mix(mix(base.rgb,greens,cover.mul(.66)),precinct,grass),texture(gravel.map,terrainXZ.div(1.5)).rgb,court);
 material.normalNode=mix(material.normalNode??materialNormal,normalView,max(court,grass.mul(.9))).normalize();
 material.needsUpdate=true;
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
