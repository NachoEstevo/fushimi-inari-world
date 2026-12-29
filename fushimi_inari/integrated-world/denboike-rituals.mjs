import {precinctPanels} from './precinct-timber-panels.mjs';
import {turnedBands} from './peak-worship.mjs';
import {finishOffering,fruitStand,saltDish,waterJar} from './shrine-offering-set.mjs';

// Top of the stone shelf relative to the plinth, beneath the cap at .575 m.
export const tsukihiShelf=.305;

// Interpretive offerings, attached to the existing granite stair and the two
// stone niches. Keep each addition in its owner's draw, even after activation.
function votives(face,light){
  for(const x of [-.98,.98]){
    if(!light){
      turnedBands(face,x,0,[[0,.07,0x322e25],[.019,.08,0x806339],[.03,.069,0x554732],
        [.03,.031,0xffeacd],[.118,.026,0xe8c498],[.115,.004,0x2d211c],[.128,.004,0x241a14],[.128,0]],8);
      continue;
    }
    // Warm reflected light on the inner back of each niche and a tapered
    // flame. Bright vertex values avoid adding scene lights or a frame loop.
    const glow=(i,r)=>[x+r*Math.cos(i*Math.PI/4),.135+r*Math.sin(i*Math.PI/4),-.119];
    for(let i=0;i<8;i++)face([glow(i,0),glow(i,.088),glow(i+1,.088)],0xea953f,1.7);
    for(let i=0;i<7;i++){
      const p=(j,h,r)=>[x+r*Math.cos(j*2*Math.PI/7),h,r*Math.sin(j*2*Math.PI/7)];
      face([p(i,.121,.008),p(i+1,.121,.008),p(i+1,.152,.022),p(i,.152,.022)],0xffb935,7);
      face([p(i,.152,.022),p(i+1,.152,.022),[x+.009,.219,0]],0xffdf86,11);
    }
  }
}

export function addDenboikeRitual(local,site,top,materials,targets){
  const south=site.kind==='daiyashiro',panels=precinctPanels();
  const {face}=panels;
  if(south){
    saltDish(face,-.212,0,.025);
    waterJar(face,.214,0,-.018);
  }else votives(face,false);
  const [x,z]=site.world(0,south?-1.35:-1.12);
  const {mesh,triangles}=finishOffering(panels,local,materials,targets,{
    title:south?'Daiyashiro · fruit offering':'Tsukihi · votive candles',proximity:true,reach:3.45,
    focus:{x,y:top+.89,z,nx:Math.sin(site.yaw),nz:Math.cos(site.yaw),halfWidth:.58,halfHeight:.64},
    prompt:south?'Offer tangerines':'Light the candles',
    message:south?'You set the fruit beside the salt and water.':'Two small flames glow beside the stone.'
  },()=>south?fruitStand(face,0,0,0):votives(face,true));
  if(!south){
    // Fade each reflection into the dark backplate at its perimeter.
    const {position,color}=mesh.geometry.attributes;
    for(let i=mesh.geometry.drawRange.count;i<position.count;i++){
      if(position.getZ(i)<-.11&&Math.abs(Math.abs(position.getX(i))-.98)+Math.abs(position.getY(i)-.135)>.01)
        color.setXYZ(i,.028,.022,.018);
    }
  }
  mesh.position.set(0,top+(south?.19:tsukihiShelf),south?-2.12:-1.837);
  return triangles;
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
