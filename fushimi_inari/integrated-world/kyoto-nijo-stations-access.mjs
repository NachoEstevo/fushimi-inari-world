import {wayLine} from './kyoto-aeon-walk.mjs';

const east=[[273890864,0,4]];
const cross=[[273890864,3,9],273890856,-273890856,[273890864,8,15],-1379463344,-907636934,-907636935,-1379463345];
const randen=[551260288,551260302,319068090,273608911];
const hankyu=[551260300,551260299,319068101,319068100,319068099,319068098,319068089,
 319068096,551260282,319068092,319068094];

// JR's public passage connects the bus loop with the west entrance.
// Follow mapped pavements around the station squares, leaving the
// platform edge and the subway stairwells off the pedestrian graph.
export const nijoStationRoute=paths=>wayLine(paths,east);
export const nijoStationReturn=paths=>wayLine(paths,cross);
export const nijoStationLoop=paths=>wayLine(paths,[...east,...cross]);
export const omiyaRoute=paths=>wayLine(paths,randen);
export const omiyaReturn=paths=>wayLine(paths,hankyu);
export const omiyaLoop=paths=>wayLine(paths,[...randen,...hankyu]);

const shells=new Map([
 [-2823.9,-4898.37],[-2807.2,-4890.11],[-2806.28,-4895.53],[-2869.8,-4800.76],
 [-2784.23,-4925.88],[-2141.1,-4092.84],[-2196.65,-4083.24],[-2212.2,-4024.5]
]);
export const replacesNijoStationShell=(x,z)=>z!==undefined&&shells.get(x)===z;
export const nijoPier=(x,z)=>x> -2837.8&&x< -2809.1&&z> -4950&&z< -4844;
export const nijoStationLevel=(x,z,ground)=>{
 if(x>=-2842.37&&x<=-2808.91&&Math.abs((z+4885.356)-.0268*(x+2811.384))<3.298)return ground(x,z)+.09;
 if(x< -2185.29&&x> -2196.41&&z< -4032.63&&z> -4044.262){
  const u=(x+2191.719)*.753+(z+4035.509)*.658,v=(z+4035.509)*-.753+(x+2191.719)*.658;
  if(Math.abs(u)<4.891&&v>-.159&&v<4.016)return ground(x,z)+.09;
 }
};

export function stationBounds(block,cover,ground,omiya){
 if(omiya){
  block(-2140.2,-4093.2,24.613,23.317);
  block(-2197.44,-4082.436,4.071,6.954);
  block(-2217.501,-4023.483,25.19,21.344);
  return;
 }
 block(-2823.286,-4909.618,19.97,34.286);
 block(-2824.414,-4867.451,21.972,26.17);
 block(-2783.84,-4924.839,43.778,24.627);
 block(-2869.081,-4798.41,51.885,91.293);
 const points=[[-2837.366,-4890.62],[-2810.193,-4889.876],[-2810.433,-4881.094],[-2837.609,-4881.865]];
 const floor=ground(-2823.61,-4885.739)+.09;
 cover.push({id:'nijo-jr-passage',floor,roofY:floor+4.473,points:points.map(([x,z])=>[x,ground(x,z),z])});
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
