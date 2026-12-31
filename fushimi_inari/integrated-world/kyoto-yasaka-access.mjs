// Keep the shopfronts, inn, park and public utility buildings outside
// the surveyed shrine intact. The two adjoining temples at x=574.47
// have distinct PLATEAU centres, so the index is keyed by northing.
const replaced=new Map([
 [-4073.13,442.96],[-4084.74,442.5],[-4062.43,439.74],[-4082.59,454.46],
 [-4069.75,479.81],[-4046.56,471.92],[-4104.97,476.82],[-4057.17,482.58],
 [-4052.42,498.95],[-4028.69,481.28],[-4026.29,475.4],[-4005.76,489.8],
 [-3984.52,497.15],[-4084.35,465.82],[-4082.24,497.31],[-4065.97,498.66],
 [-4073.45,506.02],[-4064.5,507.84],[-4055.16,507.97],[-4050.26,506.12],
 [-4057.63,520.62],[-4065.98,542.22],[-4035.54,535.57],[-4002.48,532.15],
 [-4008.5,556.11],[-4001.95,511.54],[-4013.06,523.6],[-4010.04,519.14],
 [-4015.8,567],[-4071.98,581.33],[-4086.03,581.56],[-4052.15,579.97],
 [-4041.77,578.73],[-4043.92,587.65],[-4039.08,587.63],[-4026.67,574.47],
 [-4023.41,589.55],[-4021.29,584.02],[-4106.21,553.51],[-4104.93,562.53],
 [-4110.02,530.91],[-4114.82,530.96],[-4112.97,544.05],[-4110.2,574.47]
]);
export const replacesYasakaShell=(x,z)=>x!==undefined&&replaced.get(z)===x;
export const yasakaStop=[535.95,-4045.15];
export const yasakaLanterns=[532.16,-4015.77];
export const hallLevel=50.91,vestibule=46.206,forecourt=47.68;

function line(paths,id){
 const points=paths.find(p=>p.id==='way/'+Math.abs(id)).points.map(([x,,z])=>[x,z]);
 return id<0?points.reverse():points;
}
function road(paths,ids){
 return ids.flatMap((id,i)=>line(paths,id).slice(i?1:0));
}
const west=[228073860,466400476,27580498,542675964,466400474,455316052,455316053];
export function yasakaRoute(paths){
 return [...road(paths,[...west,542675965,466400470,466400467,88108401,88108405]),line(paths,328731590)[0],yasakaStop];
}
export function yasakaSouth(paths){
 const ring=line(paths,328731590);
 return [yasakaStop,ring[6],ring[5],ring[4],ring[3],
  ...road(paths,[88108407,466400453,-84037996]).slice(2)];
}
export function yasakaEast(paths){
 const ring=line(paths,328731590);
 return [yasakaStop,ring[6],...road(paths,[328731579,579785038])];
}
export function yasakaLoop(paths){
 return [...yasakaRoute(paths),...yasakaEast(paths).slice(1,4),...line(paths,88108380).slice(1),
  ...line(paths,455316044).slice(2),...road(paths,west).slice(0,-1).reverse()];
}
export function yasakaHonden(paths){
 return [...road(paths,[-579785037,-328731588,-579785040,-579785041]),
  ...line(paths,88108380).slice(0,2).reverse(),...line(paths,328731579).slice(0,1),
  ...line(paths,328731590).slice(6)];
}

// The site is on three raised stone terraces. Keep the gate centre
// lines and stair lengths tied to their OSM nodes. At both street
// boundaries and by the park, ease onto the unmodified city DEM.
export const stairs=[
 [430.031,437.356,-4074.616,-4073.837,6.38,15],
 [457.909,462.096,-4071.655,-4071.21,4.13,9],
 [486.334,495.347,-4040.185,-4038.816,3.85,20]
];
const fraction=t=>Math.max(0,Math.min(1,t));
export function precinctGrade(x,z,ground){
 const base=ground(x,z)+.09;
 let y=vestibule;
 if(x<437.356)y=base+(vestibule-base)*fraction((x-430.031)/7.325);
 if(x>=457.909)y=vestibule+(forecourt-vestibule)*fraction((x-457.909)/4.187);
 if(x>=486.334)y=forecourt+(hallLevel-forecourt)*fraction((x-486.334)/9.013);
 const lowerWest=z> -4056.3?Math.max((x-462.096)/7.69,(-4036-z)/17):1;
 const blend=Math.min(1,(z+4099)/15,(593.35-x)/23,(-3965.84-z)/29,
  x<488?(-4021-z)/11:1,lowerWest);
 return base+Math.max(0,y-base)*fraction(blend);
}
export const terraces=[
 [430.031,437.356,-4081.35,-4067.45],[437.356,457.909,-4090,-4056.3],
 [457.909,462.096,-4084,-4056.3],[462.096,486.334,-4101,-4021],
 [486.334,495.347,-4101,-4021],[495.347,576.41,-4101,-4008.99],
 [576.41,592.31,-4084,-4027.93],[592.31,593.35,-4033.07,-4028.45],
 [523.62,541.45,-4008.99,-3995.44],[527.99,535.08,-3995.44,-3965.84]
];
const plans=new WeakMap();
export function yasakaPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map();
 for(const {id,points} of source.yasaka){
  let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(const [x,,z] of points){l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);}
  plots.set(+id.slice(4),{x:(l+r)/2,z:(a+b)/2,w:r-l,d:b-a,points});
 }
 const plan={plots,trees:source.trees.filter(([x,z])=>x>448&&x<590&&z> -4111&&z< -3966)};
 plans.set(source,plan);return plan;
}
export const blocked=[
 [535.292,-4035.576,11.83,10.5],[537.83,-4065.89,31.21,23.79],
 // The public stone apron runs right up to the three offertory boxes.
 // Their fronts are staggered along the rotated hall.
 [532.72,-4054.26,4.34,1.39],[536.84,-4053.93,4.15,1.39],[540.97,-4053.6,4.33,1.39],
 [473.71,-4000.93,14.9,33],[498.16,-4022.27,29.61,14.21],
 [502.71,-4063.01,8.55,26.87],[547.84,-4009.68,8.58,9.61],[568,-4015.11,20.52,16.92]
];
export const smallHalls=[288051962,288051700,288051736,328903342,328903341,328903333,328903222,328903221,328903337];
export function yasakaLevel(x,z,ground,source){
 if(x<430||x>593.35||z< -4101||z> -3965.83)return;
 let onSite=false;
 for(const [l,r,t,b] of terraces)if(x>=l&&x<=r&&z>=t&&z<=b){onSite=true;break;}
 if(!onSite)return;
 const axis=-4074.616+.1063*(x-430.031);
 if(x<437.356&&Math.abs(z-axis)>6.04)return null;
 if(x>=437.356&&x<448.19&&Math.abs(z-axis)>2.166)return null;
 if(x>=457.909&&x<462.096&&Math.abs(z-axis)>3.81)return null;
 if(x>=486.334&&x<495.347&&z> -4052&&Math.abs(z+4040.185-.152*(x-486.334))>3.47)return null;
 if(z> -4009.12&&z< -3995.39&&Math.abs(x-533.23+.08*(z+4008.82))>2.36)return null;
 for(const [u,v,w,d] of blocked)if(Math.abs(x-u)<w*.5&&Math.abs(z-v)<d*.5)return null;
 return precinctGrade(x,z,ground);
}
export function yasakaBounds(block,cover,source){
 const {plots}=yasakaPlan(source);
 for(const a of blocked)block(...a);
 for(const id of smallHalls){
  const {x,z,w,d}=plots.get(id);
  block(x,z,w*.748,d*.751);
 }
 for(const [id,floor,rise] of [[105449683,vestibule,4.63],[88108386,hallLevel,4.84],
  [88108397,hallLevel,6.43],[105449709,hallLevel,4.91],[455316049,vestibule,3.09],[455316058,hallLevel,3.23]]){
  cover.push({id:'yasaka-'+id,floor,roofY:floor+rise,points:plots.get(id).points});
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
