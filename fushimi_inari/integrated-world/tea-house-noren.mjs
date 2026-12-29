import * as THREE from 'three';
import {shopTypeface} from './trail-shop-signs.mjs';

// Original interpretation of the split curtains under the annex canopy.
// Only the name recorded on way/626313775 and the type of establishment
// are typeset. The 2013 photograph informs placement and pale central panel.
function fabric(aspect){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=768;canvas.height=256;
 const c=canvas.getContext('2d');
 c.fillStyle='#572835';c.fillRect(0,0,768,256);
 c.font='bold 38px '+shopTypeface;
 c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<3;i++){
   const x=i*256;
   if(i===2){
     c.fillStyle='#fbebcd';c.fillRect(x+66,10,124,235);
     c.fillStyle='#432927';c.fillRect(x+72,16,112,223);
     c.fillStyle='#f3e2c4';c.fillRect(x+74,18,108,219);
   }
   if(i>0){
     c.fillStyle=i===2?'#321a18':'#fadcb6';
     c.save();c.translate(x+128,0);c.scale(.96/.98/aspect,1);
     [...'にしむら亭'].forEach((g,j)=>c.fillText(g,0,47+j*40));
     c.restore();
   }
   for(let k=0;k<256;k++){
     const t=Math.cos(k*.092+i)+.35*Math.cos(k*.29)-.5;
     c.fillStyle=t>0?'rgba(255,215,180,'+t*.14+')':'rgba(11,6,14,'+(-t*.093)+')';
     c.fillRect(x+k,0,1,256);
   }
   c.fillStyle='#d5baa741';
   for(const y of [9,13,247])c.fillRect(x,y,256,1);
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;map.name='Nishimura-tei · split dyed cotton';return map;
}

export function addTeaNoren(parts,annex,start,end){
 const count=8,map=fabric(((end-start)/count-.022)/.53);
 const cloth=new THREE.MeshStandardMaterial({map,color:map?'#ffffff':'#522d36',roughness:1,side:THREE.DoubleSide});
 for(let i=0;i<count;i++){
   const a=start+(end-start)*i/count+.011,b=start+(end-start)*(i+1)/count-.011;
   const g=new THREE.PlaneGeometry(1,1,12,2),{position,uv}=g.attributes;
   const variant=i===3?2:i===0||i===6?1:0;
   for(let j=0;j<position.count;j++){
     const u=uv.getX(j),v=uv.getY(j),wave=Math.sin(u*7*Math.PI+i*1.7);
     // Viewer faces +Z. Screen-right points toward decreasing world X.
     const point=annex.world(b-(b-a)*u,.312+(1-v)*(.048+.031*wave),
       2.16+.53*v+(1-v)*(.012*wave+Math.sin(i*3.5)*.012));
     position.setXYZ(j,...point);uv.setXY(j,(variant+.02+u*.96)/3,.01+.98*v);
   }
   g.computeVertexNormals();parts.put(g,cloth,false);
 }
 return count;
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
