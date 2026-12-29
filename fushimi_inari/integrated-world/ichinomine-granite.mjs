import * as THREE from 'three';

// The treads and side paving retain their quarter-metre projection. The
// larger dressed blocks use the same grain field at a coarser scale.
function metricGranite(geometry,tiles){
 const {position:p,normal:n}=geometry.attributes;
 const uv=geometry.attributes.uv??new THREE.BufferAttribute(new Float32Array(2*p.count),2);
 for(let i=0;i<p.count;i++){
  const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
  if(ny>=nx&&ny>=nz)uv.setXY(i,p.getX(i)*tiles,p.getZ(i)*tiles);
  else if(nx>=ny&&nx>=nz)uv.setXY(i,p.getZ(i)*tiles,p.getY(i)*tiles);
  else uv.setXY(i,p.getX(i)*tiles,p.getY(i)*tiles);
 }
 geometry.setAttribute('uv',uv);
 return geometry;
}

// Profile courses are [height, half width, half depth, mineral brightness].
// Keep the corners hard. Contact darkening is baked into the exposed faces.
export function graniteFaces(originY=0){
 const positions=[],colors=[],color=new THREE.Color();
 function face(vertices,tint){
  color.setHex(tint);
  for(const i of vertices.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const [x,y,z,light=1]=vertices[i];
   positions.push(x,y-originY,z);
   colors.push(color.r*light,color.g*light,color.b*light);
  }
 }
 function profile(rows,tint,x=0,z=0,bottom=false){
  let lower;
  for(const [y,w,d,l] of rows){
   const ring=[[x-w,y,z+d,l],[x+w,y,z+d,l],[x+w,y,z-d,l],[x-w,y,z-d,l]];
   if(lower)for(let i=0;i<4;i++){
    const j=(i+1)%4;
    face([lower[i],lower[j],ring[j],ring[i]],tint);
   }
   else if(bottom)face([...ring].reverse(),tint);
   lower=ring;
  }
  face(lower,tint);
 }
 function finish(tiles=1.5){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return metricGranite(geometry,tiles);
 }
 return {face,profile,finish};
}

// Frontal run in https://cdn.japan-travel-note.com/images/00523/35.jpg
// The joints shift inward on the upper courses. Keep the six .17 m rises
// and .36 m pitch of the authored stair. Joint offsets and wear are inferred.
const joints=[[.026],[.042],[-.34,.52],[-.72,.71],[-.66,.65],[-.91,.58]];
export function graniteTread(index,halfWidth=2.4){
 const {face,finish}=graniteFaces(),edges=[-halfWidth,...joints[index],halfWidth];
 const back=-.2;
 let previous;
 function cut(x,tone,depth=0){
  const patch=Math.sin(x*16+index*3.71)+.61*Math.cos(x*11.7-index*.91);
  const edge=Math.max(0,Math.abs(x)-(halfWidth-.34))/.34;
  const dry=Math.max(0,1-Math.abs(x-.08)/1.16);
  const wear=tone*(1-.34*edge+.17*dry);
  const y=.075+patch*.001,top=.085-.18*depth;
  // Keep the last tread's full overlap under the terrace. A flush edge
  // leaves tiny rounding gaps in the world-space walking triangles.
  const seat=index===5?.082:top;
  const section=[
   [x,-.085,.2-depth,wear*(.47+.125*patch)],
   [x,y,.2-depth,wear*(.8+.21*Math.cos(x*17.1+3.41*index))],
   [x,top,.181-depth,wear*(.98+.08*patch)],
   [x,seat,back,wear*(.67+.119*Math.sin(x*8.7+index*3.1))]
  ];
  if(previous){
   const gap=x-previous[0][0],wall=[previous[0],section[0],section[1],previous[1]];
   // Damp freckles are strongest on the broad unpolished risers. Vary
   // their centre and spread rather than painting a regular bottom band.
   if(gap>.28){
    const phase=x*31+index*7.9;
    const stain=[x-gap*(.5+.26*Math.cos(phase)),.043*Math.sin(phase*2)-.011,.2,wear*(.625+.201*Math.sin(phase*3))];
    for(let i=0;i<4;i++)face([wall[i],wall[(i+1)%4],stain],0xe6e1d1);
   }else face(wall,0xe6e1d1);
   face([previous[1],section[1],section[2],previous[2]],0xebe6d9);
   face([previous[2],section[2],section[3],previous[3]],0xe7e3da);
  }
  if(Math.abs(x)===halfWidth){
   const [base,lip,nose,rear]=section,end=points=>face(x<0?points.reverse():points,0xaba591);
   end([base,[x,-.085,back,.34],rear,nose]);end([base,nose,lip]);
  }
  previous=section;
 }
 for(let i=1;i<edges.length;i++){
  const left=edges[i-1],right=edges[i],count=Math.ceil((right-left)/.28);
  const tone=.95+.09*Math.sin(i*5.32-index*1.6);
  if(i>1)cut(left,.13,.009);
  for(let k=0;k<=count;k++){
   if(!k)cut(left+(i>1?.014:0),tone);
   else if(k===count)cut(right-(i<edges.length-1?.014:0),tone);
   else cut(left+(k+.22*Math.sin(k*2.7+i*7.1+index*1.5))*(right-left)/count,tone);
  }
 }
 return finish(4);
}

// The side court is laid flush. Fill the 1 cm bedding lines between the
// panels and keep a single external rim instead of hidden vertical faces.
export function terracePaving(){
 const {face,finish}=graniteFaces();
 const top=(a,b,c,d,tint)=>face([[a,.018,d],[b,.018,d],[b,.018,c],[a,.018,c]],tint);
 for(const left of [-5.175,3.385]){
  const right=left+1.79;
  for(let row=0;row<4;row++){
   const z=-1.945+row*.76;
   for(let col=0;col<3;col++){
    const x=left+col*.60;
    top(x,x+.59,z,z+.75,0xadaea5);
    if(col<2)top(x+.59,x+.60,z,z+.75,0x645f57);
   }
   if(row<3)top(left,right,z+.75,z+.76,0x645f57);
  }
  const ring=[[left,1.085],[right,1.085],[right,-1.945],[left,-1.945]];
  for(let i=0;i<4;i++){
   const [a,b]=ring[i],[c,d]=ring[(i+1)%4];
   face([[a,0,b],[c,0,d],[c,.018,d],[a,.018,b]],0x77756b);
  }
 }
 return finish(4);
}

// Only two faces of each stretcher are exposed. Recessed mortar closes
// the joints, leaving the triangle budget for the lanterns and six noses.
export function coursedGranite(walls){
 const {face,profile,finish}=graniteFaces();
 let blocks=0;
 for(const {x,z,width,depth,along} of walls){
  const front=along==='x',length=front?width:depth;
  const w=width/2,d=depth/2;
  profile([[0,w-.014,d-.014,.52],[1.068,w-.014,d-.014,.78]],0x817d71,x,z);
  for(let row=0;row<4;row++){
   const y=.014+row*.265;
   let start=-length/2;
   while(start<length/2-.025){
    const end=Math.min(length/2,start+(start===-length/2&&row%2?.33:.66));
    if(end-start>.039){
     const mineral=.91+.14*Math.sin(++blocks*137.4);
     for(const s of [-1,1]){
      const a=s>0?start+.007:end-.007,b=s>0?end-.007:start+.007;
      const p=(u,h,v,l)=>front?[x+u,y+h,z+s*v,l*mineral]:[x+s*v,y+h,z-u,l*mineral];
      const l=p(a,.239,.19,.91),r=p(b,.239,.19,.74);
      face([p(a,0,.19,row?.72:.43),p(b,0,.19,row?.85:.52),r,l],0xbcb8aa);
      face([l,r,p(b,.251,.178,.91),p(a,.251,.178,1)],0xc9c6ba);
     }
    }
    start=end;
   }
  }
  const cw=w+(front?0:.0175),cd=d+(front?.0175:0);
  profile([[1.065,cw,cd,.57],[1.15,cw,cd,.86],[1.165,cw-.015,cd-.015,1]],0xbbb9b0,x,z,true);
 }
 for(const side of [-1,1])for(const [u,z] of [[3.76,1.36],[5.46,1.36],[5.46,-2.125]]){
  profile([[0,.22,.22,.41],[.14,.17,.17,.61],
   [1.405,.17,.17,.85],[1.405,.22,.22,.53],[1.465,.22,.22,.83],[1.48,.204,.204,1]],0xb8b7ae,side*u,z);
 }
 return {blocks,geometry:finish()};
}

// Ninomine's approach sees the full exposed front of the apron. Dress
// its outer course down into the soil. The landing still meets the same
// unbroken horizontal surface, including the dark bedding lines.
function ninomineCoping(face,w,h,d){
 const back=d-.33,bed=back+.015;
 const strip=(a,b,k)=>{
  const point=(x,y,z,gain)=>[x,y,z,k*gain];
  const course=(y,z,light,Y,Z,bright,color)=>face([
   point(a,y,z,light),point(b,y,z,light),point(b,Y,Z,bright),point(a,Y,Z,bright)
  ],color);
  course(-h,d,.28,h-.086,d,.49,0x929480);
  course(h-.086,d,.65,h,d,.92,0xd5d1b8);
  course(h,d,.86,h,bed,.78,0xe4e5d2);
  course(h,bed,.46,h,back,.56,0x939583);
 };
 let left=-w;
 for(let i=1;i<=16;i++){
  const right=i===16?w:-w+2*w*i/16+.086*Math.sin(i*2.13);
  const end=i===16?right:right-.016;
  strip(left,end,.95+.10*Math.cos(i*1.73));
  if(end<right)strip(end,right,.34);
  left=right;
 }
}

// Replace the flat 12.5 × 13 m and 21 × 22 m plaza blocks in place. Keep
// the mapped granite at its original two-metre projection. More cuts under
// the lamps and cheek walls bake the contact shadows into the courtyard.
export function weatherPeakPlaza(apron,summit){
 const {width,height,depth}=apron.geometry.parameters;
 const {face,finish}=graniteFaces();
 const w=width/2,d=depth/2,h=height/2;
 const coping=apron.parent?.userData.zone==='ninomine';
 const lamp=summit?3.75:3.15,cheek=summit?2.76:2.16,front=summit?-1.2:-1;
 const steps=[.81,cheek-.7,cheek-.32,cheek,cheek+.34,lamp-.31,lamp,lamp+.31,lamp+.74,
  w-1.25,w-.34,w];
 const xs=[...steps.map(x=>-x).reverse(),0,...steps];
 const zs=[-d,-d+.4,-d+1.4,-3,-1.5,...[.24,.53,1.4,2.11,2.45,2.79,3.14,3.61].map(z=>z+front),3.9,d-1.25,d-.33,d];
 function top(x,z){
  const u=Math.abs(x),v=z-front;
  const distance=Math.min(w-u,d-Math.abs(z));
  const damp=Math.max(0,1-distance/1.2)*(.26+.095*Math.cos(x*5+z));
  const underLamp=Math.max(0,1-Math.hypot(u-lamp,v-2.45)/.74);
  const base=Math.max(0,1-Math.hypot(Math.max(0,Math.abs(u-cheek)-.26),Math.max(0,v-2.47))/.54);
  const room=Math.max(0,1-Math.max(v-.25,0)/.61);
  const foot=Math.max(0,1-Math.abs(v-2.3)/.43)*Math.max(0,Math.min(1,cheek-u));
  const occlusion=Math.max(.67*underLamp,.48*base,.58*room,.22*foot);
  return [x,h,z,(.98+.047*Math.cos(x*2.9-z*3.6))*(1-damp)*(1-occlusion)];
 }
 if(coping)ninomineCoping(face,w,h,d);
 for(let j=1;j<zs.length-(coping?1:0);j++)for(let i=1;i<xs.length;i++){
  const a=xs[i-1],b=xs[i],c=zs[j-1],e=zs[j];
  const edge=i===1||i===xs.length-1||j===1||j===zs.length-1;
  face([top(a,e),top(b,e),top(b,c),top(a,c)],edge?0xe4ebd3:0xffffff);
 }
 const rim=[[-w,d],[w,d],[w,-d],[-w,-d]];
 for(let i=coping?1:0;i<4;i++){
  const [a,b]=rim[i],[c,e]=rim[(i+1)%4];
  face([[a,-h,b,.41],[c,-h,e,.41],top(c,e),top(a,b)],0xd6d4c9);
 }
 apron.geometry=finish(.5);
 apron.material=apron.material.clone();apron.material.vertexColors=true;
 apron.userData.publicWalkSupport=true;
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
