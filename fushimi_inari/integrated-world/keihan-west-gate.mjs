// Separate platform 1 gate for northbound trains. The entrance is registered
// on node 8818048774. The street footway supplies its height, not a new spawn.
const red='#c23722',clad='#62707c',ink='#27323b',aluminium='#9da5a6',base='#c1bbb0';
const x0=-323.32,x1=-319.14,front=-139.105,rear=-153.76,center=(x0+x1)/2;
const upper=-152.12;
function signFace(p,ceiling){
 const h=ceiling(front),z=front+.072;
 const top=x=>h+.602+.168*(x1-x);
 const a=[x0,h,z],b=[x1,h,z],c=[x1,top(x1),z],d=[x0,top(x0),z];
 p.quad(a,b,c,d,clad,'paper',.8,1.13);
 // Folded diagonal seams running through the faceted zinc envelope.
 const corner=(x,y)=>[x,y,z+.009];
 for(const [x,k]of [[x0,x0+.87],[x0+1.7,x0+.87],[x0+1.7,x0+2.34],[x0+3,x0+2.34],[x0+3,x0+3.65],[x1,x0+3.65]]){
  p.beam(corner(x,top(x)),corner(k,h),.009,'#424e5c');
 }
 p.beam(a,b,.026,ink);p.beam(c,d,.026,'#8195a0');
 p.panel(center+.09,h+.377,z+.031,3.16,.498,'fascia');
 p.box(x0+.269,h-1.64,z-.201,.537,3.23,.389,clad);
 for(let i=0;i<2;i++){
  p.beam([x0,h-i*1.59,z+.002],[x0+.53,h-i*1.59-.81,z+.002],.011,'#3d4956');
 }
}

function canopy(p,floor,ceiling){
 const point=(x,h,z)=>[x,ceiling(z)+h,z];
 const cap=x=>.602+.168*(x1-x);
 for(const side of [x0,x1]){
  const top=cap(side);
  p.quad(point(side,0,rear),point(side,0,front+.072),point(side,top,front+.072),point(side,top,rear),clad);
  for(let z=front-1.33;z>rear;z-=1.34)p.beam(point(side,0,z),point(side,top,z),.014,'#475663');
  for(const h of [0,top])p.beam(point(side,h,rear),point(side,h,front+.072),.045,ink);
 }
 p.quad(point(x0,cap(x0),front+.072),point(x1,cap(x1),front+.072),point(x1,cap(x1),rear),point(x0,cap(x0),rear),clad);
 p.quad(point(x0,0,rear),point(x1,0,rear),point(x1,cap(x1),rear),point(x0,cap(x0),rear),ink);
 const pitch=(front-rear)/7;
 for(let i=0;i<7;i++){
  const a=front-i*pitch,b=a-pitch;
  for(let j=0;j<3;j++){
   const x=x0+(x1-x0)*j/3,w=(x1-x0)/3;
   p.quad(point(x,0,b),point(x+w,0,b),point(x+w,0,a+.001),point(x,0,a+.001),'#f4e4d9','cedar',.81,.84);
  }
  for(const x of [center-.79,center+.9]){
   const z=(a+b)/2;
   p.beam(point(x,-.044,z),point(x,.02,z),.118,ink,8);
   p.lens(x,ceiling(z)-.054,z,.091);
  }
 }
 for(let i=0;i<=11;i++){
  const z=front-.137-i*1.30;
  for(const x of [x1-.146,x0+.631]){
   const y=floor(z);
   p.beam([x,y,z],point(x,.012,z),.087,red,8);
   p.beam([x,y,z],[x,y+.09,z],.107,ink,8);
  }
 }
 signFace(p,ceiling);
}

// The west return has the dark locker bank and a slatted transom seen
// from Inari-shinmichi, before the entrance comes into view.
function returnWall(p,floor,ceiling){
 const y=floor(front),x=x0-.12;
 p.box(x,y+1.039,-141.884,.459,2.093,5.26,ink);
 p.box(x0-.037,y+.106,-141.897,.73,.47,5.27,'#4d535a');
 for(let i=0;i<2;i++){
  const z=-140.816-i*2.14;
  p.panel(x-.236,y+1.125,z,2.118,1.844,'locker','#cecdd2',-Math.PI/2);
  p.box(x-.249,y+2.136,z,.41,.13,2.18,clad);
 }
 for(const z of [-139.381,-144.218,-147.838,-151.453]){
  const top=ceiling(z);
  p.box(x,floor(z)+1.466,z,.159,3.15,.143,red);
  const span=Math.max(0,Math.min(3.592,z-rear)),a=z-span/2;
  p.box(x-.005,top-.414,a,.118,.968,span,'#243b3c');
  for(let i=.12;i<span;i+=.145)p.box(x-.078,top-.414,z-i,.052,.911,.047,'#375854');
  for(const h of [-.884,.047])p.beam([x-.092,top+h,z],[x-.092,ceiling(z-span)+h,z-span],.052,red);
 }
 p.box(x-.151,y+2.734,-141.551,.10,.628,2.548,red);
 p.panel(x-.209,y+2.734,-141.551,2.429,.455,'platform','#fff',-Math.PI/2);
 // An inner handrail and display rail break up the opposite wall of the
 // slope. Their projection is confined to the outer column line.
 for(let i=0;i<3;i++){
  const z=-141.318-i*2.612,h=floor(z)+1.613;
  p.box(x0+.117,h,z,.067,.604,2.343,ink);
  p.panel(x0+.157,h,z,2.261,.467,i===1?'direction':'platform','#fff',Math.PI/2);
 }
}
function hall(p,floor,ceiling){
 const post=x=>[x,floor(front),front];
 // Rise to the existing platform datum. Retain the inclined slab along its
 // exposed track side so no daylight leaks below the sloping railings.
 for(const [a,b]of [[front,upper],[upper,rear]]){
  const at=(x,z)=>[x,floor(z),z];
  p.quad([x1,29.23,a],[x1,29.23,b],at(x1,b),at(x1,a),base,'paper',.33,.81);
  p.quad([x0,29.23,b],[x0,29.23,a],[x0,ceiling(a),a],[x0,ceiling(b),b],clad,'paper',.53,1);
  p.quad(at(x0+.078,a),at(x0+.078,b),[x0+.078,ceiling(b),b],[x0+.078,ceiling(a),a],'#40474e');
  const n=Math.ceil((a-b)/1.44);
  for(let i=0;i<n;i++){
   const l=a+(b-a)*i/n,r=l+(b-a)/n;
   const light=i||a!==front?.85:1;
   p.quad(at(x0,l),at(x1,l),at(x1,r),at(x0,r),'#d7d1c8','floor',light,.8);
  }
 }
 p.quad([x0,29.21,front],[x1,29.21,front],post(x1),post(x0),base);
 for(const x of [x0+.715,x1-.382]){
  for(const k of [.04,.31,.89])p.beam([x,floor(front)+k,front],[x,floor(upper)+k,upper],k===.89?.044:.025,k===.31?ink:aluminium,6);
  for(let z=front-.122;z>=upper;z-=.875)p.box(x,floor(z)+.46,z,.051,.92,.053,ink);
 }
 const y=floor(upper);
 // Shadowed ticket recess, ticket machines, sliding leaves and IC readers.
 p.box(x0+.417,y+1.37,-150.551,.746,2.94,4.126,ink);
 p.panel(x0+.796,y+1.968,-150.284,1.723,.48,'tickets','#fff',Math.PI/2);
 for(const z of [-149.796,-150.736]){
  p.box(x0+.823,y+.511,z,.18,1.60,.812,aluminium);
  p.box(x0+.914,y+.738,z,.029,.948,.679,'#46535c');
  p.panel(x0+.933,y+.837,z,.396,.54,'screen','#fff',Math.PI/2);
  p.box(x0+.942,y+.41,z,.03,.086,.419,ink);
 }
 for(const x of [-322.25,-321.01,-319.773]){
  p.box(x,y+.435,-152.39,.364,.89,1.42,aluminium);
  p.box(x,y+.904,-152.39,.39,.069,1.43,ink);
  p.box(x,y+.955,-151.997,.214,.044,.217,'#458d76');
  p.box(x,y+.55,-151.669,.267,.227,.033,ink);
  p.box(x,y+.58,-151.643,.075,.059,.024,'#a5cb6b');
  if(x< -320)p.box(x+.618,y+.58,-151.895,.858,.498,.054,'#bd5333');
 }
 p.box(center+.114,y+2.422,-152.4,3.14,.54,.11,ink);
 p.panel(center+.114,y+2.422,-152.337,3.027,.477,'direction');
 p.box(-322.61,y+1.016,-156.5,.741,2.077,2.16,ink);
 p.panel(-322.232,y+1.01,-156.5,2.095,1.97,'locker','#fff',Math.PI/2);
 p.box(-320.927,y+3.215,-154.037,4.744,.2,.69,ink);
 p.box(-317.69,y+.493,-153.794,2.71,1.032,.141,base);
 for(let i=0;i<12;i++)p.box(-318.968+i*.225,y+1.213,-153.794,.041,.438,.045,ink);
 p.box(-317.69,y+1.437,-153.794,2.71,.066,.068,ink);
}

export function buildWestGate(p,spec,features,surfaces,colliders){
 const entry=features.paths?.find(v=>v.id==='way/952687114')?.points?.at(-1);
 if(!entry||Math.abs(entry[0]+320.963)>.12||Math.abs(front-entry[2])>.03)return null;
 const y=surfaces.height(entry[0],front),rise=spec.platformFloor-y;
 if(!(rise>0&&rise<1.65))return null;
 const floor=z=>y+rise*Math.min(1,(front-z)/(front-upper));
 const ceiling=z=>y+3.051+(front-z)*(rise+.079)/(front-rear);
 hall(p,floor,ceiling);canopy(p,floor,ceiling);returnWall(p,floor,ceiling);
 const collider=(x,z,w,d,tag)=>colliders.push({type:'box',args:[x,z,w/2,d/2,0,y-.1,spec.platformFloor+2,tag]});
 for(const x of [x0+.715,x1-.382])collider(x,(front+upper)/2,.11,front-upper,'keihan-west-rail');
 collider(center,-151.899,4.14,.431,'keihan-west-gate');
 collider(x0+.823,-150.55,.24,4.18,'keihan-west-tickets');
 // Only the indicated street approach is public. No connection across
 // the tracks to the arrival train or shortcut through these closed gates.
 return (x,z)=>x>x0+.715&&x<x1-.382&&z<=front+.004&&z>=-151.68?floor(z):null;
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
