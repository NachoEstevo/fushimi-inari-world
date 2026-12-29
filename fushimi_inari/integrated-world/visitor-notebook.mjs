import {BoxGeometry,BufferAttribute,BufferGeometry,Color,MathUtils,Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';
import {directGlance,reducePersonMotion} from './person-presence.mjs';

// The cover and pages belong to the backpack's existing vertex-colour
// batch. Only this walker gets the private copy, bound to the left palm.
function addSketchbook(pack,hand){
 const joint=pack.skeleton.bones.indexOf(hand);
 const bind=pack.bindMatrix.clone().invert().multiply(pack.skeleton.boneInverses[joint].clone().invert());
 const source=pack.geometry,geometry=new BufferGeometry(),indices=Array.from(source.index.array);
 const {attributes}=source;
 const points=[],normals=[],colors=[];
 // Keep the spine just inside the thumb and clear of the jacket cuff.
 function point(x,y,z,nx,ny,nz,ink){
  const p=new Vector3(x+.001,z+.099,.218-y).applyMatrix4(bind),n=new Vector3(nx,nz,-ny).transformDirection(bind);
  points.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
  const c=new Color(ink);
  colors.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),255);
 }
 function block(w,h,d,x,y,z,ink,pages=false){
  const box=new BoxGeometry(w,h,d),start=attributes.position.count+points.length/3;
  const {position:p,normal:n}=box.attributes;
  // The two sides of the page block sit flush against the boards. Spend
  // those four hidden triangles on the folds and ears of the foil mask.
  const skip=pages?8:0;
  for(let i=skip;i<p.count;i++)point(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z,n.getX(i),n.getY(i),n.getZ(i),ink);
  for(const i of box.index.array.subarray(pages?12:0))indices.push(start+i-skip);
  box.dispose();
 }
 const cloth=0xa63329;
 block(.025,.299,.205,.063,.093,.119,0xffe5bc,true);
 for(const x of [.047,.079])block(.007,.309,.216,x,.093,.119,cloth);
 block(.031,.309,.012,.063,.093,.014,0x68262a);
 block(.041,.312,.011,.063,.093,.202,0x462c47);
 // A tiny foil fox on the vermilion cover. Face the stamp away from the reader.
 function triangle(a,b,c,ink,x=.042){
  const i=attributes.position.count+points.length/3;
  for(const [z,y]of [a,b,c])point(x,y,z,-1,0,0,ink);
  const normal=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(normal>0)indices.push(i,i+1,i+2);else indices.push(i,i+2,i+1);
 }
 const gold=0xffdc83,left=[.055,.066],right=[.183,.066],fold=[.119,.098],tip=[.119,.145];
 triangle(left,right,fold,gold);
 triangle(left,fold,tip,0xffefb7);
 triangle(right,tip,fold,0xf8c56b);
 triangle(left,[.059,.008],[.108,.066],gold);
 triangle(right,[.179,.008],[.13,.066],gold);
 triangle([.066,.058],[.066,.03],[.088,.058],cloth,.041);
 triangle([.172,.058],[.172,.03],[.15,.058],cloth,.041);
 triangle([.076,.078],[.112,.096],[.098,.098],0x481929,.041);
 triangle([.162,.078],[.126,.096],[.14,.098],0x481929,.041);
 const extra=points.length/3;
 for(const [name,a]of Object.entries(attributes)){
  const values=new a.array.constructor(a.array.length+extra*a.itemSize);
  values.set(a.array);
  if(name==='skinIndex'||name==='skinWeight'){
   for(let i=a.array.length;i<values.length;i+=a.itemSize)values[i]=name==='skinIndex'?joint:255;
  }else values.set({position:points,normal:normals,color:colors}[name],a.array.length);
  geometry.setAttribute(name,new BufferAttribute(values,a.itemSize,a.normalized));
 }
 geometry.setIndex(indices);
 pack.geometry=geometry;
 return geometry;
}

export function bindNotebook(person,model,owned){
 let pack;
 model.traverseVisible(m=>{if(m.isSkinnedMesh&&m.material.name==='Backpack')pack=m;});
 if(!pack)return;
 const rig=person.bones,hand=rig['Fist.L']?.bone;
 if(!hand||!pack.skeleton.bones.includes(hand))return;
 person.holdsBook=true;
 owned.add(addSketchbook(pack,hand));
 // Fit the carrying pose once. Keep the cover facing out at waist height
 // and let the arm follow the normal small swing of the walker's jacket.
 const arm=['UpperArm.L','LowerArm.L','Fist.L'].map(name=>rig[name]);
 const carry=bindContactHand(rig,'L',new Vector3(-.49,.12,-.86),new Vector3(-.87,.06,.49),1.28);
 carry(person.root,1,.249,.976,.201);
 const offsets=arm.map(({bone,rest})=>{
  const offset=rest.clone().invert().multiply(bone.quaternion);
  bone.quaternion.copy(rest);
  return offset;
 });
 const hold=bindContactHand(rig,'L',new Vector3(-.17,.23,-.96),new Vector3(-.93,.24,.23),1.34);
 const smooth=MathUtils.smoothstep;
 let lift=0,attention=0,velocity=0;
 return (dt,greeting,distance)=>{
  for(let i=0;i<arm.length;i++)arm[i].bone.quaternion.multiply(offsets[i]);
  if(reducePersonMotion()||distance>20){lift=attention=velocity=0;return;}
  const quiet=distance<16&&person.rest!==undefined&&Math.abs(person.state.turnRate)<.2;
  const pondering=quiet&&greeting===null&&(person.animationTime%13)<3.4;
  const sharing=greeting!==null&&greeting<.7&&person.interaction.gesture==='sketch';
  if(!lift&&!sharing&&!pondering)return;
  // Ease through a reversal if greeted halfway through lowering the book.
  velocity=MathUtils.damp(velocity,sharing?1.92:pondering?1.02:-1.52,17,dt);
  lift=MathUtils.clamp(lift+dt*velocity,0,1);
  if(lift===0||lift===1)velocity=0;
  attention=MathUtils.damp(attention,pondering?1:0,10,dt);
  if(!lift){attention=0;return;}
  const up=smooth(lift,0,1);
  const look=smooth(lift,.13,.94)*attention;
  const breath=.008*Math.sin(person.animationTime*1.42);
  hold(person.root,up,.19+.09*(1-up),1.178+breath-.012*look,.306-.02*look,.125*look);
  if(attention>.005){
   if(look>.4)directGlance(rig,.021*look,.014*look);
   rig.Head.bone.rotateX((.777-person.pitch)*look);
   rig.Head.bone.rotateY((.18-person.gaze-person.torsoTurn)*look);
  }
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
