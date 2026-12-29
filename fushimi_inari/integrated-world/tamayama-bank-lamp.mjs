import * as THREE from 'three';

// The lantern by the western ramp (iqK2tg-TxbY 05:51 / 05:56) has a
// square stepped plinth, splayed neck and pierced chamber. Proportions
// inferred. The chamber is unlit in the references.
export function tamayamaBankLamp(x,z,floor,ramp,stone,add,pending){
  const h=Math.max(floor+.074,ramp);
  const pos=[],color=[],uv=[];
  const face=(a,b,c,d,gain)=>{
    for(const p of [a,b,c,a,c,d]){
      const [u,v,w]=p;
      const k=gain*(p===a||p===b?.925:1);
      pos.push(u+x,h+v,w+z);
      color.push(k,k*.977,k*.91);
      uv.push(1.04*(u-w),1.16*(v+.48*(u+w)));
    }
  };
  // Clipped corners, tiny reveals within the stone and real gutter
  // upturns. Keep a single stone batch for all courses.
  function section(rows,dx=0,dz=0){
    let ring;
    for(const [half,y,gain=1,chamfer=.018,lift=0] of rows){
      const k=Math.max(0,half-chamfer);
      const next=[];
      for(let i=0;i<4;i++){
        const u=[1,0,-1,0][i],v=[0,1,0,-1][i];
        for(const t of [-k,0,k])next.push([dx+u*half-v*t,y+(t?lift:0),dz+v*half+u*t]);
      }
      if(ring)for(let j=0;j<12;j++)face(ring[j],next[j],next[(j+1)%12],ring[(j+1)%12],gain);
      ring=next;
    }
  }
  const start=floor-h-.16;
  section([[.606,start],[.606,.116,.49],[.584,.143,.68],[.559,.144,.75],[.559,.348,.64],
    [.613,.365,.41],[.613,.453,.77],[.596,.475,.92],[.498,.475,.88],
    [.475,.5,.63],[.475,.685,.75],[.457,.702,.89],[.373,.702,.68],
    [.373,.827,.96],[.355,.845,1.06],[.303,.845,.56],[.189,1.138,1.1],
    [.178,1.157],[.184,1.193,.78],[.204,1.217,.73],[.315,1.242,.57],
    [.315,1.31,.82],[.41,1.356,.79],[.41,1.448,1.18],[.397,1.467,1.16],
    [.324,1.467,.98],[.324,1.532,.84],[.304,1.55],[0,1.55,.58]]);
  for(const u of [-.229,.229])for(const v of [-.229,.229])
    section([[.066,1.548],[.066,1.932,1.18,.012]],u,v);
  section([[0,1.92],[.315,1.92,.46],[.32,1.972,.96],
    [.474,2,.55,.038,.055],[.471,2.071,1.09,.038,.055],[.439,2.088,1,.032,.057],
    [.319,2.115,.95,.04,.029],[.197,2.181,1.19,.048,.016],[.129,2.243,1.14],
    [.087,2.244,.86],[.101,2.285,.88],[.093,2.314,1.1],[0,2.315,.81]]);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  add(g,stone);
  const line=[[0,2.29],[.082,2.304],[.117,2.358],[.108,2.428],[.047,2.49],[0,2.568]];
  const crown=new THREE.LatheGeometry(line.map(p=>new THREE.Vector2(...p)),9);
  crown.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(crown.attributes.position.count*3).fill(.84),3));
  add(crown.translate(x,h,z),stone);
  const inside=new THREE.MeshStandardMaterial({color:0x3c403c,roughness:.99});
  add(new THREE.CylinderGeometry(.112,.135,.297,8).translate(x,h+1.707,z),inside);
  for(const [half,a,b] of [[.613,start,.474],[.475,.474,.702],[.373,.702,.845],
    [.259,.845,1.225],[.41,1.225,1.55],[.298,1.55,1.94],[.474,1.94,2.57]]){
    pending.push({type:'box',args:[x,z,half,half,0,h+a,h+b,'tamayama_bank_lantern']});
  }
  return {point:[x,h,z],height:2.568,source:'June 2012 south180 / west270; iqK2tg-TxbY 05:51. Inferred dimensions.'};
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
