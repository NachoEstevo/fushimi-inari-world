import * as THREE from 'three/webgpu';
import {attribute,texture,uv,uniform} from 'three/tsl';
import {primitives} from './kyoto-nishiki-paint.mjs';
import {paintGoods} from './kyoto-nishiki-goods.mjs';
import {avenueCases} from './kyoto-shijo-street-paint.mjs';
import {labelTiles,paintLabels} from './kyoto-sanjo-signs.mjs';
import {cityPrints} from './kyoto-sanjo-art.mjs';

const tiles={
 seiganBoard:[962,326,59,62],manga:[950,397,71,67],night:[983,144,39,102],
 museum:[176,468,204,40],tera:[384,468,169,40],shin:[557,468,141,40],
 sanjo:[702,468,168,40],park:[874,468,146,40],
 brick:[0,512,192,120],slate:[196,512,101,120],floor:[301,512,164,120],
 timber:[469,512,121,120],coffer:[594,512,108,120],glass:[706,512,99,120],
 vault:[809,512,120,120],sash:[933,512,89,120],
 grille:[0,636,159,65],lattice:[0,705,159,56],street:[163,636,166,125],
 amber:[333,636,103,125],display:[440,636,153,125],
 post:[597,636,178,37],sacra:[597,677,112,39],modern:[597,720,112,41],
 hall:[713,677,62,84],seigan:[779,636,51,125],
 film:[834,636,73,125],film2:[911,636,73,125]
};
labelTiles(tiles);
const common=['sake','tea','ceramic','fans'];
const goods=[...common,'mart','cloth','paper','meal','candy','crane','style','shoes'];
goods.forEach((id,i)=>{tiles['shelf_'+id]=[i%6*170,765+Math.floor(i/6)*130,167,127];});
export const marketUV={paper:[.978,.315,.978,.315],room:[.978,.284,.978,.284],lamp:[.978,.36,.978,.36]};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 marketUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
}
export const aspect=id=>(tiles[id][2]-4)/(tiles[id][3]-4);

function sheet(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return null;
 const art=primitives(c,tiles);
 art.rect(0,0,1024,1024,'#fff');
 paintLabels(art);paintGoods(art,common);avenueCases(art);cityPrints(art);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

// The Sanjō seam belongs to two streamed districts. Hold only one 1K
// sheet and one material until the last of their four sites unloads.
let atlas;
export function sanjoPaint(){
 if(!atlas){
  const map=sheet(),sign=uniform(.31),shelf=uniform(.28),sky=uniform(.22);
  const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
  if(map){
   const u=uv().x,v=uv().y;
   const white=u.greaterThan(.964).and(v.lessThan(.378)).and(v.greaterThan(.255));
   const base=white.select(v.greaterThan(.342).select(sign,v.lessThan(.3).select(shelf,.041)),.064);
   const roof=u.greaterThan(.688).and(v.lessThan(.5)).and(v.greaterThan(.381));
   const prints=u.greaterThan(.321).and(u.lessThan(.963)).and(v.lessThan(.38)).and(v.greaterThan(.255));
   const k=v.greaterThan(.5).select(sign,v.lessThan(.255).or(prints).select(shelf,roof.select(sky,base)));
   material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(k);
  }
  atlas={map,material,count:0,setLight(v,rain=0){
   sign.value=.36+.518*v;shelf.value=.273+.324*v;sky.value=.343-.11*v-.114*rain;
  }};
 }
 atlas.count++;
 return {material:atlas.material,setLight:atlas.setLight,dispose(){
  if(--atlas.count===0){atlas.material.dispose();atlas.map?.dispose();atlas=null;}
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
