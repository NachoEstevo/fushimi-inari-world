import * as THREE from 'three';
import {centralRoofProfileR95,centralRoofR95} from './romon-gehaiden-roofs-r95.mjs';
import {kanaguFlower} from './precinct-details.mjs';

const roof=centralRoofR95.gehaiden,ridge=roof.halfLength*.52;
const under=(x,z)=>centralRoofProfileR95(roof,x,z,Math.abs(x)>ridge)-roof.height*.1;

// One continuous mitred beam, with its head bedded into the underside of
// the roof at each section. A single straight box cut through the curved eave.
function fanRafter(vertices,tips,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,s=.047/Math.hypot(dx,dz);
  function station(t){
    const x=x0+dx*t,z=z0+dz*t,y=under(x,z)+.016,w=roof.centerZ+z;
    return [[x-dz*s,y,w+dx*s],[x+dz*s,y,w-dx*s],
      [x+dz*s,y-.122,w-dx*s],[x-dz*s,y-.122,w+dx*s]];
  }
  let a=station(0);
  for(const t of [.28,.65,.95,1]){
    const b=station(t),target=t===1?tips:vertices;
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      target.push(...a[j],...b[j],...b[k],...a[j],...b[k],...a[k]);
    }
    if(t===1)target.push(...b[0],...b[2],...b[1],...b[0],...b[3],...b[2]);
    a=b;
  }
}

// Looking up from either end of the hall, the gable is framed by shaped
// gold plates and bosses. See the full south elevation IMG_6501_20210321.
function gable({box,put},m,side){
  const x=side*(ridge+.107),center=roof.centerZ;
  const gild=(u,y,r,d=.028)=>put(kanaguFlower(0,0,0,r)
    .rotateY(side*Math.PI/2).translate(x+side*d,y,center+u),m.goldMat);
  const y=z=>centralRoofProfileR95(roof,ridge,z)-.074;
  for(const sign of [-1,1]){
    for(let i=0;i<10;i++){
      const a=i*.26,b=a+.26,len=Math.hypot(.26,y(a)-y(b));
      const strip=new THREE.BoxGeometry(.032,i<3?.136:.077,len+.018);
      strip.rotateX(sign*Math.atan2(y(a)-y(b),.26));
      put(strip.translate(x,(y(a)+y(b))/2,center+sign*(a+b)/2),m.goldMat);
    }
    for(const u of [.56,1.29,2.25])gild(sign*u,y(u)-.086,u<1?.115:.074);
    box(.064,.135,.36,x,8.284,center+sign*2.32,m.goldMat);
  }
  const peak=new THREE.BoxGeometry(.074,.428,.428).rotateX(Math.PI/4);
  put(peak.translate(x,10.206,center),m.goldMat);
  box(.038,.191,.244,x+side*.05,10.215,center,m.vermilionMat);
  gild(0,10.21,.122,.076);
  box(.087,.115,.37,x,8.285,center,m.goldMat);
  // Metal return on the end of the existing black ridge tile.
  const profile=new THREE.Shape();
  profile.moveTo(-.475,-.34);
  profile.quadraticCurveTo(-.33,-.19,-.339,.135);
  profile.lineTo(-.374,.309);profile.lineTo(-.226,.396);
  profile.quadraticCurveTo(0,.548,.226,.396);
  profile.lineTo(.374,.309);profile.lineTo(.339,.135);
  profile.quadraticCurveTo(.33,-.19,.475,-.34);
  profile.lineTo(.211,-.327);profile.lineTo(0,-.235);
  profile.lineTo(-.211,-.327);profile.closePath();
  const end=new THREE.ExtrudeGeometry(profile,{depth:.074,bevelSize:.012,bevelThickness:.01,bevelSegments:1,curveSegments:5});
  put(end.rotateY(side*Math.PI/2).translate(x+side*.128,10.74,center),m.blackNemakiMat);
  // Front of the existing block is 3.961 m from the centre. Stars and the
  // central clasp stand clear of that surface and the new iron return.
  gild(0,10.757,.159,.215);
  for(const u of [-.222,.222])gild(u,11.013,.074,.215);
}

export function* gehaidenEaves(parts,m){
  const red=[],gold=[];
  let rafters=0;
  for(const sign of [-1,1]){
    for(let i=-20;i<=20;i++){
      const t=i/20;fanRafter(red,gold,t*5.05,sign*3.13,t*6.97,sign*5.196);
      rafters++;
    }
    yield 'gehaiden-west-east-rafters';
    for(let i=-14;i<=14;i++){
      const t=i/15;fanRafter(red,gold,sign*4.98,t*3.18,sign*7.095,t*5.18);
      rafters++;
    }
    yield 'gehaiden-south-north-rafters';
    for(const u of [-5,-3,-1,1,3,5]){
      const z=roof.centerZ+sign*3.33;
      parts.box(.297,.18,.384,u,6.516,z,m.vermilionMat);
      parts.box(.635,.145,.313,u,6.644,z+sign*.063,m.vermilionMat);
      parts.box(.109,.097,.022,u,6.541,z+sign*.201,m.goldMat);
    }
    for(const u of [-3.2,-3.2/3,3.2/3,3.2]){
      const x=sign*5.124,z=roof.centerZ+u;
      parts.box(.359,.18,.301,x,6.516,z,m.vermilionMat);
      parts.box(.373,.15,.555,x+sign*.07,6.644,z,m.vermilionMat);
      parts.box(.021,.123,.116,x+sign*.187,6.54,z,m.goldMat);
    }
    gable(parts,m,sign);
    yield 'gehaiden-gable-ornament';
  }
  parts.sheet(red,m.vermilionMat);parts.sheet(gold,m.goldMat);
  return rafters;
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
