import * as THREE from 'three';

// Identical coordinates feed the physical fixtures and the three reusable
// shadowless lights. The outdoor posts are part of the original GLB.
export function romonLampLocations(matrix){
  const standing=[],hanging=[];
  const toWorld=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(matrix).toArray();
  for(const side of [-1,1]){
    standing.push(toWorld(side*5.45,2.64,6.8));
    for(const face of [-1,1])hanging.push(toWorld(side*1.9,4.12,face*3.245));
  }
  return {standing,hanging};
}

// Small copper gables and painted transoms. The thinner lattice casts a
// striped shadow on the light chamber rather than requiring alpha glass.
function pillarLantern(parts,m,x,s){
  const red=m.vermilionMat,metal=m.goldMat,dark=m.blackNemakiMat;
  const y=4.12,z=3.22*s;
  const box=(w,h,d,dx,dy,dz,mat)=>parts.box(w,h,d,x+dx,y+dy,z+dz*s,mat);
  box(.405,.77,.405,0,0,0,m.lanternGlowMat);
  for(const dy of [-.42,.42]){
    box(.528,.072,.519,0,dy,0,red);box(.491,.013,.491,0,dy*.91,0,metal);
  }
  for(const dx of [-.215,.215])for(const dz of [-.215,.215]){
    box(.043,.878,.043,dx,0,dz,red);
    if(dz>0)box(.05,.057,.048,dx,-.407,dz+.012,metal);
  }
  // The inner panes are visible from the door leaves and on the return walk.
  for(const side of [-1,1]){
    for(const t of [-.12,-.04,.04,.12]){
      box(.009,.774,.009,t,0,.206*side,dark);
      box(.009,.774,.009,.206*side,0,t,dark);
    }
    for(const dy of [-.20,0,.20]){
      box(.41,.013,.01,0,dy,.205*side,dark);
      box(.01,.013,.41,.205*side,dy,0,dark);
    }
  }
  for(const sign of [-1,1]){
    const slab=(width,height,depth,dy,dz,mat)=>{
      const g=new THREE.BoxGeometry(width,height,depth);
      g.rotateZ(-sign*.475).translate(x+.155*sign,y+dy,z+s*dz);parts.put(g,mat);
    };
    slab(.37,.052,.56,.527,0,m.copperRoofMat);
    slab(.366,.046,.043,.509,.28,red);
    slab(.345,.012,.01,.506,.305,metal);
  }
  box(.08,.075,.62,0,.609,0,dark);
  box(.109,.096,.17,0,.346,-.269,red);
  box(.109,.096,.17,0,-.346,-.269,red);
  const pendant=[[0,-.554],[.024,-.524],[.026,-.508],[.014,-.488],[.032,-.48],[.032,-.45]];
  for(const dx of [-.192,.192]){
    const finial=new THREE.LatheGeometry(pendant.map(([r,h])=>new THREE.Vector2(r,h)),6);
    parts.put(finial.translate(x+dx,y,z+s*.19),metal);
  }
}

function standingDetails(parts,m,x){
  const red=m.vermilionMat,dark=m.blackNemakiMat;
  const z=6.8;
  for(const side of [-1,1]){
    for(const t of [-.155,0,.155]){
      parts.box(.022,.535,.02,x+t,2.64,z+side*.275,dark);
      parts.box(.02,.535,.022,x+side*.275,2.64,z+t,dark);
    }
    for(const y of [2.36,2.625,2.91]){
      parts.box(.55,.024,.022,x,y,z+side*.275,dark);
      parts.box(.022,.024,.55,x+side*.275,y,z,dark);
    }
    for(const other of [-1,1]){
      const a=x+.327*side,b=z+.327*other;
      parts.box(.074,.67,.074,a,2.64,b,red);
      parts.box(.081,.064,.081,a,2.389,b,m.goldMat);
      parts.beam([x,1.86,z],[a,2.16,b],.054,red,.065,6);
    }
  }
  for(const [h,r,length,material]of [[.35,.184,.09,dark],[.44,.16,.037,m.goldMat],[1.9,.18,.07,red],[1.97,.213,.043,m.goldMat],[2.013,.255,.12,red]]){
    parts.beam([x,h,z],[x,h+length,z],r,material,r,12);
  }
  for(const [y,d,mat] of [[2.115,.78,red],[2.17,.905,dark],[2.945,.8,red],[2.981,.93,m.copperRoofMat]]){
    parts.box(d,.034,d,x,y,z,mat);
  }
}

export function romonLanterns(parts,m,housings){
  for(const side of [-1,1]){
    standingDetails(parts,m,side*5.45);
    if(housings)for(const face of [-1,1])pillarLantern(parts,m,side*1.9,face);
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
