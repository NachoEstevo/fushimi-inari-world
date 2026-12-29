import {BufferGeometry,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Mesh,MeshBasicMaterial,Sphere,Vector3} from 'three';

// Illustrative koi in the near shallows. The pond already composites a
// view-dependent reflected layer over opaque geometry. Keeping these fish
// underneath it makes them disappear naturally when looking along the water.
const school=[
 // length, radii across and along the bank, angular velocity, phase, markings
 [.70,1.65,3.65,.162,.32,0xff5021],
 [.57,1.06,2.79,-.186,2.54,0xfbbc32],
 [.62,.54,1.88,.216,4.07,0x363840]
];
const section=[
 // distance from the snout, half-width, half-depth, spine height
 [0,.024,.032,-.022],[.05,.068,.056,0],[.12,.095,.083,.012],
 [.19,.114,.108,.016],[.26,.119,.119,.02],[.35,.115,.123,.022],
 [.44,.104,.119,.021],[.56,.08,.099,.018],[.67,.05,.068,.011],
 [.75,.032,.045,.003],[.82,.024,.037,0]
];

function buildCarp(i,colors,indices){
 const [length,,,,,mark]=school[i],vertices=[];
 const tint=new Color();
 function point(s,w,h,tone,light=1){
  const id=colors.length/3;
  vertices.push({id,w:length*w,h:length*h,along:length*(.38-s),joint:Math.round(s*32)});
  tint.setHex(tone).multiplyScalar(light);
  colors.push(tint.r,tint.g,tint.b);
  return id;
 }
 const sides=12,ivory=0xfff0ce;
 for(let j=0;j<section.length;j++){
  const [s,width,height,lift]=section[j];
  for(let k=0;k<sides;k++){
   const a=k*Math.PI/6,x=Math.sin(a),y=Math.cos(a);
   const blotch=Math.sin(s*22+i*3.4+x*1.23)+Math.cos(s*33-x*2+i)*.54;
   const tone=y<-.45?ivory:blotch>.13?mark:i===2&&s<.4?0xe64c19:ivory;
   const b=point(s,width*x,lift+height*y,tone,.60+.47*y+.095*x);
   if(j){
    const c=k===sides-1?b+1-sides:b+1;
    indices.push(b-sides,b,c,c,c-sides,b-sides);
   }
  }
 }
 for(const side of [-1,1]){
  const p=(s,w,h,color=ivory,l=.76)=>point(s,w*side,h,color,l);
  // Overlapping paired fins, lighter leading edges and a fork in the tail.
  for(const [s,w,size] of [[.21,.086,1],[.48,.053,.63]]){
   const root=p(s,w,-.016,mark),tip=p(s+.12*size,w+.115*size,-.048);
   const end=p(s+.20*size,w+.060*size,-.051,ivory,.4);
   const inner=p(s+.13*size,w-.01,-.022,mark,.53);
   indices.push(root,tip,end,root,end,inner);
  }
  const base=p(.77,.026,.011,mark),tip=p(1,.04,.132),fork=p(.93,.01,0,ivory,.45);
  const low=p(.99,.03,-.10),heel=p(.77,.021,-.025,mark);
  indices.push(base,tip,fork,base,fork,heel,heel,fork,low);
  const a=p(.105,.068,.063,0x171711),b=p(.122,.09,.052,0x171711),c=p(.14,.076,.069,0x171711);
  indices.push(a,b,c);
 }
 const ridge=point(.36,0,.185,mark),front=point(.255,0,.128,ivory),back=point(.69,0,.06,ivory);
 indices.push(front,ridge,back);
 return {vertices,bend:new Float32Array(33)};
}

export function createShinikeSchool(level){
 const colors=[],indices=[],fish=school.map((_,i)=>buildCarp(i,colors,indices));
 const position=new Float32BufferAttribute(new Float32Array(colors.length),3).setUsage(DynamicDrawUsage);
 const geometry=new BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',position);
 geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
 geometry.boundingSphere=new Sphere(new Vector3(0,-.25,0),4.25);
 const material=new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
 const mesh=new Mesh(geometry,material);
 mesh.name='Shin-ike · carp below the ripples';
 mesh.position.set(544.36,level,-122.28);
 mesh.visible=false;

 let last=-Infinity,lastDive,lastLight;
 function update(eye,seconds,light,dive){
  const dx=eye.x-mesh.position.x,dz=eye.z-mesh.position.z;
  mesh.visible=dx*dx+dz*dz<27*27&&Math.abs(eye.y-level)<14;
  if(!mesh.visible)return;
  if(light!==lastLight){
   material.color.setHex(light==='night'?0x364668:light==='gold'?0xf5a47d:0xfff8e7);
   lastLight=light;
  }
  if(last===seconds&&lastDive===dive)return;
  last=seconds;lastDive=dive;
  for(let i=0;i<fish.length;i++){
   const {vertices,bend}=fish[i],[length,a,b,rate,phase]=school[i];
   const angle=phase+rate*seconds+.086*Math.sin(seconds*.64+phase);
   const s=Math.sin(angle),c=Math.cos(angle);
   // Rotate the ellipses to follow the first mapped shore segment. Orient
   // the head to the tangent and let the bending wave trail the shoulders.
   const x=.908*a*c-.419*b*s,z=.419*a*c+.908*b*s;
   const tx=-.908*a*s-.419*b*c,tz=-.419*a*s+.908*b*c;
   const norm=Math.sign(rate)/Math.hypot(tx,tz),u=tx*norm,v=tz*norm;
   const y=-.19-.045*i+.027*Math.sin(seconds*.92+phase)-.14*dive;
   const beat=seconds*(4.04+.61*i)+phase+.45*Math.sin(angle*5);
   for(let j=0;j<=32;j++){
    const t=j/32;
    bend[j]=length*(.012+.19*t*t*t)*Math.sin(beat-t*5.8);
   }
   for(let j=0;j<vertices.length;j++){
    const p=vertices[j],side=p.w+bend[p.joint];
    position.setXYZ(p.id,x+u*p.along-v*side,y+p.h,z+v*p.along+u*side);
   }
  }
  position.needsUpdate=true;
 }
 return {mesh,update,dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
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
