import * as THREE from 'three/webgpu';
import {float,materialColor,materialRoughness,mix,texture,uniform,uv,vec3,vec4} from 'three/tsl';

// The atlas is data, not a colour photograph. A missing optional image keeps
// the shared granite and gravel materials, including the pebble bump map.
export async function loadSenbonLight(){
  if(typeof globalThis.document?.createElementNS!=='function')return null;
  const load=async (file,name)=>{
    const path=new URL('../assets/textures/senbon/'+file+'-v1.webp',import.meta.url);
    try{
      const t=await new THREE.TextureLoader().loadAsync(path.href);
      t.name='Senbon · '+name;
      t.flipY=false;t.colorSpace=THREE.NoColorSpace;
      return t;
    }catch{return null;}
  };
  const [paving,wood,timber]=await Promise.all([
    load('paving','twin paths'),load('cedar','painted cedar'),load('timber','light on timber')
  ]);
  if(paving){paving.channel=1;paving.anisotropy=4;}
  if(wood){wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.anisotropy=4;}
  // Each tile has independent edges and never shares a mip with a neighbour.
  if(timber){timber.generateMipmaps=false;timber.minFilter=THREE.LinearFilter;}
  const lamps=uniform(0);
  const washi=new THREE.MeshStandardNodeMaterial({roughness:.91,color:0xe4c9a1});
  // Keep the bars dark with a falloff under the hood and at the corners.
  // The old in-scene lamp pool still illuminates the people and foliage.
  const q=uv().sub(.5),inside=float(1).sub(q.dot(q).mul(2.17)).saturate();
  const glow=inside.mul(inside).mul(1.91).add(.51);
  washi.colorNode=vec4(materialColor.rgb.mul(inside.mul(.43).add(.64)),1);
  washi.emissiveNode=vec3(1,.476,.149).mul(lamps.mul(1.55).add(.067)).mul(glow);
  return {paving,wood,timber,washi,lamps,day:uniform(1),gold:uniform(0),rain:uniform(0)};
}

export function illuminateSenbon(pathGroup,light){
  if(!light)return null;
  const {lamps,day,gold,paving:map,rain=uniform(0)}=light;
  const surfaces=new Map();
  function finish(original){
    const mat=new THREE.MeshStandardNodeMaterial();
    THREE.MeshStandardMaterial.prototype.copy.call(mat,original);
    // The paving field already holds the sky seen between the gates.
    mat.userData={...mat.userData,skyCoverBaked:true};
    const field=texture(map,uv(1));
    const spill=field.a.mul(255/127).sub(128/127).max(0);
    // The gravel beneath a sleeve sees little sky. The rest of the shade
    // picks up reflected vermilion, strongest with the low west light.
    const sky=field.r,shade=float(1).sub(sky);
    const red=shade.mul(day.mul(.35).add(gold.mul(.48))).mul(rain.mul(.57).oneMinus());
    // The baked sky channel already follows individual stone courses
    // and the half-staggered edges. Recover those variations in shade
    // without another lookup or a separate per-fragment tile pattern.
    const openness=sky.mul(1.28).sub(.155).saturate();
    const base=mix(vec3(.155,.12,.13),vec3(1),openness).add(vec3(.87,.17,.04).mul(red));
    const streak=vec3(1.78,1.58,1.28).mul(field.g).mul(day)
      .add(vec3(1.12,.43,.138).mul(field.b).mul(gold));
    const pool=vec3(.61,.285,.11).mul(spill).mul(lamps);
    // Rain reaches the exposed stone most readily. Coarse gravel still
    // scatters the lanterns, even after the direct sun has disappeared.
    const wet=rain.mul(openness.mul(.7).add(.3)),slab=original.userData.senbonFloor==='senbon';
    mat.roughnessNode=materialRoughness.mul(wet.mul(slab?.51:.18).oneMinus());
    mat.colorNode=vec4(materialColor.rgb.mul(base).mul(wet.mul(.21).oneMinus()),materialColor.a);
    mat.emissiveNode=materialColor.rgb.mul(streak.mul(rain.oneMinus()).add(pool));
    return mat;
  }
  if(map)pathGroup.traverse(mesh=>{
    const original=mesh.material;
    if(!original?.userData?.senbonFloor||!mesh.geometry?.attributes.uv1)return;
    if(!surfaces.has(original))surfaces.set(original,finish(original));
    mesh.material=surfaces.get(original);
  });
  return {setRain(amount){rain.value=THREE.MathUtils.clamp(amount,0,1);},setMode(mode){
    day.value=mode==='day'?1:0;
    gold.value=mode==='gold'?1:0;
    lamps.value=mode==='night'?1:mode==='gold'?.36:0;
  }};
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
