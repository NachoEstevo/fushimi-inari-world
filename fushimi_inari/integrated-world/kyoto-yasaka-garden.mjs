import {frame,ink,oak,white} from './kyoto-kiyomizu-timber.mjs';
import {treeCrowns,trunks} from './kyoto-kiyomizu-valley.mjs';
import {lanterns} from './kyoto-yasaka-court.mjs';
import {blocked} from './kyoto-yasaka-access.mjs';

const planted=[
 [446.43,-4086.69,5.62],[443.33,-4059.41,5.724],[449.49,-4083.03,3.854],
 [451.12,-4060.89,4.91],[456.51,-4065.49,4.372],[462.96,-4062.39,3.491],
 [463.81,-4079.76,4.384],[465.47,-4086.47,5.432],[465.43,-4094.23,4.221],
 [459.99,-4080.17,3.261],[471.78,-4093.87,4.497],[478.07,-4094.46,4.273],
 [482.13,-4094.68,3.456],[490.02,-4096.55,5.239],[492.57,-4087.88,5.223],
 [482.3,-4081.44,3.992],[473.95,-4075.77,3.78],[475.83,-4063.03,3.736],
 [479.23,-4057.41,4.772],[486.12,-4064.41,4.565],[484.45,-4078.45,4.716],
 [476.14,-4051.72,4.72],[465.09,-4048.93,5.997],[463.61,-4055.92,3.955],
 [485.06,-4034.39,3.371],[494.02,-4048.14,3.974],[492.41,-4054.67,5.332],
 [511.34,-4047.79,5.113],[514.27,-4055.27,3.712],[514.23,-4089.65,4.242],
 [503.89,-4088.18,3.731],[521.79,-4091.66,4.675],[527.21,-4088.34,3.341],
 [534.97,-4096.03,5.532],[538.9,-4087.17,4.363],[547.16,-4093.62,4.432],
 [551.11,-4085.61,4.041],[560.49,-4093.27,4.712],[567.22,-4089.41,4.156],
 [568.03,-4081.13,4.191],[561.07,-4061.74,4.992],[565.16,-4040.67,4.671],
 [564.79,-4068.28,3.99],[581.52,-4085.37,5.146],[586.73,-4068.17,5.327],
 [588.72,-4056.38,3.927],[582.777,-4060.23,3.436],[585.22,-4037.79,3.287],
 [517.41,-4020.11,4.664],[515.41,-4028.69,3.873],[554.46,-4024.22,3.881],
 [524.77,-3989.37,4.171],[524.68,-3975.46,4.339],[542.06,-3992.33,4.881],
 [522.72,-3969.89,3.763],[544.42,-3978.16,4.456]
];

export function plantings(plan,grade,ground){
 const found=plan.trees.filter(([x,z])=>blocked.every(([a,b,w,d])=>Math.abs(x-a)>w*.5||Math.abs(z-b)>d*.5));
 const trees=planted.concat(found.map(([x,z])=>[x,z,3.534]));
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   trees.push([435.24+.367*Math.sin(i),-4074.03+side*(8.474+i*1.282),.847+.161*Math.cos(i)]);
   trees.push([531.801+side*(4.394+.148*Math.sin(i)),-3992.43+i*4.337,1.057+.177*Math.cos(i)]);
  }
 }
 return trees.map(([x,z,r],j)=>{
  const h=x<437.3||z> -3995&&Math.abs(x-531.68)>5.76?ground(x,z)+.061:grade(x,z),s=27161+j*83;
  const top=h+r*(r<1.31?.565:1.683+.104*Math.sin(s));
  return [x,z,r,h,top,s,r>1.31&&j%2===1];
 });
}
export function crowns(trees,grade,full){
 const grove=treeCrowns(full?trees:trees.filter(t=>t[2]>1.31),grade,full);
 grove.group.children[0].name='Kyoto · Gion trees';
 return grove;
}
function lantern(p,x,z,y,full){
 const stone='#918e7e',metal='#556052';
 p.box(x,y+.139,z,.946,.302,.93,stone);
 p.beam([x,y+.171,z],[x,y+1.476,z],.149,metal,5);
 p.box(x,y+1.427,z,.771,.175,.763,metal);
 if(full)p.box(x,y+1.844,z,.572,.711,.573,ink);
 p.box(x,y+2.226,z,1.003,.179,1.003,metal);
 p.panel(x,y+1.851,z+.291,.478,.57,'lantern');
 for(const a of [Math.PI*.5,Math.PI,-Math.PI*.5]){
  p.panel(x+.291*Math.sin(a),y+1.851,z+.291*Math.cos(a),.478,.57,'lantern',white,a);
 }
 if(!full)return;
 for(let j=0;j<4;j++){
  const at=t=>[x+.688*Math.sin(Math.PI*(t*.5+.25)),y+2.314,z+.688*Math.cos(Math.PI*(t*.5+.25))];
  p.tri(at(j),at(j+1),[x,y+2.602,z],metal);
 }
 p.beam([x,y+2.497,z],[x,y+2.781,z],.105,metal,6,true);
}
export function streetFurniture(p,grade,trees,full){
 trunks(p,trees.filter(t=>t[2]>1.31),full);
 for(const [x,z] of lanterns)lantern(p,x,z,grade(x,z),full);
 const signs=[[452.87,-4067.31,-2.211,'hall'],[480.76,-4046.84,-1.13,'hall'],
  [517.06,-4032.28,2.92,'frieze'],[574.47,-4069.02,-1.789,'amida'],[539.23,-4018.86,-1.213,'hall']];
 for(const [x,z,a,id] of signs){
  const q=frame(p,x,grade(x,z),z,a);
  q.box(0,1.667,0,1.918,.789,.084,ink);
  q.panel(0,1.667,.049,1.767,.674,id);
  for(const s of [-1,1])q.box(.77*s,1.022,-.027,.096,2.061,.095,oak);
 }
}

export function gardenBounds(block,trees){
 for(const [x,z] of lanterns)block(x,z,.921,.921);
 for(const [x,z,r] of trees)block(x,z,.107*r,.107*r);
 for(const args of [[523.82,-4013.28,2.02,1.116],[455.19,-4080.47,2.07,1.284],
  [577.24,-4064.77,1.22,1.837],[511.85,-4001.49,15.717,11.067],[475.57,-4104.23,24.07,8.45]])block(...args);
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
