// Narrow P2 office returns around the existing gate. Their faces stay
// outside the original ramp and both moving lanes. Units are metres.
const cast='#38444f',stone='#b4aea2',steel='#828f94',trim='#babfba',dark='#25333a',red='#c13825';

function ticketOffice(p,y){
 const x=-300.005;
 p.box(x,y+.943,-147.336,.131,3.362,9.643,cast);
 p.box(x-.081,y-.131,-147.336,.095,1.196,9.643,stone);
 p.box(x-.138,y+.48,-147.336,.059,.046,9.643,steel);
 for(let i=0;i<9;i++){
  const z=-142.849-i*1.116;
  p.box(x+.084,y+1.055,z,.094,3.137,.964,i%2?'#707f89':'#687581');
  p.box(x-.107,y+1.502,z,.072,2.172,.065,dark);
 }
 const shell=-300.495;
 p.box(-300.319,y+1.108,-150.966,.699,2.861,2.517,cast);
 // Two fare panels facing the public ramp and a glass side counter.
 for(let i=0;i<2;i++){
  const z=-150.354-i*.935;
  p.box(-300.703,y+.607,z,.198,1.466,.883,steel);
  p.box(-300.802,y+.686,z,.09,1.198,.719,dark);
  p.panel(-300.851,y+.88,z,.408,.586,'screen','#fff',-Math.PI/2);
  p.box(-300.864,y+.414,z,.062,.091,.296,trim);
  p.box(-300.879,y+.424,z,.043,.041,.237,dark);
 }
 p.panel(-300.692,y+1.779,-150.813,1.933,.537,'tickets','#fff',-Math.PI/2);
 p.box(shell,y+1.248,-152.218,.914,2.693,.204,cast);
 p.box(shell,y+1.611,-152.333,.746,1.033,.087,'#526978');
 p.box(shell,y+1.582,-152.381,.72,.025,.011,steel);
 p.box(shell,y+1.099,-152.417,.91,.085,.296,trim);
 p.box(shell,y+.061,-152.37,.86,.113,.109,dark);
 // The beam above the transom steps up to meet the P2 canopy.
 p.box(-302.63,y+2.89,-152.21,5.56,.527,.226,cast);
 p.box(-302.63,y+2.605,-152.293,5.492,.049,.264,steel);
 p.box(-302.63,y+3.18,-152.215,5.523,.168,1.034,dark);
 for(const x of [-304.698,-301.269]){
  p.box(x,y+2.662,-152.602,.071,.673,.082,dark);
  p.box(x,y+2.466,-152.62,.208,.116,.234,trim);
  p.box(x,y+2.446,-152.752,.123,.069,.043,dark);
 }
}

function kiosk(p,spec){
 const y=spec.gate.rampFoot[1],z=-142.208;
 // The shutter sits over a raised granite plinth. Wrap it around the
 // track face and drop it into the verge below the original shop floor.
 p.box(-307.568,y-.023,-137.266,3.82,.981,9.904,stone);
 p.box(-307.568,y+.452,-137.262,3.858,.062,9.922,steel);
 p.box(-307.578,y+2.799,-137.273,3.93,.299,9.993,'#465663');
 const x=-309.50;
 for(let i=0;i<8;i++){
  const v=-132.961-i*1.174;
  p.box(x,y+1.57,v,.088,2.158,1.166,i%2?'#576878':'#526370');
  if(i>0&&i<7&&i%3!==0){
   p.box(x-.06,y+1.709,v,.088,.601,.99,cast);
   p.panel(x-.107,y+1.719,v,.909,.522,'damper','#b2c4cb',-Math.PI/2);
  }
 }
 for(const v of [-134.078,-140.457]){
  p.box(x-.094,y+.879,v,.126,2.693,.113,steel);
  for(const h of [.43,1.865])p.box(x-.097,y+h,v,.157,.068,.177,dark);
 }
 p.box(-307.572,y+1.611,z,3.717,2.248,.069,cast);
 for(const u of [-308.892,-308.033,-307.174,-306.315]){
  p.box(u,y+1.537,z-.046,.851,2.103,.048,'#586977');
 }
 p.box(-306.418,y+1.368,z-.094,1.022,2.044,.115,steel);
 p.box(-306.418,y+1.352,z-.156,.89,1.925,.053,cast);
 p.box(-306.746,y+1.273,z-.232,.037,.271,.087,trim);
 p.panel(-306.421,y+1.951,z-.191,.629,.286,'damper','#fff',Math.PI);
 for(const h of [.681,1.513,2.374])p.box(-307.67,y+h,z-.087,1.608,.038,.073,steel);
 p.box(-308.194,y+1.492,z-.203,.817,1.279,.278,trim);
 p.panel(-308.194,y+1.838,z-.351,.681,.345,'damper','#e8eef2',Math.PI);
 p.box(-308.194,y+1.337,z-.353,.026,.371,.024,dark);
 p.box(-307.429,y+1.684,z-.094,.268,.454,.152,red);
 p.panel(-307.429,y+1.689,z-.179,.223,.325,'intercom','#fff',Math.PI);
 for(const u of [-308.317,-307.981])p.box(u,y+.662,z-.184,.071,.498,.088,steel);
}

function platformReturn(p,spec){
 const y=spec.platformFloor,a=-152.422,b=-142.172;
 const level=z=>y-(z-a)*.0608;
 const at=(x,z,h=0)=>[x,level(z)+h,z];
 const edge=-309.444;
 const bottom=spec.railTop-.495;
 const inner=z=>-305.86-.012*(z-a);
 // Inclined service-side paving behind the kiosk. It is separated from
 // the public passage by the existing poster case and ramp parapet.
 for(let i=0;i<8;i++){
  const z=a+i*(b-a)/8,k=z+(b-a)/8;
  p.quad(at(edge,k),at(inner(k),k),at(inner(z),z),at(edge,z),'#aaa498','pavers',.71,.83);
  p.quad([edge,bottom,z],[edge,bottom,k],at(edge,k),at(edge,z),stone,'paper',.48,.91);
  p.quad(at(inner(z),z),at(inner(k),k),[inner(k),bottom,k],[inner(z),bottom,z],stone);
 }
 const x=-309.311;
 p.quad(at(edge,a),at(edge,b),at(edge,b,.645),at(edge,a,.645),stone);
 for(const h of [.615,.91,1.239])p.beam(at(x,a,h),at(x,b,h),.038,dark);
 for(let j=0;j<=24;j++){
  const z=a+(b-a)*j/24;
  p.box(x,level(z)+.638,z,.054,1.201,.049,cast);
 }
 p.beam(at(edge,a,.669),at(edge,b,.669),.105,steel);
 // Small planting bed beside the back door. Darken the inner core and
 // attach each clipped leaf cluster to a stem in the same static mesh.
 p.box(-308.53,level(-143.62)+.134,-143.62,.912,.411,1.402,stone);
 p.box(-308.53,level(-143.62)+.332,-143.62,.78,.069,1.264,'#544738');
 for(let k=0;k<3;k++)shrub(p,-308.54,level(-143.62)+.328,-144.039+.414*k,.966+.239*(k%2));
}
function shrub(p,x,y,z,h){
 p.beam([x,y,z],[x,y+h*.82,z],.046,'#554030');
 const colors=['#718244','#577441','#486d42','#728c4a','#4a683b'];
 for(let i=0;i<44;i++){
  const a=i*2.399,u=.18+.79*i/44;
  const at=(d,t,v)=>[x+Math.cos(a)*d-Math.sin(a)*t,y+h*u+v,z+Math.sin(a)*d+Math.cos(a)*t];
  const r=.24+.097*Math.sin(i*3.791);
  p.quad(at(.037,-.055,-.18),at(r+.032,-.141,.04),at(r,.041,.194),at(.041,.088,-.024),colors[i%5],'paper',.39,1.25);
 }
}
function porch(p,spec,colliders,surfaces){
 const y=spec.publicExit.position[1],floor=spec.gate.rampFoot[1];
 for(let i=0;i<6;i++)for(const x of [-304.062,-301.071])p.lens(x,y+3.133,-149.995+i*2.7,.064);
 // The asymmetrical folded roof is visible over the crossing. Above the
 // shop a taller return carries the diagonal joints around the corner.
 const x0=-309.52,x1=-299.79,z=-132.171;
 const h=x=>y+3.604+(x1-x)*.119;
 const face=(x,k=0)=>[x,h(x),z+k];
 p.quad([x0,y+3.523,z],[x1,y+3.523,z],face(x1),face(x0),'#435663');
 p.quad(face(x0),face(x1),[x1,y+3.549,-137.24],[x0,y+3.543,-137.24],'#455461');
 p.quad([x0,y+2.644,z],[x0,y+2.644,-137.24],[x0,y+3.543,-137.24],face(x0),cast);
 p.quad([x1,y+3.523,-137.24],[x1,y+3.523,z],face(x1),[x1,y+3.549,-137.24],cast);
 for(let i=0;i<8;i++){
  const x=x0+i*(x1-x0)/8;
  p.beam(face(x,-.001),[x+.81,y+3.543,z+.009],.012,dark);
 }
 p.beam(face(x0),[x0+.928,y+2.659,z+.013],.016,dark);
 p.beam(face(x0),face(x1),.027,steel);
 p.box(x0+.221,y+1.326,z-.024,.556,2.861,.099,'#425563');
 for(const k of [.139,1.478])p.beam([x0,y+k+.667,z+.036],[x0+.498,y+k,z+.036],.013,dark);
 // Low paired steps and a plated handrail beside the through ramp.
 const cx=-301.519;
 for(let i=0;i<3;i++){
  const top=floor+.118*(i+1),v=-132.526-.383*i;
  p.box(cx,(top+floor-.211)/2,v,1.158,top-floor+.211,.383,stone);
  p.box(cx,top-.012,v+.164,1.158,.025,.063,steel);
 }
 p.box(cx,floor+.157,-134.977,1.182,.393,3.033,'#afa99d');
 p.box(cx,floor+.362,-133.82,1.12,.012,.356,'#cca239');
 for(const x of [cx-.589,cx+.589]){
  for(const dz of [0,1.092,2.564,3.854]){
   const H=.113+Math.min(.272,.249*dz);
   p.box(x,floor+H+.382,-132.537-dz,.069,.82,.069,dark);
  }
  for(const height of [.687,.945]){
   const knee=[x,floor+height+.291,-133.629];
   p.beam([x,floor+height,-132.43],knee,.037,steel,6);
   p.beam(knee,[x,knee[1],-136.433],.037,steel,6);
  }
 }
 for(const [x,v,h]of [[-301.414,-137.283,.944],[-301.441,-137.873,1.44],[-301.453,-138.4,1.14]])shrub(p,x,y+.331,v,h);
 p.box(-301.45,y+.142,-137.854,.732,.42,1.831,stone);
 p.box(-301.45,y+.324,-137.854,.619,.088,1.722,'#50433c');
 // Small wayfinding pylon on the paved corner, away from both ramps.
 const u=-307.045,v=-131.371,b=surfaces.height(u,v),yaw=-.239;
 p.box(u,b+.833,v,.527,1.914,.168,cast,yaw);
 p.box(u,b+.944,v+.08,.475,1.621,.056,dark,yaw);
 const line=(d,w,h,tint)=>p.box(u-.026,b+d,v+.112,w,h,.031,tint,yaw);
 line(1.238,.428,.034,steel);
 p.panel(u-.033,b+1.546,v+.136,.423,.152,'platform','#fff',yaw);
 p.panel(u-.033,b+1.354,v+.136,.43,.108,'direction','#fff',yaw);
 for(let i=0;i<3;i++){
  p.box(u-.026,b+.96-i*.292,v+.117,.409,.204,.019,i===0?'#285d71':'#536570',yaw);
  line(.987-i*.292,.336,.028,trim);line(.928-i*.292,.223,.018,trim);
 }
 colliders.push({type:'box',args:[u,v,.265,.119,yaw,b-.18,b+1.8,'keihan-info']});
}
export function finishEastGate(p,spec,colliders,surfaces){
 porch(p,spec,colliders,surfaces);
 ticketOffice(p,spec.platformFloor);
 kiosk(p,spec);platformReturn(p,spec);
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
