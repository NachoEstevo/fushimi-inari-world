import {roofHeight} from './roof-profile.mjs';

// Photo-inferred details fit the retained source pavilion; these dimensions
// describe a visual reconstruction, not a measured architectural survey.
export const okumiyaLayout=Object.freeze({
  roofWidth:7.8,roofDepth:6.2,roofCentreZ:.28,ridgeZ:-.27,
  roofRise:3.12,roofEaveY:3.5416,
  wallWidth:5.6,wallDepth:3.8,verandaWidth:6.3,verandaDepth:4.4,
  verandaFloor:1.61,railTop:2.09,
  frontBayCentres:Object.freeze([-1.8,0,1.8]),
  frontPostCentres:Object.freeze([-2.7,-.9,.9,2.7])
});

export function okumiyaRoofY(x,z){
  const {ridgeZ,roofDepth,roofWidth,roofCentreZ,roofRise,roofEaveY}=okumiyaLayout;
  const run=roofDepth/2+(z>=ridgeZ?1:-1)*(roofCentreZ-ridgeZ);
  // Hold both eaves in place as the ridge rises above the stair landing.
  return roofEaveY+roofHeight((z-ridgeZ)/run,roofRise)-roofHeight(1,roofRise)+.12*Math.pow(2*x/roofWidth,6);
}

// Follow the long front roof slope. Flat beams previously intersected the
// eave at one end and floated far below the roof at the other.
export function okumiyaRafter(x,back=1.91,front=3.36){
  return Array.from({length:5},(_,i)=>{
    const z=back+(front-back)*i/4;
    return[x,okumiyaRoofY(x,z)-.1425,z];
  });
}

// The photo shows a U-shaped veranda rail. Keeping the front open also
// avoids introducing a barrier across the existing interaction approach.
export function okumiyaRailRuns(){
  return[
    {axis:'x',fixed:-2.12,start:-3.08,end:3.08},
    {axis:'z',fixed:-3.08,start:-2.12,end:1.92},
    {axis:'z',fixed:3.08,start:-2.12,end:1.92}
  ];
}

// IMG6628 and6974 show lattice only around the projecting prayer-front
// corners, not a wrap around the white main sanctuary. Depth is estimated.
export function okumiyaLatticeReturns(){
 return [-1,1].map(side=>({side,x:side*2.84,y:1.05,z:1.582,height:1.12,depth:.72,frontZ:1.942}));
}

// The white and vermilion gable-fascia bands follow the existing roof exactly.
export function okumiyaBargeboard(side){
 return Array.from({length:33},(_,i)=>{const z=-2.82+i*6.2/32;return[side*3.90,okumiyaRoofY(side*3.90,z)-.23,z];});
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
