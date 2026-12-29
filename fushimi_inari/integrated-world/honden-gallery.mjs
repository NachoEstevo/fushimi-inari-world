import * as THREE from 'three';
import {hondenSoffit} from './honden-roof.mjs';

const lampZ=-27.91,lampY=6.11;
const lampXs=Array.from({length:10},(_,i)=>(i-4.5)*1.15);
export function hondenLampLocations(matrix){
  return lampXs.map(x=>new THREE.Vector3(x,lampY,lampZ).applyMatrix4(matrix).toArray());
}

// From the side, the five-bay gallery reads through the full width of
// the building. See real_photos_precinct_map/11_honden_full.jpg and the
// official front (honden_syoumen.jpg). Positions between bays are inferred.
function hangingLight({box,beam,put},m,x){
  const bronze=m.goldMat,black=m.blackNemakiMat,z=lampZ,y=lampY;
  box(.504,.52,.504,x,y,z,m.lanternGlowMat);
  box(.022,1.23,.022,x,7.174,z,black);
  for(const sign of [-1,1]){
    for(const e of [-1,1])box(.044,.553,.044,x+sign*.254,y,z+e*.254,bronze);
    box(.585,.062,.585,x,y+sign*.275,z,bronze);
    box(.549,.026,.549,x,y+sign*.319,z,black);
    box(.45,.037,.45,x,y+sign*.348,z,bronze);
    for(const position of [-.168,.168]){
      box(.513,.017,.018,x,y+position,z+sign*.257,bronze);
      box(.018,.017,.513,x+sign*.257,y+position,z,bronze);
    }
  }
  put(new THREE.CylinderGeometry(.103,.356,.097,4).rotateY(Math.PI/4).translate(x,y+.409,z),bronze);
  beam([x,y+.452,z],[x,y+.526,z],.044,bronze,.056,6);
  beam([x,y-.421,z],[x,y-.358,z],.035,bronze,.084,6);
}

function screen(out,m){
  const {box}=out,red=m.vermilionMat,dark=m.blackNemakiMat;
  // Narrow indigo-bound hanging panels, separated at each post. Slightly
  // unequal hems keep the cotton clear of the closed rear screens.
  for(let i=-2;i<=2;i++){
    const x=2.4*i;
    box(2.357,3.295,.121,x,5.84,-23.879,dark);
    box(2.336,1.931,.056,x,5.759,-23.966,red);
    box(2.19,.576,.082,x,6.977,-23.961,m.copperRoofMat);
    for(let j=-1;j<=1;j++){
      const h=1.118+(i*j%3)*.024;
      box(.61,h,.067,x+j*.663,7.37-h*.5,-24.079,m.plasterMat);
      box(.049,h+.03,.079,x+j*.663-.308,7.37-h*.5,-24.085,dark);
    }
  }
  for(let i=-2.5;i<=2.5;i++){
    const x=i*2.4;
    box(.278,4.19,.304,x,6.168,-23.874,red);
    box(.478,.143,.497,x,7.54,-23.902,red);
    box(.673,.208,.611,x,7.709,-23.914,red);
    box(.088,.562,.096,x,5.893,-24.087,m.lanternGlowMat);
    for(const sign of [-1,1])box(.014,.626,.119,x+sign*.055,5.894,-24.079,dark);
  }
}

function galleryEnd({box},m,s){
  const x=s*5.87,red=m.vermilionMat,gold=m.goldMat,dark=m.blackNemakiMat;
  // Short enclosed link touches the existing prayer hall at z=-22.08
  // in this frame. The five metres behind it remain open to the other side.
  box(.124,3.64,1.895,x,6.029,-22.968,red);
  for(let i=0;i<8;i++)box(.074,2.802,.028,x+.043*s,5.663,-22.194-i*.216,dark);
  for(const y of [4.41,5.337,7.064,7.43])box(.205,.159,2.009,x,y,-22.993,red);
  box(.265,3.46,.214,x,5.956,-22.104,red);
  box(.28,.086,.234,x,4.396,-22.104,gold);
  // The two principals have independent OSM origins. Return to the narrower
  // rear of the prayer hall instead of leaving a daylight slit between them.
  box(1.326,3.446,.175,5.33*s,5.911,-22.117,red);
  box(.167,3.464,1.01,4.966*s,5.865,-21.683,red);
  box(.118,1.457,.909,5.048*s,6.367,-21.677,m.plasterMat);
  box(.172,.182,1.052,5.052*s,5.584,-21.68,red);
  box(.172,.158,1.052,5.052*s,7.115,-21.68,red);
  box(.27,.329,.273,5.86*s,7.702,-22.212,red);
  box(.243,.31,5.92,x,7.711,-26.783,red);
  // A deeper board connects the high roof and the hanging screens.
  box(.183,.621,2.16,x,7.993,-23.912,red);
  for(const z of [-26.11,-28.14,-29.69]){
    box(.38,.132,.445,x,7.958,z,red);
    box(.224,.274,.188,x,8.085,z,red);
  }
}

export function* buildHondenGallery(out,m){
  const {box}=out,red=m.vermilionMat,gold=m.goldMat,black=m.blackNemakiMat;
  // An elevated private deck between the two separate registered podiums.
  box(11.715,.944,6.591,0,3.689,-25.337,black);
  box(12.006,.211,6.658,0,4.177,-25.327,red);
  for(let i=1;i<15;i++)box(11.864,.013,.017,0,4.284,-22-i*.439,black);
  for(const y of [3.39,4.152])box(12.059,.065,6.602,0,y,-25.314,red);
  for(const side of [-1,1]){
    for(let i=0;i<22;i++)box(.092,.772,.062,5.873*side,3.699,-22.19-.294*i,red);
    galleryEnd(out,m,side);
    for(const z of [-28.815,-29.346]){
      box(.13,.89,.117,side*6.804,4.987,z,red);
      box(.165,.065,.178,side*6.804,5.446,z,gold);
    }
    for(const y of [4.83,5.32])box(.116,.096,1.224,side*6.8,y,-29.452,red);
    box(.099,.083,9.923,side*6.79,5.066,-33.859,red);
  }
  for(const z of [-29.36,lampZ,-26,-23.87]){
    box(13.01,.286,.291,0,7.867,z,red);
    for(const x of [-5.87,-3.52,-1.16,1.16,3.52,5.87]){
      const h=hondenSoffit(x,z)-7.94;
      box(.164,h,.171,x,7.955+h*.5,z,red);
    }
    box(12.736,.132,.141,0,hondenSoffit(0,z)-.073,z,red);
    for(const side of [-1,1]){
      box(.052,.264,.262,side*6.486,7.872,z,gold);
      box(.532,.177,.401,side*5.935,7.639,z,red);
      box(.367,.189,.264,side*5.935,7.48,z,red);
    }
  }
  // The low rail turns the corner, exposing the lanterns above its return.
  for(const y of [4.833,5.067,5.32])box(13.641,.09,.094,0,y,-28.824,red);
  for(let i=-5;i<=5;i++){
    box(.116,.89,.118,1.138*i,4.986,-28.824,red);
    for(const y of [4.829,5.32,5.448])box(.169,.06,.173,1.138*i,y,-28.824,gold);
  }
  for(const x of [-6.804,6.804]){
    box(.172,.067,.191,x,5.089,-28.825,gold);
    box(.247,.153,.244,x,5.553,-28.825,red);
    box(.258,.044,.251,x,5.633,-28.825,gold);
  }
  yield 'honden:gallery';
  screen(out,m);
  yield 'honden:cloth';
  for(const x of lampXs)hangingLight(out,m,x);
  yield 'honden:lanterns';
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
