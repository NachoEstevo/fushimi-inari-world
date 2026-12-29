import * as THREE from 'three';

// Passenger information above the doors of the selected carriage. Keihan's
// 13000 family carries door-top passenger displays; this two-line "next stop"
// panel is an interpretive appearance (layout, colours and typography are
// estimates), never an observed screen capture or a promised service.
// https://www.keihan.co.jp/traffic/railfan/vehicle/13000.html
export const CABIN_DISPLAY=Object.freeze({width:.66,height:.17,y:2.54,inset:.085,standoff:.03,
 lines:Object.freeze({ja:'次は  伏見稲荷',en:'Next  Fushimi-inari',code:'KH34'})});

export function keihanCabinDisplayMaterial(){
 const m=new THREE.MeshStandardMaterial({color:'#20252a',roughness:.32,metalness:.1,emissive:'#ffffff',emissiveIntensity:.9,toneMapped:false});
 m.name='Keihan door-top next-stop display';
 m.userData={provenance:'Interpretive next-stop panel for KH34; not an observed display capture',lines:{...CABIN_DISPLAY.lines}};
 const doc=globalThis.document;
 if(doc?.createElement){
  const c=doc.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
  if(ctx){
   ctx.fillStyle='#0d1112';ctx.fillRect(0,0,512,128);
   // Station number badge in Keihan's line colour, then two lines of text.
   ctx.fillStyle='#1c5f4f';ctx.fillRect(14,22,78,84);ctx.fillStyle='#f4f1e4';ctx.fillRect(20,28,66,72);
   ctx.fillStyle='#1c5f4f';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold 20px sans-serif';ctx.fillText('KH',53,48);ctx.font='bold 30px sans-serif';ctx.fillText('34',53,80);
   ctx.textAlign='left';ctx.fillStyle='#ffb54a';ctx.font='bold 44px "Yu Gothic","Hiragino Sans",sans-serif';
   ctx.fillText(CABIN_DISPLAY.lines.ja,112,46);
   ctx.fillStyle='#f2f0e2';ctx.font='30px sans-serif';ctx.fillText(CABIN_DISPLAY.lines.en,114,96);
   // LED pitch: a faint dark grid keeps the panel from reading as print.
   ctx.fillStyle='rgba(0,0,0,.28)';for(let x=104;x<512;x+=3)ctx.fillRect(x,0,1,128);for(let y=0;y<128;y+=3)ctx.fillRect(104,y,408,1);
   m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=4;
   m.emissiveMap=m.map;m.color.set('#ffffff');
  }
 }
 return m;
}

// One merged plane per door and side of the selected car: one draw call total.
export function keihanCabinDisplays(parts,material,train,center){
 const {width,height,y,inset,standoff}=CABIN_DISPLAY,bezel=[];let panels=0;
 for(const side of [-1,1])for(const v of train.doorOffsets){
  const x=side*(train.carWidth/2-inset);
  // The bezel box is 30 mm deep around x; the screen stands 15 mm proud of it
  // so depth precision at kilometre scene range cannot let the bezel win.
  const panel=new THREE.PlaneGeometry(width,height).rotateY(-side*Math.PI/2).translate(x-side*standoff,y,center+v);
  parts.put(panel,material,false);panels++;
  bezel.push([x,center+v]);
 }
 return {panels,bezel};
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
