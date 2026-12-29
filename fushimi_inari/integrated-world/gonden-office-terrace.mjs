import {MathUtils} from 'three';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';
import {plantingMesh} from './omotesando-planting.mjs';

const smooth=(a,b,x)=>MathUtils.smoothstep(x,a,b);

// The 4K HDR Japan walk (iqK2tg-TxbY, 04:56–05:04) shows one level
// apron from the counter to the office portal. Release into the DEM
// under the rear buildings, behind Chōja-sha and before the stair.
export function officeApproach(features){
  const path=features.paths?.find(p=>p.id==='way/105449689')?.points;
  const side=features.paths?.find(p=>p.id==='way/626177623')?.points;
  const counter=features.buildings?.find(b=>b.id==='way/1263632487')?.points;
  if(!path?.[0]||!path[3]||!side?.[1]||!counter?.[1]||!counter[2])return null;
  if(Math.hypot(path[0][0]-61.43,path[0][2]+50.506,path[3][0]-62.078,path[3][2]+33.351,
     side[1][0]-73.682,side[1][2]+43.27,counter[1][0]-47.345,counter[2][2]+37.203)>.025)return null;
  return (x,z)=>{
    if(x<=44.2||x>=79.6||z<= -64||z>=-23.15)return 0;
    const back=smooth(-64,-60,z)*(1-smooth(77.1,79.6,x));
    const core=smooth(44.2,47,x)*(1-smooth(-31.25,-28.88,z));
    const mouth=smooth(53.8,58.9,x)*(1-smooth(65.2,68.9,x))*(1-smooth(-31.25,-23.15,z));
    const gate=smooth(65,68,x)*smooth(-38.5,-34.5,z);
    return back*Math.max(core,mouth)*(1-gate);
  };
}

// Greenery between the office and the lower shrine, behind the omikuji
// frame in the same walk. Heights follow the final terrain triangulation.
// Counts and the arrangement behind the hedge are an interpretation.
export function officeBorder(root,surfaces,features){
 const floor=surfaces.renderedFloor;
 if(!floor||!officeApproach(features))return;
 const near=makeOmotesandoShoulderExclusion(features,[59,80,-55,-36]);
 const parts=plantingMesh('Office garden · Chōja approach');
 const plants=[[65.82,-47.65,3.96],[68.43,-48.21,5.36],[70.18,-47.28,3.76]];
 for(let i=0;i<11;i++){
  const x=64.3+i*1.28,z=-46.2-.23*Math.sin(i*2.17),y=floor(x,z);
  if(!Number.isFinite(y))return;
  if(!near(x-.29,z+.55,.54))parts.rock(x-.29,y-.102,z+.55,.49,.51,.39,i%2?'#898577':'#787765');
  plants.push([x,z,1.25+.27*Math.cos(i*1.33)]);
 }
 for(let i=0;i<8;i++){
  const x=64.59+i*1.19,z=-40.97+.21*Math.cos(i),y=floor(x,z);
  if(!Number.isFinite(y))return;
  if(i%3===0||near(x,z,.97))plants.push([x,z,1.27]);
  else parts.shrub(x,y-.24,z,.88,1.47+.36*Math.sin(i*1.29),.68,i%2?'#527336':'#637933',11);
 }
 const trunk=(points,tint)=>parts.strip(...points,tint,.53,1);
 const grove=hillsideLeaves(root,trunk,floor,near,plants,'Office garden · Chōja canopy');
 const border=parts.finish();
 if(!border)return;
 root.add(border);
 return {triangles:border.geometry.attributes.position.count/3+grove.triangles,plants:grove.plants.length};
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
