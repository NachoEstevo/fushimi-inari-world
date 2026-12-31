import {fitShopKimono} from './visitor-senbei-cloth.mjs';
import {fitTeaApron} from './visitor-tea-apron.mjs';
import {Color,Quaternion,Vector3} from 'three';
// Each site has a stable silhouette and palette, including after a route is
// omitted. The three GLBs contain the alternate pieces already skinned.
export const visitorFiles=['Casual_Male','Casual_Female','Kimono_Female'];
// The server can serve yesterday's GLBs while revalidating assets.
// Every loader must request the same revision, including the stamp desk.
export const visitorAssetURL=file=>`../assets/models/visitors/${file}.glb?v=portrait-4`;
const male=0,female=1,kimono=2;
const outfits={
 fan:{cut:kimono,top:0x723751,bottom:0xe8ba65,hair:0x292128,lowBun:true,locks:.81},
 dashimaki:{cut:female,style:'Tee',top:0xf2dcc2,bottom:0x323444,hair:0x352524,kit:'Apron',pin:false,locks:.71},
 'gion-wisteria':{cut:kimono,top:0x9279ac,bottom:0xdb9957,hair:0x2a1b1d,lowBun:true,locks:.88},
 'gion-camellia':{cut:kimono,top:0xbf5461,bottom:0xe7be74,hair:0x281b1a,locks:1.21},
 'gion-willow':{cut:kimono,top:0x467c65,bottom:0xe8c885,hair:0x362625,lowBun:true,locks:.71,pin:false},
 uji_tea:{cut:kimono,style:'Tee',top:0x386151,bottom:0xc8945b,hair:0x453738,kit:'Apron',lowBun:true,locks:.73,pin:false},
 ramen:{cut:male,style:'Tee',top:0xf4e7d1,bottom:0x343d45,hair:0x2e2827,kit:'Apron',locks:.87},
 otani:{cut:kimono,top:0xb35568,bottom:0xdfad58,hair:0x8f8889,glasses:true,elder:true,lowBun:true,locks:.89},
 'hommachi-neighbor':{cut:male,style:'Cardigan',top:0x375e87,bottom:0x9b826d,hair:0x42313a,kit:'Satchel',locks:.95},
 ina:{cut:female,style:'Tee',top:0xf3e6c3,bottom:0x363744,hair:0x513749,kit:'Apron',locks:.626,pin:false},
 aki:{cut:male,top:0x24776b,bottom:0x344353,hair:0x372c38,kit:'Camera',glasses:true},
 reception:{cut:male,style:'Tee',top:0xf0dfbf,bottom:0x38485a,hair:0x804631,kit:'Backpack',locks:1.29},
 entrance:{cut:kimono,top:0x99435f,bottom:0xe5b151,hair:0x292433,locks:1.14},
 temizuya:{cut:female,top:0xa2bcb1,bottom:0x464657,hair:0x81483a,kit:'Satchel',locks:1.17},
 romon:{cut:male,style:'Cardigan',top:0x465a7b,bottom:0x654e45,hair:0xb3aba5,glasses:true,elder:true,locks:.55},
 gehaiden:{cut:kimono,top:0x3a6781,bottom:0xd88357,hair:0x969094,glasses:true,pin:false,lowBun:true,locks:.76},
 naihaiden:{cut:female,top:0xca6248,bottom:0x435673,hair:0x302833,kit:'Backpack'},
 'west-food-street-1':{cut:male,plain:true,top:0x657a94,bottom:0x414453,hair:0x342834,kit:'Visor'},
 'west-food-street-2':{cut:female,top:0xc66748,bottom:0x3f4e62,hair:0x643d32,kit:'Backpack',locks:.68},
 'west-food-street-3':{cut:kimono,top:0x45617b,bottom:0xe9a650,hair:0x302a30,glasses:true,pin:false,locks:1.23},
 'east-food-street':{cut:male,plain:true,top:0x887459,bottom:0x394150,hair:0x372331,kit:'Satchel',glasses:true,locks:.76},
 'hommachi-north':{cut:female,top:0x69788c,bottom:0x59413e,hair:0x503134,kit:'Scarf',pin:false,locks:1.03},
 'hommachi-middle':{cut:kimono,top:0x9d4752,bottom:0xb1ab77,hair:0x5c3631,lowBun:true,locks:.78},
 'hommachi-south':{cut:male,top:0x617049,bottom:0x393742,hair:0x774535,plain:true,locks:.61},
 'omotesando-west':{cut:female,style:'Cardigan',top:0x89424e,bottom:0x363b51,hair:0xb2a8a1,glasses:true,elder:true,pin:false,locks:.58},
 'omotesando-middle':{cut:kimono,top:0x765588,bottom:0xdcb08a,hair:0x311d2c,locks:1.3},
 'omotesando-torii':{cut:male,style:'Tee',top:0xb75a46,bottom:0x33475d,hair:0x382529,kit:'Camera',locks:1.12},
 'urasando-street':{cut:female,style:'Tee',top:0xc78e4f,bottom:0x654442,hair:0x713f31,glasses:true,kit:'Satchel',locks:1.09},
 'west-food-street-arrival':{cut:female,style:'Cardigan',top:0x947098,bottom:0x3f4258,hair:0x713f31,pin:false,locks:.59},
 'hommachi-between':{cut:male,style:'Cardigan',top:0x695878,bottom:0x393741,hair:0x938b85,elder:true,glasses:true},
 'hommachi-south-rest':{cut:female,style:'Tee',top:0x84945d,bottom:0x3d4b53,hair:0x322836,kit:'Camera',pin:false,locks:.69},
 'soft-serve':{cut:male,style:'Tee',top:0xf6dfbd,bottom:0x403745,hair:0x643831,kit:'Apron',locks:.7},
 yatai:{cut:male,style:'Tee',top:0x4f3640,bottom:0x332d37,hair:0xb3aba2,glasses:true,elder:true,kit:'Apron',locks:.58},
 grill:{cut:female,style:'Tee',top:0xb7654c,bottom:0x363940,hair:0x332630,kit:'Apron',locks:.77},
 'train-commuter':{cut:male,top:0x2c3645,bottom:0x2b2f38,hair:0x241d24,kit:'Satchel',plain:true,locks:.8},
 'train-student':{cut:female,style:'Cardigan',top:0x34445f,bottom:0x3b3f4e,hair:0x2a2026,kit:'Backpack',pin:false,locks:1.08},
 'train-visitor':{cut:kimono,top:0x7b3d52,bottom:0xd5b27c,hair:0x2b2228,lowBun:true,locks:.9},
 'jr-commuter':{cut:male,style:'Cardigan',top:0x4d5866,bottom:0x33363f,hair:0x8d8580,glasses:true,elder:true,kit:'Satchel',locks:.6},
 'jr-student':{cut:female,top:0xe4e2da,bottom:0x2f3a55,hair:0x2a2026,kit:'Backpack',pin:false,locks:.95},
 'jr-traveller':{cut:female,style:'Tee',top:0x5f7f78,bottom:0x4b4250,hair:0x6a4034,kit:'Camera',locks:1.1},
 'jr-shopper':{cut:male,style:'Tee',top:0xa8623f,bottom:0x3c4453,hair:0x33272a,kit:'Satchel',locks:.85},
 senbei:{cut:kimono,style:'Tee',top:0x3b786f,bottom:0xf2b149,hair:0x4c353f,kit:'Apron',lowBun:true,locks:.65,pin:false}
};
export const visitorTemplate=site=>outfits[site]?.cut??male;

// Keep a traveler's proportions and resting expression across appearances.
// All adjustments are relative to the authored face, never to the last outfit.
const portraits={
 fan:{shape:[.978,1.038],open:.91,level:.014,brows:.91,sweep:-.19,curve:.85,otherPin:true},
 dashimaki:{shape:[1.035,1.018],open:.975,brows:.89,sweep:.24,curve:1.06},
 'gion-wisteria':{shape:[1.026,.989],open:.96,brows:.85,sweep:.25,curve:.91},
 'gion-camellia':{shape:[.988,1.01],open:1.04,level:.006,sweep:-.28,otherPin:true},
 'gion-willow':{shape:[1.025,.976],open:.87,brows:.96,sweep:.145,curve:1.06},
 uji_tea:{shape:[.996,1.047],open:.91,level:.007,brows:.93,sweep:.23,curve:1.15},
 ramen:{shape:[1.053,.987],open:.91,level:-.004,brows:1.18,sweep:-.12},
 otani:{shape:[1.033,1.02],open:.79,level:.003,frames:.79,width:1.048,curve:1.15,brows:.84,sweep:.26},
 'hommachi-neighbor':{shape:[1.053,.973],open:.89,level:.004,width:1.03,brows:1.11,sweep:-.18},
 ina:{shape:[.976,1.032],open:.97,level:.005,brows:.89,sweep:.19,width:1.033,curve:1.091},
 aki:{open:.98,level:.006,width:1.04,curve:.94},
 reception:{level:-.004,width:.93,curve:.79},
 romon:{shape:[1.03,1.088],open:.8,level:-.003,frames:.74,curve:1.08},
 gehaiden:{shape:[.989,1.045],open:.86,level:-.006,frames:.86,width:.96,curve:.92,sweep:-.23},
 'west-food-street-1':{shape:[1.04,.97],open:.85,level:-.006,width:1.06,curve:.82},
 'west-food-street-2':{sweep:.16},
 'east-food-street':{shape:[.96,1.06],open:.89,frames:.83},
 'hommachi-north':{shape:[1.04,.98],open:.9,level:.007,width:1.04,curve:.87,sweep:.29},
 'hommachi-between':{shape:[.95,1.075],open:.78,frames:.79,brows:.81},
 'hommachi-middle':{shape:[1.054,.956],level:.005,width:.93,brows:.72,sweep:.29,otherPin:true},
 'omotesando-middle':{shape:[.957,1.064],open:.93,sweep:-.13,brows:1.12},
 'omotesando-west':{shape:[1.02,1.092],open:.85,level:-.004,frames:.82,width:1.06,curve:1.13,sweep:-.21},
 naihaiden:{shape:[.975,1.035],sweep:-.15,brows:.85,otherPin:true},
 'soft-serve':{shape:[.966,1.048],open:.97,brows:.73,level:.004,width:1.06,curve:1.06},
 grill:{shape:[1.045,.966],open:.9,level:-.005,width:.94,curve:.92,sweep:-.26},
 yatai:{shape:[1.067,1.01],open:.76,level:.001,brows:1.29,frames:.83,width:1.05,curve:.78},
 senbei:{shape:[.964,1.083],open:.87,level:.004,width:.97,curve:1.08,brows:1.22,sweep:.096}
};

const pieces=new Set(['Camera','Backpack','Visor','Scarf','Apron','Satchel']);

const layers={Shirt:'Shirt',Thread:'Shirt',Cardigan:'Cardigan',Buttons:'Cardigan',Tee:'Tee'};

// The canvas strap was fitted to the thin shirt. It needs room for
// the cardigan lapel across the chest, tapering back to the bag.
function fitStrap(mesh,owned){
 const geometry=mesh.geometry.clone(),p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i);
  if(y<1.47||z<.06)continue;
  p.setZ(i,z+(y>1.74&&y<1.88?.019:.034));
 }
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 mesh.geometry=geometry;owned.add(geometry);
}

// The skewer and soft-serve attendants share a rig. Give the older cook
// a low indigo cap with a gold braid on his own copy of the uniform.
function fitYataiCloth(mesh,owned){
 const geometry=mesh.geometry.clone(),{position,color,skinIndex}=geometry.attributes;
 const head=mesh.skeleton.bones.findIndex(b=>b.name==='Head');
 const cloth=new Color('#384667'),thread=new Color('#ffc36b');
 for(let i=0;i<position.count;i++){
  const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
  if(skinIndex.getX(i)!==head){
   if(b>r)color.setXYZ(i,r*.9,g*.58,b*.86);
   continue;
  }
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const fold=Math.max(0,y-2.514);
  position.setXYZ(i,x,y-.062*fold+.105*x,z*1.018);
  const trim=b>r,c=trim?thread:cloth,f=trim?g*7.4:r;
  color.setXYZ(i,Math.min(1,c.r*f),Math.min(1,c.g*f),Math.min(1,c.b*f));
 }
 geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 mesh.geometry=geometry;owned.add(geometry);
}

export function dressVisitor(model,site,owned){
 const {top,bottom,hair,kit,glasses,elder,style='Shirt',locks=1,pin=true,lowBun=false,plain=false}=outfits[site]??{};
 const portrait=portraits[site]??{};
 model.userData.portrait=portrait;
 const [cheek=1,jaw=1]=portrait.shape??[];
 model.getObjectByName('Face')?.scale.set(cheek,jaw,1);
 const bangs=model.getObjectByName('Fringe');
 if(bangs){
  bangs.rotation.z=portrait.sweep??0;
  if(site==='ina')bangs.scale.set(1.14,1.13,1.14);
  if(site==='senbei')bangs.scale.set(1.08,1.16,1.16);
 }
 const brows=model.getObjectByName('Brows');
 if(brows)brows.scale.y=portrait.brows??1;
 const colors={[style]:top,Clothes:top,Pants:bottom,Band:bottom,Hair:hair};
 let skeleton;
 model.traverse(o=>{
  if(!o.isMesh)return;
  // SkeletonUtils duplicates the skeleton for every primitive. Each
  // traveler has a single skin and all its meshes share the same joints.
  if(o.isSkinnedMesh){
   skeleton??=o.skeleton;
   if(skeleton!==o.skeleton&&skeleton.bones.length===o.skeleton.bones.length&&skeleton.bones.every((b,i)=>b===o.skeleton.bones[i]))o.skeleton=skeleton;
  }
  const name=o.material.name;
  if((site==='senbei'||site==='otani'||site==='uji_tea'||site==='fan')&&(name==='Hair'||name==='Clothes'))fitShopKimono(o,owned);
  if(site==='hommachi-neighbor'&&name==='Satchel')fitStrap(o,owned);
  if((site==='ina'||site==='dashimaki')&&name==='Apron')fitTeaApron(o,owned);
  if(site==='yatai'&&name==='Apron')fitYataiCloth(o,owned);
  if(layers[name])o.visible=layers[name]===style&&!(plain&&name==='Thread');
  if(pieces.has(name))o.visible=name===kit;
  if(!colors[name])return;
  const m=o.material.clone();owned.add(m);o.material=m;
  m.color.setHex(colors[name]);
  if(name==='Hair')m.color.multiplyScalar(1.48);
  if(m.userData.visitorCloth)m.color.multiplyScalar(1.18/m.map.userData.meanLinear);
 });
 // These tiny features fold inside the head when absent. They cost no
 // separate draw and retain the same skeleton across all instances.
 const frames=model.getObjectByName('Frames');
 if(frames){
  if(glasses)frames.scale.set(1,portrait.frames??1,1);
  else frames.scale.setScalar(.0001);
 }
 model.getObjectByName('Maturity')?.scale.setScalar(elder?1:.0001);
 const clip=model.getObjectByName('Pin');
 if(clip){
  clip.scale.setScalar(pin?1:.0001);
  clip.userData.homeX??=clip.position.x;
  const step=visitorTemplate(site)===kimono?.43:-.357;
  clip.position.x=clip.userData.homeX+(portrait.otherPin?step:0);
 }
 const fringe=model.getObjectByName('Locks');
 if(fringe){
  fringe.scale.set(lowBun?.84:1,locks,lowBun?.87:1);
  fringe.userData.normalY??=fringe.position.y;
  fringe.position.y=fringe.userData.normalY-(lowBun?.195:0);
 }
 const thumb=model.getObjectByName('BookThumb');
 if(thumb){
  thumb.userData.relaxed??=thumb.quaternion.toArray();
  thumb.quaternion.fromArray(thumb.userData.relaxed);
  if(site==='reception')thumb.quaternion.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),-.57));
 }
 return !!elder;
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
