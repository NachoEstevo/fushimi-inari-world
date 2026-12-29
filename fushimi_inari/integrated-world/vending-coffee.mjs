import * as THREE from 'three';

// The walk past the coin lot shows the lettering, dark blue lacquer and
// projecting blue brow. Draw our own coffee seal in the unused atlas strip.
export function drawCoffeeArt(c){
 const cream='#faf5df',ink='#102c6a',gold='#efc877';
 c.save();c.translate(0,768);c.clearRect(0,0,512,256);
 c.textAlign='center';c.textBaseline='middle';
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 c.fillStyle=cream;c.font='bold 17px sans-serif';c.fillText('SUNTORY',99,18);
 disk(99,103,57,cream);disk(99,103,53,ink);disk(99,103,49,cream);
 c.font='bold 21px sans-serif';c.fillStyle=cream;
 const label='COFFEE';
 for(const [i,glyph] of [...label].entries()){
  c.save();c.translate(99,103);c.rotate((i-2.5)*.268);
  c.fillText(glyph,0,-69);c.restore();
 }
 for(const s of [-1,1]){
  disk(99+s*62,72,3,gold);disk(99+s*65,82,2,cream);
 }
 c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.arc(119,109,10,-Math.PI/2,Math.PI/2);c.stroke();
 c.fillStyle=ink;c.beginPath();c.arc(96,96,25,0,Math.PI);c.fill();
 c.fillRect(68,125,61,4);
 c.lineWidth=3;c.lineCap='round';
 for(const x of [86,96,106]){
  c.beginPath();c.moveTo(x,88);c.bezierCurveTo(x+10,78,x-10,77,x+1,67);c.stroke();
 }
 c.fillStyle=cream;c.font='bold 56px serif';
 for(const [i,glyph] of [...'BOSS'].entries())c.fillText(glyph,[38,82,124,161][i],191);
 c.font='bold 14px sans-serif';c.fillText('SUNTORY COFFEE',99,225);
 c.fillStyle=gold;c.fillRect(36,238,126,3);

 // Blue roll sign above the top shelf. Keep ink clear of the shelf below.
 c.fillStyle='#0e488f';c.fillRect(200,0,312,56);
 c.fillStyle='#229bc2';c.fillRect(200,7,312,35);
 c.fillStyle='#77c94d';c.beginPath();c.moveTo(201,9);c.lineTo(359,9);c.lineTo(319,42);c.lineTo(201,42);c.fill();
 c.fillStyle='#0d4874';c.font='bold 17px sans-serif';c.fillText('つめた〜い',267,26);
 c.fillStyle='#f3ffff';c.fillText('COLD  &  HOT',429,26);
 c.fillStyle='#1d4777';c.fillRect(201,43,311,7);
 const cool=c.createLinearGradient(0,60,0,155);
 cool.addColorStop(0,'#e9fcff');cool.addColorStop(.55,'#37b9e4');cool.addColorStop(1,'#166bb1');
 c.fillStyle=cool;c.fillRect(200,60,312,96);
 disk(434,116,39,'#ec7041');disk(434,116,33,'#ffd07b');
 for(const [x,y,r] of [[223,95,12],[266,141,6],[323,111,14],[365,91,7],[478,137,11]]){
  disk(x,y,r,'#e1faffac');disk(x-3,y-2,2,'#ffffff');
 }
 c.fillStyle='#f0f3ea';c.fillRect(200,162,136,88);
 c.fillStyle='#505251';
 for(let i=0;i<21;i++)c.fillRect(212+5*i,174,1+i%3,32);
 c.font='bold 17px sans-serif';c.fillText('製造番号',268,227);
 disk(385,205,43,cream);disk(385,205,38,'#15599f');
 c.fillStyle=cream;c.font='bold 32px sans-serif';c.fillText('冷',385,206);
 c.restore();
}

export function coffeeLivery(b,atlasRegion){
 for(const s of [-1,1]){
  const angle=s*Math.PI/2;
  const mark=atlasRegion(new THREE.PlaneGeometry(.57,.602),2,770,194,251);
  b.put(mark.rotateY(angle).translate(s*.522,1.366,0),'print');
  const serial=atlasRegion(new THREE.PlaneGeometry(.104,.055),201,931,133,86);
  b.put(serial.rotateY(angle).translate(s*.522,.168,.15),'print');
  const seal=atlasRegion(new THREE.CircleGeometry(.056,18),342,930,86,86);
  b.put(seal.rotateY(angle).translate(-.075+s*.377,1.745,.45),'print');
 }
 b.box(.746,.089,.10,-.075,1.745,.413,'color','#163a8d');
 const roll=new THREE.CylinderGeometry(.052,.052,.75,10,1,true,-1.23,2.46);
 const uv=roll.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),1-uv.getX(i));
 b.put(atlasRegion(roll,202,768,304,55).rotateZ(-Math.PI/2).translate(-.075,1.745,.45),'print');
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
