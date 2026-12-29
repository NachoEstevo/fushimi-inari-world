import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

// iqK2tg-TxbY 06:25 and 06:45. Both approach plaques face the ascent.
function tablet(){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const panel=ctx.createLinearGradient(0,0,198,512);
  panel.addColorStop(0,'#171819');panel.addColorStop(.43,'#51352a');panel.addColorStop(1,'#281e1d');
  ctx.fillStyle=panel;ctx.fillRect(0,0,256,512);
  const gilt=ctx.createLinearGradient(0,0,144,470);
  for(const [s,c] of [[0,'#a66b2f'],[.36,'#f2c564'],[.52,'#ffeda2'],[.76,'#df9741'],[1,'#ffde88']])gilt.addColorStop(s,c);
  ctx.strokeStyle=gilt;ctx.lineWidth=4;ctx.strokeRect(11,10,234,492);
  ctx.lineWidth=2;ctx.strokeRect(19,18,218,476);
  for(const x of [29,227])for(const y of [32,480]){
    ctx.save();ctx.translate(x,y);ctx.fillStyle=gilt;
    for(let i=0;i<6;i++){
      ctx.rotate(Math.PI/3);ctx.beginPath();ctx.ellipse(0,7,3.73,6.78,0,0,2*Math.PI);ctx.fill();
    }
    ctx.restore();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 114px "Hiragino Mincho ProN", "Hiragino Serif", "Yu Mincho", serif';
  for(const [i,c] of [...'稲荷大神'].entries()){
    const y=88+i*111;
    ctx.fillStyle='#100d09';ctx.fillText(c,130,y+5);
    ctx.fillStyle=gilt;ctx.fillText(c,128,y);
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshStandardMaterial({map,roughness:.6,metalness:.11});
}

export function myobuPlaques(root,entries,m){
  const face=tablet();
  for(const {matrix,detail} of entries){
    if(detail!=='kao'&&detail!=='plaque')continue;
    const group=new THREE.Group(),out=staticParts(group);
    group.name='Myōbu · Inari Ōkami gilded plaque';
    const dark=m.blackNemakiMat,gold=m.goldMat;
    out.box(.986,1.659,.151,0,5.102,-.372,dark);
    for(const h of [4.447,5.457])out.box(.204,.145,.26,0,h,-.214,dark);
    for(const s of [-1,1]){
      out.box(.067,1.652,.081,s*.43,5.098,-.45,gold);
      out.box(.85,.056,.083,0,5.098+s*.775,-.45,gold);
      out.box(.096,1.831,.119,s*.511,5.124,-.403,dark);
      for(const h of [4.44,4.8,5.41,5.783])out.beam([s*.513,h,-.463],[s*.513,h,-.506],.034,gold,.022,7);
      const canopy=new THREE.BoxGeometry(.721,.055,.865).rotateZ(s*.107);
      out.put(canopy.translate(s*.35,5.989,-.3),dark);
      out.box(.164,.09,.519,s*.372,5.864,-.425,dark);
    }
    out.flush();
    const geo=new THREE.PlaneGeometry(.82,1.515).rotateY(Math.PI);
    const plaque=new THREE.Mesh(geo,face);plaque.position.set(0,5.098,-.462);
    plaque.receiveShadow=true;group.add(plaque);
    group.applyMatrix4(matrix);root.add(group);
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
