import * as THREE from 'three';
import {directionArt} from './keihan-platform-gallery.mjs';
import {wallX,wallYaw} from './keihan-station-platform.mjs';

// Detail just the bays seen from the moving car and the opposite windows.
// Platform 1 photograph, August 2020. All printed graphics share the P2 atlases.
// https://ameblo.jp/kaze-no-fukumamani/entry-12964772013.html
const iron='#253039',dark='#39434c',steel='#6d777e',red='#bf391e';
export function stationSightlines({box,beam,sleeve,panel,parts,passengerPrint},spec){
 // Through the first door, the wall changes width before the seating area.
 box(1.04,.114,1.025,-303.419,3.218,-202.101,dark);
 for(const [z,x]of [[-206.31,-305.284],[-198.56,wallX(-198.56)-.183]]){
  box(.075,.507,2.85,x,1.85,z,iron,wallYaw+Math.PI/2);
  panel(directionArt(2),2.77,.458,x-.042,1.85,z,wallYaw);
 }
 // Across from the arrival car, only the visible bays of platform 1.
 for(let i=0;i<=9;i++){
  const z=-205+5.4*i,x=-318.66-(z+179)*.032;
  // Both ends finish inside the platform and the roof.
  sleeve(x,z,0,3.18,.122,red,8);
  beam([x,0,z],[x,.101,z],.138,steel);
  box(3.32,.102,.14,-319,3.125,z,steel);
  if(i%2===0){
   box(.106,.565,2.36,x+.085,2.662,z+2.7,red);
   for(const s of [-1,1])box(.04,.27,.04,x+.08,3.046,z+2.7+s*.92,steel);
   panel([0,576,816,192],2.288,.538,x+.141,2.662,z+2.7,Math.PI/2);
  }
 }
 box(.113,.216,54.15,-317.124,3.215,-178,steel);
 panel(directionArt(1),3.25,3.25/6,-319,2.7,-176.041,Math.PI);
 // Recessed west platform wall, canopy closures and a low kick course.
 box(2.204,.111,47.88,-321.906,3.221,-178.264,dark);
 box(.112,3.204,47.67,-322.156,1.602,-178.28,'#5f666a');
 box(.085,.973,47.68,-322.079,.554,-178.28,'#bcbeb3');
 box(.097,.063,47.68,-322.053,1.067,-178.28,iron);
 box(.084,.121,47.68,-322.076,.061,-178.28,dark);
 box(.094,.081,47.68,-322.062,2.354,-178.28,red);
 for(let i=0;i<9;i++){
  const z=-199.5+i*5.2;
  box(.105,3.18,.093,-322.011,1.59,z,iron);
  box(4.75,.143,.129,-319.666,3.074,z,steel);
  box(.103,.039,1.74,-319.794,2.988,z+1.389,'#e6e6ce');
  if(i===1||i===5){
   box(.085,.597,3.171,-321.92,1.749,z+2.27,iron);
   panel(directionArt(1),3.03,.505,-321.874,1.749,z+2.27,Math.PI/2);
  }else if(i!==4&&passengerPrint){
   box(.062,1.292,1.144,-321.992,1.695,z+1.966,iron);
   const g=new THREE.PlaneGeometry(1.01,1.19),uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+(i%2===0?2:0))/3);
   g.rotateY(Math.PI/2).translate(-321.953,spec.platformFloor+1.695,z+1.966);
   parts.put(g,passengerPrint,false);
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
