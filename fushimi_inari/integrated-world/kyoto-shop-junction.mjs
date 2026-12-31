import {lens} from './kyoto-traffic-lights.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const iron='#445153',ink='#172424',rim='#9ca59e';

// A horizontal Japanese signal, green on the left, red on the right.
// Faces on Karasuma have priority over the two on Shichijō.
function signal(p,ground,block,x,z,a,reach,street,walk){
 const {pt,box,face,shaft,panel}=shopFrame(p,{x,z,a},ground(x,z)+.07);
 const go=street!=='shichijo',h=5.34;
 shaft([0,-.129,0],[0,6.17,0],.097,iron,6);
 shaft([0,.047,0],[0,.669,0],.153,iron,5);
 shaft([0,5.33,0],[reach,5.33,0],.07,iron);
 shaft([0,5.889,0],[reach*.677,5.33,0],.046,rim,4);
 block(x,z,.153);
 box(reach,h,.067,1.426,.547,.172,iron);
 face(reach,h,.156,1.362,.507,ink);
 for(let i=-1;i<=1;i++){
  const x=reach+.426*i;
  const at=t=>pt(x+Math.sin(t*Math.PI*.25)*.159,h+Math.cos(t*Math.PI*.25)*.159,.164);
  lens(p,go,i+1,color=>{
   for(let j=1;j<7;j++)p.tri(at(0),at(j),at(j+1),color,'lamp');
  });
 }
 // Projecting visor doubles as the visible top edge from underneath.
 const u=reach;
 p.quad(pt(u-.674,h+.233,.157),pt(u+.674,h+.233,.157),pt(u+.674,h+.186,.381),pt(u-.674,h+.186,.381),iron);
 if(street){
  const s=Math.sign(reach),d=street==='karasuma'?1.82:.914;
  box(s*(d/2+.098),4.196,0,d+.084,d/signAspect(street)+.081,.082,rim);
  panel(s*(d/2+.098),4.196,.047,d,d/signAspect(street),street);
 }
 if(!walk)return;
 const d=Math.sign(reach);
 box(.28*d,2.865,0,.354,.688,.227,ink);
 for(const s of [-1,1])lens(p,go,s+1,color=>face(.28*d,2.865+.15*s,.118,.248,.246,color,'lamp'));
}

export function karasumaSignals(p,k,ground,block){
 if(k===26){
  signal(p,ground,block,-1187.37,-2470.844,0,4.528,'karasuma',true);
  signal(p,ground,block,-1167.631,-2443.507,Math.PI,4.11,'karasuma',true);
  signal(p,ground,block,-1161.518,-2467.371,-Math.PI/2,4.18,'shichijo',true);
  signal(p,ground,block,-1195.947,-2453.918,Math.PI/2,3.219,'shichijo',true);
 }
 if(k===18){
  signal(p,ground,block,-1186.61,-2307.5,0,4.644);
  signal(p,ground,block,-1167.163,-2299.627,Math.PI,4.659);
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
