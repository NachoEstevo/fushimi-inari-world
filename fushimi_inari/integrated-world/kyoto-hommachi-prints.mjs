import * as THREE from 'three';

export const signs={paper:[.987,.03,.987,.03],lamp:[.045,.028,.045,.028]};
function tile(key,x,y,w,h){
 signs[key]=[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024];
}
tile('drinks',8,8,480,470);
tile('pay',8,495,480,217);
tile('tea',8,728,480,216);
tile('park',514,8,222,222);
tile('road',514,246,492,150);
tile('number',754,8,240,222);
tile('east',514,414,492,140);
tile('bridge',514,568,492,104);


export function hommachiPrints(){
 const paper=globalThis.document?.createElement?.('canvas');
 if(!paper)return null;
 paper.width=paper.height=1024;
 const c=paper.getContext('2d');
 c.textBaseline='middle';c.textAlign='center';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function text(x,y,size,s,color='#fff'){
  c.font='700 '+size+'px sans-serif';c.fillStyle=color;c.fillText(s,x,y);
 }
 rect(0,0,1024,1024,'white');
 const labels=['#2967b8','#368049','#bc4836','#0d3836','#e8912a','#468aa0','#6d4834','#e5ba32'];
 rect(8,8,480,470,'#33404a');
 for(let j=0;j<3;j++){
  const top=17+j*154;
  rect(15,top,466,119,'#c5ddde');
  for(let i=0;i<10;i++){
   const x=23+46*i,hot=j===2&&i>3,style=(j*3+Math.floor(i*.72))%labels.length;
   const tint=labels[style],y=top+(style%3===0?14:29);
   rect(x+2,y+8,30,top+93-y,'#f8f3de');
   rect(x+7,y,20,18,tint);rect(x+2,y+19,30,top+80-y,tint);
   text(x+17,y+40,18,['水','茶','C','珈','柚','水','豆','桃'][style]);
   rect(x+4,y+15,4,top+76-y,'#ffffff63');
   rect(x-2,top+104,39,24,hot?'#d74c3e':'#205fa6');
   text(x+17,top+116,12,hot?'¥130':'¥150');
   rect(x+7,top+132,22,9,'#96dde3');
  }
 }
 rect(8,495,480,217,'#e4e7df');rect(26,520,242,78,'#ba2821');
 text(147,561,42,'つめたい');
 rect(293,510,170,184,'#243139');rect(307,523,142,43,'#12221c');text(378,545,28,'¥ 0','#a3c978');
 rect(311,583,100,10,'#ddd');rect(314,628,122,30,'#586366');
 rect(8,728,480,216,'#a71e22');text(248,806,88,'京のしずく');text(248,894,34,'KYOTO  ·  TEA & COFFEE');
 rect(514,8,222,222,'#285a89');text(625,119,184,'P');
 rect(754,8,240,222,'#fcf3d9');text(873,76,68,'本 町','#243834');text(873,161,46,'京都市','#243834');
 rect(514,246,492,150,'#285481');text(760,296,68,'本町通');text(760,359,36,'Hommachi-dōri');
 rect(514,414,492,140,'#215582');text(760,461,60,'←  東福寺駅');text(760,520,34,'Tōfukuji Station');
 rect(514,568,492,104,'#423728');text(760,625,59,'伏水街道第三橋','#e0cf9d');
 rect(8,962,220,48,'#ffeac7');
 const map=new THREE.CanvasTexture(paper);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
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
