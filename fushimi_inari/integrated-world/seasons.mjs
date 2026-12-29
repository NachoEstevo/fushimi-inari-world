import * as THREE from 'three';
import {validSeason} from './season-palette.mjs?v=24';

export function installSeasons(assembly,canopy,enqueue=fn=>fn()){
  const maple=assembly.legacy.foliage[2].material,meshes=[];
  assembly.root.traverse(o=>{if(o.isInstancedMesh&&(o.material===maple||o.userData.seasonalMaple))meshes.push(o);});
  // Retain the old leaf alpha/normal maps and remove their baked red pigment.
  maple.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float leafValue=dot(diffuseColor.rgb,vec3(.299,.587,.114));
      diffuseColor.rgb=vec3(leafValue*1.7);`);
  };
  maple.customProgramCacheKey=()=> 'seasonal-maple-r24';maple.needsUpdate=true;
  const select=document.createElement('select');select.id='season';select.setAttribute('aria-label','Season');
  for(const [value,text] of [['spring','Spring · fresh greens'],['autumn','Autumn · gold and amber']])select.add(new Option(text,value));
  const label=document.createElement('label');label.htmlFor='season';label.textContent='Season';
  const pane=document.getElementById('scene-settings');pane.prepend(label,select);
  let saved='spring';try{saved=validSeason(localStorage.getItem('inari-season'));}catch{}
  const tint=new THREE.Color();
  const apply=()=>{
    const season=validSeason(select.value);canopy.setSeason(season);
    meshes.forEach((mesh,j)=>{
      for(let i=0;i<mesh.count;i++){
        const n=(Math.sin(i*12.9898+j*31.1)*43758.5453)%1,t=Math.abs(n);
        tint.setHSL(season==='spring'?.23+t*.07:.025+t*.105,season==='spring'?.48:.78,.43+t*.15);
        mesh.setColorAt(i,tint);
      }
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    });
    document.body.dataset.season=season;
    try{localStorage.setItem('inari-season',season);}catch{}
  };
  select.value=saved;select.onchange=()=>enqueue(apply);apply();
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
