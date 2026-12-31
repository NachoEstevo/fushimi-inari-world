import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {shallows} from './kyoto-river-shore.mjs';

// Swept sections along the breast, folded wings and neck. Feather tips
// taper to a point and the darker half of each body lies in the water.
function plumage(p,at,sections,ink){
 const rim=([x,y,w,h],i)=>at(x,y+h*Math.sin(i*Math.PI/3),w*Math.cos(i*Math.PI/3));
 for(let k=1;k<sections.length;k++){
  const a=sections[k-1],b=sections[k];
  for(let j=0;j<6;j++){
   if(!a[2])p.tri(at(a[0],a[1]),rim(b,j),rim(b,j+1),ink);
   else if(!b[2])p.tri(rim(a,j),at(b[0],b[1]),rim(a,j+1),ink);
   else p.quad(rim(a,j),rim(b,j),rim(b,j+1),rim(a,j+1),ink);
  }
 }
}

const level=z=>28.2-(z+2466)*.0034;

// A single great egret fishing next to the downstream gravel shelf.
export function egret(p,[x,z]=shallows,water=level){
 const y=water(z);
 const at=(u,h,v=0)=>[x-.54*u-.842*v,y+h,z+.842*u-.54*v];
 const ink='#f2f2e8',leg='#373b32';
 for(const d of [-1,1]){
  const knee=at(-.047,.224,d*.046);
  p.beam(at(.048*d,-.08,d*.063),knee,.012,leg);
  p.beam(knee,at(.034,.476,d*.041),.017,leg);
 }
 plumage(p,at,[[-.364,.57],[-.228,.523,.091,.089],[.026,.472,.124,.145],[.167,.51,.087,.081],[.225,.544]],ink);
 for(const d of [-1,1]){
  p.tri(at(-.375,.523,d*.041),at(-.021,.587,d*.122),at(.059,.449,d*.127),'#c9dbdc');
  p.tri(at(-.346,.562,d*.053),at(.091,.545,d*.121),at(.01,.618,d*.072),'#f7f5ed');
 }
 const neck=[[.119,.483,.06],[.194,.569,.048],[.165,.654,.04],[.093,.721,.036],[.095,.801,.034],[.155,.855,.036]];
 for(let i=1;i<neck.length;i++){
  const [a,b,r]=neck[i-1],[u,v]=neck[i];
  p.beam(at(a,b),at(u,v),r,ink,6);
 }
 plumage(p,at,[[.078,.842],[.145,.862,.041,.056],[.195,.86,.041,.048],[.235,.84]],ink);
 for(const d of [-1,1]){
  p.tri(at(.206,.873,d*.021),at(.195,.827,d*.031),at(.392,.794),'#eab649');
  p.tri(at(.189,.876,d*.041),at(.169,.867,d*.042),at(.181,.854,d*.044),'#242d32');
  p.tri(at(.056,.878,d*.012),at(.12,.891,d*.019),at(.139,.916,d*.025),ink);
 }
 for(let i=0;i<14;i++){
  const q=(j,r)=>at(r*Math.cos(.45*j),.009,r*Math.sin(.45*j));
  if(i%5)p.quad(q(i,.26),q(i+.82,.26),q(i+.83,.284),q(i,.28),'#839b8c');
 }
}

function duck(p,u,v,scale,male){
 const at=(x,y,z=0)=>[u+x*scale,y*scale,v+z*scale];
 const bill=male?'#e8ad42':'#a86c3d';
 plumage(p,at,[[-.336,.135],[-.169,.066,.104,.094],[.072,.074,.112,.123],[.191,.094,.081,.087],[.233,.083]],male?'#b4b1a1':'#9d7b56');
 plumage(p,at,[[.071,.088],[.132,.144,.076,.08],[.173,.184,.05,.051],[.203,.152]],male?'#804732':'#b39471');
 plumage(p,at,[[.098,.217],[.151,.244,.055,.07],[.21,.244,.051,.063],[.254,.228]],male?'#1c5f4a':'#896444');
 for(const d of [-1,1]){
  p.tri(at(-.265,.124,d*.069),at(.087,.162,d*.097),at(-.056,.077,d*.125),male?'#6a716a':'#695138');
  p.tri(at(-.203,.115,d*.092),at(-.064,.121,d*.118),at(-.104,.093,d*.119),'#364d7c');
  p.tri(at(.205,.237,d*.032),at(.326,.206),at(.203,.208,d*.038),bill);
  p.tri(at(.213,.251,d*.054),at(.19,.263,d*.056),at(.199,.241,d*.055),'#1d2521');
  // An interrupted V of reflected sky at the waterline.
  p.quad(at(.168,.013,d*.109),at(-.255,.014,d*.208),at(-.268,.014,d*.23),at(.196,.013,d*.106),'#8bada6');
  p.tri(at(-.341,.014,d*.236),at(-.4,.014,d*.283),at(-.734,.014,d*.317),'#688e8d');
 }
}

// Keep a family on a single slow oval inside the channel. No skinned
// rigs, vertex uploads or separate ripple draw. The camera cannot push
// the birds around and an inactive tab never accumulates animation time.
export function riverFlock(group,material,{x=-478.8,z:centre=-2436.4,water=level}={}){
 const p=railParts(cityUV);
 duck(p,.79,.08,1.08,true);
 duck(p,-.26,-.36,1.01,false);
 duck(p,-.93,.19,.91,false);
 const mesh=p.flush(group,material,'Kyoto · Kamo ducks');
 mesh.castShadow=false;mesh.visible=false;
 let clock=0,previous;
 function pose(){
  const a=1.91+clock*.093,dx=Math.cos(a),dz=Math.sin(a);
  const z=centre-4.03*dx;
  mesh.position.set(x+4.31*dz,water(z)+.003*Math.sin(clock*2.4),z);
  mesh.rotation.y=Math.atan2(-4.03*dz,4.31*dx);
 }
 pose();
 return function animate(camera,time,options){
  const eye=camera.position;
  const close=(eye.x-x)**2+(eye.y-water(centre))**2+(eye.z-centre)**2<(mesh.visible?88:80)**2;
  mesh.visible=close&&options?.light!=='night';
  if(!mesh.visible||options?.blocked||options?.reducedMotion){
   previous=undefined;return;
  }
  if(previous!==undefined){
   clock+=Math.max(0,Math.min(.1,time-previous));
   pose();
  }
  previous=time;
 };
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
