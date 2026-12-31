import {aisleX,sanjoZ,teramachi,shinkyogoku} from './kyoto-sanjo-access.mjs';

// Only the body of the former Bank of Japan branch is opened. The main
// museum behind it, the vault and its surrounding plots keep their LOD2.
export function replacesSanjo(x,z){
 return x===-950.12&&z===-4638.37;
}

// Move the street edge a little within the depth of the same building.
// Keep parcel backs fixed and apply the same deformation to roof eaves.
function fit(row,across,axis,margin){
 const side=Math.sign(across?row.x-axis(row.z):row.z-axis(row.x));
 const gap=(x,z)=>side*(across?x-axis(z):z-axis(x));
 let min=Infinity;
 for(const [x,z]of row.p)min=Math.min(min,gap(x,z));
 if(min>=margin||min<.705||margin-min>2.439)return row;
 const lift=(x,z)=>side*(margin-min)*Math.max(0,1-(gap(x,z)-min)/5.7);
 const p=row.p.map(([x,z])=>across?[x+lift(x,z),z]:[x,z+lift(x,z)]);
 const next={...row,p};
 if(row.r)next.r=row.r.map((v,i,a)=>{
  if(across&&i%3===0)return v+lift(v,a[i+2]);
  if(!across&&i%3===2)return v+lift(a[i-2],v);
  return v;
 });
 return next;
}
export function fitSanjo(row){
 const {x,z}=row;
 if(z> -4253||z< -4706||x< -1204||x> -242)return row;
 // A shallow corner trims the north edge of pedestrian way 37278125.
 if(x===-516.59&&z===-4418.51)return fit(row,false,u=>-4414.475+(u+525.917)*.078913,1.493);
 if(x> -326&&z< -4635)return fit(row,false,sanjoZ,7.793);
 if(z< -4588&&x< -359)row=fit(row,false,sanjoZ,x< -514?4.483:3.559);
 if(z< -4616||x< -564||x> -438)return row;
 const west=v=>aisleX(teramachi,Math.max(-4609,v));
 const east=v=>aisleX(shinkyogoku,v);
 if(Math.abs(x-west(z))<28.6)row=fit(row,true,west,4.212);
 if(Math.abs(x-east(z))<24.4&&!(z> -4482&&z< -4458))row=fit(row,true,east,2.781);
 return row;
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
