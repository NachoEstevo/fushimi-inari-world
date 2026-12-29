import * as THREE from 'three';

// Evergreen offerings in front of the stones and a low dark railing around
// the mound are visible in the visitor's side view (December 2020).
// https://cdn-ak.f.st-hatena.com/images/fotolife/h/hayabusa8823/20201231/20201231141623.jpg
export function appendDenboikeOfferings(parts, top, palette) {
  const positions=[], colors=[];
  const greens=['#354b2f','#48623a','#647543','#516b41'].map(c=>new THREE.Color(c));
  const leaf=(x,y,z,angle,length,index)=>{
    const dx=Math.cos(angle),dz=Math.sin(angle),w=length*.23;
    const start=[x,y,z], tip=[x+dx*length,y+.34*length,z+dz*length];
    const cx=x+.51*dx*length, cy=y+.40*length, cz=z+.51*dz*length;
    const fold=[cx,cy,cz], left=[cx-dz*w,cy-.17*length,cz+dx*w], right=[cx+dz*w,cy-.10*length,cz-dx*w];
    const color=greens[index%greens.length];
    for(const vertex of [start,left,fold,left,tip,fold,start,fold,right,fold,tip,right]){
      positions.push(...vertex);
      colors.push(color.r,color.g,color.b);
    }
  };
  for (const side of [-1,1]){
    const x=side*.78, z=-1.69, base=top+.16;
    parts.beam([x,top-.005,z],[x,base,z],.071,palette.stone,.09,8);
    for(let stem=0;stem<3;stem++){
      const angle=side*(.54+stem*2.23), dx=Math.cos(angle)*.13, dz=Math.sin(angle)*.11;
      const rise=stem===1?.48:.38;
      parts.beam([x,base-.01,z],[x+dx,base+rise,z+dz],.008,palette.wood,.003,4);
      for(let i=0;i<6;i++){
        const t=.21+i*.14;
        leaf(x+t*dx,base+t*rise,z+t*dz,angle+(i%2?1.22:-1.43),.125+.025*Math.sin(i+stem),i+stem);
      }
    }
  }
  const foliage=new THREE.BufferGeometry();
  foliage.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  foliage.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  parts.put(foliage,new THREE.MeshStandardMaterial({name:'Evergreen offerings',vertexColors:true,side:THREE.DoubleSide,roughness:.96}));
  // Keep the opening towards the public steps clear. All posts stand on the
  // two side edges of the already solid plinth, outside the offering vases.
  for(const side of [-1,1]){
    const x=side*1.245;
    for(const z of [-2.76,-2.19,-1.64])parts.box(.027,.49,.027,x,top+.24,z,palette.wood);
    for(const y of [.16,.47])parts.box(.033,.028,1.16,x,top+y,-2.20,palette.wood);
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
