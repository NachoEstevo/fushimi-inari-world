import * as THREE from 'three';
import {roofHeight} from './roof-profile.mjs';

export function refinePeakLanterns(object){
  if(!['ninomine','sannomine'].includes(object.userData.zone))return;
  const stonePost=object.userData.zone==='sannomine';
  const roofs=[];
  object.traverse(mesh=>{
    const p=mesh.geometry?.parameters;
    if(mesh.geometry?.type==='BoxGeometry'&&p.width===.86&&p.height===.24&&p.depth===.86)roofs.push(mesh);
  });
  const dark=new THREE.MeshStandardMaterial({color:'#50443b',roughness:.88});
  const red=new THREE.MeshStandardMaterial({color:'#a83520',roughness:.86});
  const green=new THREE.MeshStandardMaterial({color:'#284839',roughness:.85});
  for(const roof of roofs){
    const geo=new THREE.BoxGeometry(.96,.055,.92,16,1,1),p=geo.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+roofHeight(p.getX(i)/.48,.27));
    geo.computeVertexNormals();roof.geometry=geo;roof.material=dark;roof.position.y=2.70;
    const parent=roof.parent;
    for(const m of [...parent.children]){
      if(m.geometry?.type==='ConeGeometry'){parent.remove(m);continue;}
      const d=m.geometry?.parameters;
      if(stonePost&&m.geometry?.type==='BoxGeometry'&&d.width===.22&&d.height===1.65){
        m.material=new THREE.MeshStandardMaterial({color:'#8b8981',roughness:.98});
      }
      if(m.geometry?.type==='BoxGeometry'&&d.width===.48&&d.height===.52){
        m.material=new THREE.MeshStandardMaterial({color:'#c2b99d',roughness:.9});
      }
    }
    const add=(w,h,d,x,y,z,mat)=>{
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);
      mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
    };
    for(const x of [-.245,.245])for(const z of [-.245,.245])add(.055,.56,.055,x,2.45,z,stonePost?dark:red);
    for(const side of [-1,1]){
      for(const y of [2.21,2.69]){add(.50,.045,.035,0,y,side*.255,green);add(.035,.045,.50,side*.255,y,0,green);}
      add(.025,.46,.035,0,2.45,side*.26,green);add(.035,.46,.025,side*.26,2.45,0,green);
    }
  }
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
