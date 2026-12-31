import {frame,hips,parapet,red,deep,ink,oak,white,lamp} from './kyoto-kiyomizu-timber.mjs';
const rock='#858071',beam='#624531';
function chapel(p,w,d,h,full,vermilion=false){
 const a=w*.35,b=d*.33,t=vermilion?red:oak;
 p.box(0,-2.71,0,1.94*a,5.42,1.94*b,rock);
 p.box(0,h*.442,0,2*a,h*.89,2*b,vermilion?white:beam);
 const n=Math.max(2,Math.round(a/1.75));
 for(let j=0;j<n;j++)p.panel(a*(2*(j+.5)/n-1),h*.395,b+.031,2*a/n-.17,h*.713,'lattice');
 if(full)for(let j=0;j<=n;j++){
  p.box(a*(2*j/n-1),h*.437,b+.13,.233,h*.916,.27,t);
 }
 p.box(0,h*.773,b+.093,2.19*a,.39,.34,t);
 p.box(0,.23,b+.73,2.28*a,.453,1.83,t);
 hips(p,w,d,h,h*.543,full&&w>15,vermilion?'tile':'bark');
}
function housing(p,plots,id,h,angle,width,depth,eave,full=false,red=false){
 const {x,z}=plots.get(id);
 const offset=id===102164636?1.39:id===102164637?2.14:0;
 chapel(frame(p,x+offset,h,z-(id===337096703?1.76:0),angle),width,depth,eave,full,red);
}
export function westHalls(p,{plots},full){
 housing(p,plots,102164570,111.38,-.102,24.47,16.74,5.93,full);
 housing(p,plots,102164586,112.18,-1.9,16.96,20.41,6.37,full,true);
 housing(p,plots,102164632,112.23,-.187,13.91,14.67,5.95,full);
 housing(p,plots,102164640,112.1,-.141,18.43,13.85,5.81,full,true);
 housing(p,plots,102164630,110.79,0,6.17,5.78,2.74);
 housing(p,plots,102164639,111.08,-.193,10.27,9.19,4.28);
 // Wisteria arbor faces the sutra hall. Place its line of posts
 // behind the left edge of the timber approach.
 for(let j=0;j<5;j++){
  const x=1026.7+j*2.83,z=-3090.2+j*.965;
  p.beam([x,104,z],[x,114.65,z],.13,oak);
  p.box(x,114.61,z,5.34,.187,2.93,beam,-.33);
  if(full)for(let n=0;n<5;n++)p.box(x-.78+.4*n,114.81,z,.139,.17,3.28,oak,-.33);
 }
 p.box(1032.65,109.08,-3088.79,17.19,5.37,5.1,rock,-.33);
 const booth=frame(p,1051.97,112.06,-3081.08,2.824);
 booth.box(0,-3.77,0,11,7.54,7.83,rock);
 booth.box(0,1.51,0,9.01,3.02,4.91,beam);
 for(const x of [-3,0,3]){
  booth.panel(x,1.21,2.49,2.75,1.87,'lattice');
  booth.box(x,.843,2.67,2.82,.18,.65,oak);
 }
 booth.panel(0,2.65,2.5,2.62,.75,'gate');
 hips(booth,12.14,7.16,3.72,1.77,full);
 const gate=frame(p,1075.51,112.17,-3076.09,-1.496);
 gate.box(0,-2.92,0,9.16,5.71,7.88,rock);
 for(const s of [-1,1])for(const z of [-2.41,2.41]){
  gate.beam([s*2.74,0,z],[s*2.74,4.26,z],.293,oak,full?9:6);
  gate.box(s*2.74,3.97,z,.829,.32,.943,oak);
  gate.box(s*3.61,2.1,z,1.84,4.16,.21,beam);
 }
 gate.panel(0,3.61,2.69,2.36,.747,'gate');
 gate.box(0,4.207,0,9.13,.48,5.85,oak);
 hips(gate,11.15,9.1,5.12,3.43,full,'bark');
 const porch=frame(p,1089.72,112.19,-3077.17,.079);
 for(const z of [-2.37,2.37]){
  for(let i=-3;i<=3;i++)porch.box(i*3.05,2.46,z,.23,5.42,.236,oak);
  if(full)for(let i=-2;i<=2;i++)lamp(porch,i*3.05,3.618,z,.368);
 }
 hips(porch,21.56,7.06,5.61,2.11,full,'bark');
}

export function eastHalls(p,{plots},full){
 housing(p,plots,102164574,114.17,-1.622,14.85,13.66,4.59,full);
 housing(p,plots,102164636,114.14,-1.625,16.44,15.54,4.9,full);
 housing(p,plots,337096703,114.11,-.027,15.73,4.12,3.14);
 const q=frame(p,1177.51,115.12,-3053.77,-1.6275);
 q.box(0,-.27,0,18.97,.538,16.4,beam);
 q.box(9.84,-.13,1.99,.84,.257,3.4,oak);
 for(let j=0;j<12;j++){
  const x=-9.48+j*1.58;
  q.quad([x,0,8.2],[x+1.58,0,8.2],[x+1.58,0,1.46],[x,0,1.46],'#c29265','planks',.99,.69);
 }
 q.box(0,2.31,-2.86,15.08,4.61,8.89,beam);
 for(let j=-2;j<=2;j++){
  q.panel(j*2.87,1.746,1.634,2.74,3.45,j?'lattice':'altar');
  if(full)lamp(q,j*2.87,3.338,2.02,.36);
 }
 for(let j=-2;j<=2;j++){
  const x=j===2?6.63:j*4.26;
  for(const z of [2.37,7.99]){
   q.beam([x,-7.38,z],[x,-.347,z],.287,beam,6);
   q.beam([x,0,z],[x,4.41,z],.211,oak,6);
  }
 }
 q.box(0,4.01,7.99,18.39,.37,.42,oak);
 q.panel(0,3.92,8.219,2.77,.818,'frieze');
 parapet(q,-9.33,8.09,9.28,8.09,0,full);
 parapet(q,9.28,8.09,9.28,5.07,0,full);
 hips(q,21.09,19.51,5.37,4.09,full,'bark');
}

export function northHalls(p,{plots},ground){
 // Jishu Jinja and the temple's administrative buildings are visible
 // from the public approach. The enclosed garden is not a through road.
 for(const [id,a,w,d,h,vermilion] of [
  [102164633,-.19,34,24,6,false],[542291610,.073,32.46,20.3,5.84,false],
  [102164579,.073,8.96,9.17,4.08,false],[102164635,.14,10.47,13.15,3.46,false],
  [102164588,.086,12.85,11.95,5.01,true],[102164583,.097,11.2,10.72,3.98,true],
  [339104196,-.18,9.6,7.62,3.25,false],[339276330,.06,5.26,4.83,2.76,true]
 ]){
  const {x,z}=plots.get(id);
  housing(p,plots,id,ground(x,z)+.83,a,w,d,h,false,vermilion);
 }
 const q=frame(p,1109.38,112.37,-3112.16,.14);
 for(const s of [-1,1])q.beam([s*2.2,-.16,0],[s*2.03,4.13,0],.282,red,7);
 q.box(0,3.27,0,5.74,.29,.26,red);
 q.box(0,4.13,0,6.78,.45,.43,deep);
 q.box(0,4.44,0,7.12,.23,.6,ink);
}

export function hillsideHalls(p,{plots},full){
 valleyKiosk(p,full);
 housing(p,plots,102164637,99.61,-1.63,14.66,7.04,3.61,full);
 housing(p,plots,339184175,99.7,3.04,9.95,11.06,3.49,full);
 housing(p,plots,340394619,98.35,3.037,10.66,9.32,3.24,full);
}
function valleyKiosk(p,full){
 // Low, stepped timber service buildings just uphill from Taki-no-ie.
 for(const [x,z,a] of [[1131.72,-2995.49,-1.85],[1135.37,-3005.49,-1.873]]){
  const q=frame(p,x,99.56,z,a);
  q.box(0,-.89,0,8.63,1.86,5.82,rock);
  q.box(0,1.47,0,8.27,2.93,5.63,'#b8956b');
  for(let i=-2;i<=2;i++){
   q.panel(i*1.611,1.456,2.844,1.589,2.63,'lattice');
   if(full)q.box(i*1.611+.781,1.34,2.95,.12,2.7,.146,beam);
  }
  for(let i=-1;i<=1;i++)q.panel(4.16,1.47,i*1.77,1.722,2.51,'lattice','#ddd2bb',Math.PI/2);
  q.box(0,2.82,2.95,8.39,.213,.46,oak);
  q.box(0,.28,2.96,8.43,.219,.451,beam);
  hips(q,10.21,7.58,3.65,1.92,false);
 }
 // Three inscribed memorial stones marked in the local survey.
 for(const [x,z,h] of [[1127.95,-2975.63,1.64],[1132.81,-2980.07,1.99],[1131.63,-2978.56,.78]]){
  p.box(x,98.981,z,1.27,.611,.73,'#8d8678',.11);
  p.beam([x,99.227,z],[x+.13,99.25+h,z],.419,'#6b6558',6,true);
 }
}
export function southHalls(p,{plots},full){
 housing(p,plots,333894527,114.03,-2.91,24.31,19.02,4.64,full);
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
