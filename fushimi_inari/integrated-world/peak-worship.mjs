import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {prefersReducedMotion} from './walk-settings.mjs';
import {offeringTable} from './shrine-offering-set.mjs';

// A section is [height, radius, tint of the band above it]. Only exposed
// bands are drawn, whether on a jar, the collar of a post or a tied tassel.
export function turnedBands(face,x,z,profile,n=10){
 const ring=([y,r],i)=>[x+r*Math.sin(i*2*Math.PI/n),y,z+r*Math.cos(i*2*Math.PI/n)];
 for(let j=1;j<profile.length;j++){
  const a=profile[j-1],b=profile[j];
  for(let i=0;i<n;i++){
   const verts=[ring(a,i),ring(a,i+1),ring(b,i+1)];
   if(b[1])verts.push(ring(b,i));
   face(verts,a[2],i%2?.96:1);
  }
 }
}

// The shrine's registered bounding box completely encloses its suzu.
// Keep the same journal target, forward E to its existing bell animation,
// and use the original sound-only action for reduced motion.
export function connectPeakBell(canopy,bell,rope){
 const shrine=canopy.userData.interactable;
 const data=bell.userData.interactable,action=data?.actions?.[0];
 if(!action?.run||!shrine?.onTrigger||data.title!=='Suzu · shrine bell'||rope.userData.interactable?.title!==data.title)return false;
 const sound=shrine.onTrigger;
 const ring=()=>{
  if(!prefersReducedMotion())return action.run();
  sound();return 'The bell rings gently.';
 };
 shrine.prompt=action.label;
 for(const target of [shrine,data,rope.userData.interactable])target.directAction=ring;
 return true;
}

function bellKnot(rope,materials,summit){
 // Geometry is parented to the original moving rope. The white binding,
 // panels of coloured cloth and loose fibres share its one moving frame.
 const knot=precinctPanels();
 const tint=summit?0xb99863:0xb13b35;
 const ring=(i,y,r)=>[Math.sin(i*Math.PI/6)*r,y,Math.cos(i*Math.PI/6)*r];
 for(let i=0;i<12;i++){
  const c=summit?(i%2?0xaa844f:0xddbd83):[0xa42d2e,0x4b8752,0xdda33d,0x603a78][Math.floor(i/3)];
  knot.face([ring(i,-.74,.121),ring(i+1,-.74,.121),ring(i+1,-.42,.092),ring(i,-.42,.092)],c);
  knot.face([ring(i,-.815,.125),ring(i+1,-.812,.103),ring(i+1,-.733,.104),ring(i,-.733,.102)],i%2?0xb39362:0xd2bf93);
  if(!summit)knot.face([ring(i,-.03,.082),ring(i+1,-.03,.082),ring(i+1,.604,.076),ring(i,.604,.076)],i%3?0xc03231:0x2d9555);
 }
 turnedBands(knot.face,0,0,[[-.45,.099,tint],[-.402,.091,0xede7cf],[-.222,.09,0xb79463],[-.193,.087]],12);
 if(summit){
  for(let j=0;j<32;j++)for(let i=0;i<8;i++){
   const p=(u,v)=>{
    // Keep the quad diagonal on the short helix. A long chord cuts
    // through the moving cylinder and flickers at eye level.
    const a=u*Math.PI/4-.61*v,r=.087-.00055*v;
    return [r*Math.sin(a),-.268+v*.029,r*Math.cos(a)];
   };
   knot.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],i%2?0xcda177:0x977651);
  }
 }
 rope.material.color.set(0xdabf92);rope.material.map=null;
 knot.finish(rope,materials,'Suzu · bound cloth and tassel');
}

function offeringFurniture({face,box},{summit,w,d}){
 const light=0xb88b62,wood=0x926746,dark=0x4f3529;
 const mid=d*.32,top=summit?.685:.565;
 box(0,top*.50,mid,1.31,top-.117,.671,wood);
 for(const side of [-1,1]){
  box(side*.498,top*.5,mid+.358,.073,top*.76,.036,0x513928);
  for(const row of [-1,1])box(side*.611,top*.5+row*(top*.5-.114),mid+.407,.145,.047,.018,0x403c36);
 }
 for(const s of [-1,1]){
  box(s*.654,top*.5,mid,.103,top,.73,dark);
  box(0,.083,mid+s*.356,1.317,.108,.077,dark);
  box(0,top-.065,mid+s*.365,1.46,.131,.082,light);
  box(0,.5*top,mid+s*.339,1.187,.049,.017,0xa47751);
 }
 box(0,top-.057,mid,1.211,.017,.678,0x302923);
 for(let i=-3;i<=3;i++)box(0,top-.014,mid+i*.09,1.243,.057,.037,i%2?light:wood);
 for(const s of [-1,1]){
  const x=s*w*.28;
  box(x,.775,-.15,1.095,.093,.642,dark);
  box(x,.847,-.15,1.147,.063,.666,light);
  box(x,.193,-.15,1.053,.089,.56,wood);
  for(const k of [-1,1]){
   box(x+k*.45,.384,-.15,.11,.768,.488,wood);
   box(x+k*.45,.683,-.15,.17,.096,.533,light);
  }
  // A matched pair of white-glazed flasks, with tied vermilion cords.
  // A shallow, footed dish in between holds a small mound of rice.
  for(const i of [-1,1]){
   const u=x+i*.309;
   turnedBands(face,u,-.14,[[.878,.058,0xbfae89],[.893,.061,0xe5dbc0],[.931,.078,0xfbf3da],
    [1.02,.077,0xfff9e8],[1.074,.033,0xcf3921],[1.094,.033,0xecdfc8],
    [1.128,.031,0xe0b673],[1.143,.042,0xfff9df],[1.147,.032,0x624632],[1.135,0]],8);
   for(const sign of [-1,1]){
    const t=u+sign*.044;
    face([[u,1.09,-.105],[u,1.071,-.096],[t,1.02,-.07],[t+sign*.021,1.029,-.072]],0xc0261d);
   }
  }
  turnedBands(face,x,-.107,[[.878,.076,0xb66836],[.901,.063,0xe6c08c],[.949,.132,0x923628],
   [.964,.132,0xffd984],[.968,.117,0xffeed5],[.979,.098,0xffffef],[1.045,.038,0xfff6df],[1.058,0]],10);
  offeringTable(face,x,.8785,-.15,.52,.29,(s+1)/2+(summit?2:0));
 }
}

function candleHoods({face,box},{w,d}){
 for(const side of [-1,1]){
  const x=w*.58*side,z=d*.25;
  box(x,1.634,z+.415,1.504,.049,.077,0x695950);
  for(const sign of [-1,1]){
   const p=(u,v,y)=>[x+sign*u,y,z+v];
   face([p(0,-.444,1.949),p(0,.444,1.949),p(.798,.444,1.702),p(.798,-.444,1.702)],0x514c4a);
   for(const k of [-1,1]){
    face([p(0,k*.403,1.928),p(.78,k*.403,1.685),p(0,k*.403,1.685)],0x393435);
    face([p(0,k*.446,1.949),p(.798,k*.446,1.702),p(.798,k*.446,1.658),p(0,k*.446,1.901)],0x756962);
   }
   box(x+sign*.537,1.145,z+.335,.039,.754,.055,0x393537);
   box(x,1.008+sign*.142,z+.344,1.078,.029,.091,0x61544f);
  }
  box(x,1.957,z,.113,.066,.937,0x4d4643);
 }
}

function summitStraw(panels,details){
 const rope=details.getObjectByName('Shimenawa'),tassels=details.getObjectByName('Seven straw tassels');
 if(!rope||!tassels)return;
 // The seven conical proxies are replaced by bound sheaves with irregular
 // tips. Preserve the parent and mounts needed by the summit details module.
 rope.visible=tassels.visible=false;
 const {face}=panels;
 const height=t=>3.643-.089*Math.sin(Math.PI*t);
 for(let j=0;j<42;j++){
  const p=(n,k)=>{
   const t=n/42,a=k*Math.PI/4+n*.68;
   return [(t-.5)*4.61,height(t)+Math.cos(a)*.077,1.788+Math.sin(a)*.077];
  };
  for(let k=0;k<8;k++)face([p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1)],k%2?0xd3ae6b:0xa9834e);
 }
 for(let j=-3;j<=3;j++){
  const x=j*.579,y=height(.5+x/4.61)+.015;
  turnedBands(face,x,1.788,[[y-.188,.031,0xc7a971],[y,.026]],6);
  for(let k=0;k<14;k++){
   const a=k*Math.PI/7;
   const p=(r,h,w)=>[x+r*Math.cos(a)+w*Math.sin(a),y-h,1.788+r*Math.sin(a)-w*Math.cos(a)];
   const l=.524+.023*Math.cos(7*j+3*k);
   face([p(.024,.144,-.009),p(.024,.144,.009),p(.191,l,.048),p(.192,l,-.048)],k%3?0xe6c582:0xc49e67);
  }
 }
}

export function peakWorship(panels,spec,canopy,materials,rope){
 offeringFurniture(panels,spec);
 candleHoods(panels,spec);
 bellKnot(rope,materials,spec.summit);
 const details=canopy.getObjectByName('Ichinomine reference details');
 if(spec.summit&&details){
  summitStraw(panels,details);
  panels.box(0,3.053,1.531,4.646,.076,.094,0x4c392f);
  for(let j=-8;j<=8;j++)panels.box(j*.249,3.017,1.576,.058,.08,.041,0x7e3024);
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
