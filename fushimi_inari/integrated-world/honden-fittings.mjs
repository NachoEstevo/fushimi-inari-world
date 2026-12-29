import * as THREE from 'three';
import {kanaguFlower} from './precinct-details.mjs';
import {hondenSoffit,roof} from './honden-roof.mjs';

// Inome-shaped cutouts in the gegyo, gilded plates on the sloping boards
// and a ring of bosses at each ridge end. Side photograph inari.jp/spot_03.
// Both sides follow the same construction; individual motifs are redrawn.
function pendant(){
  const shape=new THREE.Shape();
  shape.moveTo(0,.235);
  for(const s of [1,-1]){
    if(s===1){
      shape.lineTo(.513,.235);shape.lineTo(.32,-.023);
      shape.bezierCurveTo(.67,-.277,.313,-.64,.156,-.53);
      shape.quadraticCurveTo(.139,-.68,0,-.767);
    }else{
      shape.quadraticCurveTo(-.139,-.68,-.156,-.53);
      shape.bezierCurveTo(-.313,-.64,-.67,-.277,-.32,-.023);
      shape.lineTo(-.513,.235);shape.lineTo(0,.235);
    }
    const hole=new THREE.Path();hole.moveTo(.232*s,-.394);
    hole.bezierCurveTo(.06*s,-.22,.17*s,-.116,.25*s,-.201);
    hole.bezierCurveTo(.344*s,-.144,.448*s,-.30,.232*s,-.394);
    shape.holes.push(hole);
  }
  return shape;
}

function shaped(out,shape,x,y,z,side,r,mat){
  const g=new THREE.ShapeGeometry(shape,4);
  out.put(g.scale(r,r,1).rotateY(side*Math.PI/2).translate(x,y,z),mat);
}

function boss(out,s,x,y,z,r,mat){
  out.put(kanaguFlower(0,0,0,r).rotateY(s*Math.PI/2).translate(x,y,z),mat);
}

// Centre knuckles and corners share a scalloped plate outline.
function hinge(){
  const f=new THREE.Shape();f.moveTo(0,-.188);
  f.lineTo(.101,-.104);f.lineTo(.21,-.104);
  f.quadraticCurveTo(.23,-.03,.355,0);f.quadraticCurveTo(.23,.03,.21,.104);
  f.lineTo(.101,.104);f.lineTo(0,.188);f.lineTo(-.101,.104);f.lineTo(-.21,.104);
  f.quadraticCurveTo(-.23,.03,-.355,0);f.quadraticCurveTo(-.23,-.03,-.21,-.104);
  f.lineTo(-.101,-.104);f.closePath();return f;
}

function doors(out,m,s){
  const x=s*6.22,z=-31.133,plate=hinge();
  const red=m.vermilionMat,gold=m.goldMat,black=m.blackNemakiMat;
  // Keep the boards proud of the GLB rails running through this bay.
  out.box(.085,3.52,2.47,x+s*.044,6.23,z,black);
  for(const e of [1,-1]){
    out.box(.115,3.43,1.177,x+s*.122,6.23,z+e*.603,red);
    for(const offset of [.075,1.132])out.box(.084,3.42,.107,x+s*.163,6.23,z+e*offset,red);
    for(const y of [4.62,6.21,7.84]){
      out.box(.081,.102,1.186,x+s*.169,y,z+e*.607,red);
      shaped(out,plate,x+s*.211,y,z+e*.98,s,.811,gold);
    }
    for(const y of [4.69,7.773])out.box(.031,.261,.062,x+s*.219,y,z+e*.07,gold);
    out.box(.081,.173,.063,x+s*.213,6.14,z+e*.09,black);
  }
  for(const y of [4.668,6.224,7.752])shaped(out,plate,x+s*.25,y,z,s,1.37,gold);
  boss(out,s,x+s*.255,6.226,z,.181,gold);
}

function shutters({box},m,s){
  const x=6.218*s;
  for(const z of [-36.867,-34]){
    box(.183,1.074,2.3,x,6.1,z,m.blackNemakiMat);
    box(.076,.818,2.038,x+s*.084,6.1,z,m.copperRoofMat);
    for(let i=-4;i<=4;i++)box(.035,.834,.031,x+s*.135,6.1,z+i*.219,m.blackNemakiMat);
    for(const e of [-1,1]){
      box(.106,.075,2.25,x+s*.13,6.1+.456*e,z,m.goldMat);
      box(.099,1.063,.073,x+s*.13,6.1,z+1.086*e,m.goldMat);
      box(.056,.03,2.12,x+s*.143,6.1+.149*e,z,m.blackNemakiMat);
    }
  }
}

function verge(out,m,s,detail){
  const {goldMat:gold,vermilionMat:red,blackNemakiMat:black}=m;
  const x=(roof.half+.049)*s;
  for(const [z,r]of [[-38.13,.53],[roof.ridge,1.03],[-33.4,.62],[-29.68,.56],[-25.16,.545]]){
    const y=hondenSoffit(x,z);
    const plate=hinge();
    // The larger fittings follow the local bargeboard pitch.
    const slope=Math.atan((hondenSoffit(x,z+.085)-hondenSoffit(x,z-.085))/.17);
    if(z!==roof.ridge)out.put(new THREE.ShapeGeometry(plate,4).scale(2.96,.77,1)
      .rotateZ(-s*slope).rotateY(s*Math.PI/2).translate(x,y-.16,z),gold);
    shaped(out,detail,x-.013*s,y-.372,z,s,r,gold);
    shaped(out,detail,x+.003*s,y-.361,z,s,r*.87,red);
    if(z!==roof.ridge)boss(out,s,x+.013*s,y-.19,z,.131,gold);
    out.beam([x-.014*s,y-.358,z],[x+.032*s,y-.358,z],.086*r,black,.097*r,8);
    out.beam([x+.032*s,y-.358,z],[x+.041*s,y-.358,z],.056*r,gold,.056*r,8);
  }
  for(const e of [-1,1]){
    const a=roof.ridge,b=a+.985*e;
    const panel=[];
    for(let i=0;i<7;i++){
      const z=a+(b-a)*i/7,w=a+(b-a)*(i+1)/7;
      const p=v=>[x+.018*s,hondenSoffit(x,v)-.015,v],q=v=>[x+.018*s,hondenSoffit(x,v)-.305,v];
      const [l,r]=e*s>0?[z,w]:[w,z];
      panel.push(...q(l),...p(l),...p(r),...q(l),...p(r),...q(r));
    }
    out.sheet(panel,gold);
  }
  boss(out,s,x+.033*s,13.54,roof.ridge,.131,black);
  out.beam([x-.49*s,14.31,roof.ridge],[x+.063*s,14.31,roof.ridge],.557,black,.55,16);
  for(let i=0;i<5;i++){
    const angle=(i-2)*.716;
    boss(out,s,x+.077*s,14.31+.456*Math.cos(angle),roof.ridge+.456*Math.sin(angle),.104,gold);
  }
  boss(out,s,x+.082*s,14.31,roof.ridge,.279,gold);
}

export function* buildHondenFittings(out,m){
  const detail=pendant();
  for(const side of [-1,1]){
    doors(out,m,side);shutters(out,m,side);
    yield 'honden:doors';
    verge(out,m,side,detail);
    yield 'honden:gegyo';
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
