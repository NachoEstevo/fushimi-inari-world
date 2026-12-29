import * as THREE from 'three';

const steel='#827873',wire='#b3a398',black='#32221b',wood='#996645';

export function dangoCounter(d,w){
 // Thin cross-wires sit below the bars. Both grates meet the existing
 // bamboo skewers exactly at 1.111 m, above the dark chamfered pan.
 for(const x of [w*.18,-w*.17]){
  const z=-.42;
  d.quad([x-.33,1.091,z+.17],[x+.33,1.091,z+.17],[x+.33,1.091,z-.17],[x-.33,1.091,z-.17],
   '#753e29','seared',1.08,.49);
  for(let i=0;i<8;i++)d.block(x,1.095,z-.146+i*.042,.693,.005,.006,steel,'paper','rail');
  for(let i=-8;i<=8;i++)d.block(x+i*.04,1.104,z,.011,.014,.377,i%4?steel:wire);
  for(const s of [-1,1]){
   d.block(x+s*.346,1.097,z,.031,.026,.413,steel,'board');
   d.block(x,1.081,z+s*.203,.728,.026,.016,wire,'paper','rail');
   d.panel(x+s*.264,1.054,z+.212,.116,.018,'slats',steel);
  }
 }
 // Leave a gap behind the attendant. Sauce jars are on the two returns.
 for(const s of [-1,1]){
  const x=.894*s;
  d.block(x,1.176,-1.187,.841,.043,.291,wood,'board');
  d.block(x,1.119,-1.183,.687,.077,.248,black,'board','rail');
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*.187,h=.178+.041*(i%2);
   const tone=['#b6672a','#63392a','#a82f18','#cf923c'][i];
   d.block(u,1.197+h*.5,-1.169,.135,h,.14,tone,'flour');
   d.block(u,1.208+h,-1.169,.142,.028,.145,black,'paper','rail');
   d.panel(u,1.199+h*.47,-1.096,.111,.089,'gift','#fff1bd');
  }
 }
}

// Sauce labels share the unused right-hand margin below the blackboard on
// the existing commerce sheet. Each label follows the front of its bottle.
export function paintSauces(c){
 c.save();
 for(const [i,text] of ['七味','たれ','醤油'].entries()){
  const y=589+i*96,color=['#b7371c','#60312a','#243544'][i];
  c.fillStyle=color;c.fillRect(977,y,46,93);
  c.fillStyle='#fff1cd';c.fillRect(979,y+10,42,73);
  c.fillStyle=color;c.font='bold 25px serif';
  for(const [j,ch] of [...text].entries())c.fillText(ch,1000,y+34+j*27,30);
 }
 c.restore();
}

export function sauceBottles(b,w,y){
 for(let i=0;i<3;i++){
  const x=w-.27-i*.09,tone=['#b13119','#a0612e','#602e22'][i];
  b.cylinder(.028,.031,.122,x,y+.061,.36,'color',tone,8);
  b.cylinder(.017,.028,.015,x,y+.1295,.36,'color',tone,8);
  b.cylinder(.018,.018,.031,x,y+.1525,.36,'dark',undefined,8);
  const label=new THREE.CylinderGeometry(.0295,.0318,.085,4,1,true,Math.PI*.667,Math.PI*.666);
  const uv=label.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(980+uv.getX(j)*40)/1024,1-(592+96*i+(1-uv.getY(j))*87)/1024);
  b.put(label.translate(x,y+.065,.36),'print');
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
