import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

function brushedFinish(){
 const size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const n=((x*17+y*113)^(y*73))&31,v=193+(y%7)*5+n*.5,i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,size,size);map.name='Shared gate brushed finish';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(3,3);map.generateMipmaps=true;
 map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
 return map;
}

function roundedCase(width,depth,height,radius,curveSegments){
 const shape=new THREE.Shape(),x=-width/2,z=-depth/2;
 shape.moveTo(x+radius,z);shape.lineTo(x+width-radius,z);
 shape.absarc(x+width-radius,z+radius,radius,-Math.PI/2,0,false);
 shape.absarc(x+width-radius,z+depth-radius,radius,0,Math.PI/2,false);
 shape.absarc(x+radius,z+depth-radius,radius,Math.PI/2,Math.PI,false);
 shape.absarc(x+radius,z+radius,radius,Math.PI,Math.PI*1.5,false);
 return new THREE.ExtrudeGeometry(shape,{depth:height-.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,steps:1,curveSegments}).rotateX(-Math.PI/2);
}

// Keep the pad on the original 26 cm square plinth, even on quality changes.
// Etched markings lie on a single surface, with no tube interiors to render.
const housings=[-305,-303.4,-301.8];
const teal=new THREE.Color('#58d9ca'),white=new THREE.Color('#e3f3ea');
function pad(parts,dark,indicator,x,floor,z,glass){
 const center=z+.30;
 parts.put(roundedCase(.29,.36,.065,.025,glass?3:1).translate(x,floor+.975,center),dark);
 if(glass)parts.box(.235,.006,.275,x,floor+1.037,center,glass);
 const y=floor+(glass?1.042:1.038);
 const line=(w,h,u,v,color)=>mark(parts,indicator,new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2).translate(x+u,y,center+v),color);
 mark(parts,indicator,new THREE.RingGeometry(.074,.083,32).rotateX(-Math.PI/2).translate(x,y,center),teal);
 line(.118,.011,0,-.112,teal);
 for(const side of [-1,1]){
  line(.066,.004,0,side*.023,white);
  line(.004,.042,side*.031,0,white);
 }
 line(.058,.008,0,-.009,white);
 line(.017,.004,.014,.011,white);
}
function mark(parts,indicator,geometry,color){
 const count=geometry.attributes.position.count,data=new Float32Array(count*3);
 for(let i=0;i<count;i++)color.toArray(data,i*3);
 geometry.setAttribute('color',new THREE.BufferAttribute(data,3));parts.put(geometry,indicator);
}
function freezeGate(group){
 group.matrixAutoUpdate=false;
 for(const mesh of group.children){
  mesh.castShadow=false;mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;
  mesh.matrixAutoUpdate=false;mesh.geometry.computeBoundingSphere();mesh.geometry.computeBoundingBox();
 }
}

function servicePanel(parts,x,floor,z,side,dark,metal,glass){
 // Only the outward faces of the narrow joints and screw heads are visible.
 const face=(g,h,v,d,m)=>parts.put(g.rotateY(side*Math.PI/2).translate(x+d*side,floor+h,z+v),m);
 const strip=(w,h,Y,v,d,m)=>face(new THREE.PlaneGeometry(w,h),Y,v,d,m);
 if(metal)face(new THREE.PlaneGeometry(1.36,.76,1,9),.46,0,.201,metal);
 for(const end of [-1,1]){
  strip(.006,.58,.45,end*.49,.2017,dark);
  strip(.98,.006,.45+end*.29,0,.2017,dark);
  strip(.064,.245,.56,end*.577,.2017,dark);
  if(!metal)continue;
  for(const height of [.18,.72]){
   face(new THREE.CircleGeometry(.009,8),height,.468*end,.2017,metal);
   strip(.011,.002,height,.468*end,.2023,dark);
  }
  for(const height of [.485,.635]){
   face(new THREE.CircleGeometry(.021,8),height,end*.577,.2023,glass);
  }
  for(let i=0;i<5;i++)strip(.16,.009,.231+i*.022,end*.342,.2017,dark);
 }
}

function steelTint(mesh,floor){
 // A broad ceiling reflection and dark kick course baked into the steel.
 // The actual specular lobe and the brush marks still follow the camera.
 const p=mesh.geometry.attributes.position,color=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  const h=p.getY(i)-floor;
  const k=.7+.57*h+.52*Math.exp(-(((h-.673)/.082)**2))-.25*Math.exp(-(((h-.33)/.08)**2));
  color[3*i]=k;color[3*i+1]=k;color[3*i+2]=k+.06*h;
 }
 mesh.geometry.setAttribute('color',new THREE.BufferAttribute(color,3));
 mesh.material.vertexColors=true;
}

export function buildKeihanReaders(floor,z){
 const group=new THREE.Group();group.name='Keihan original reader plates';
 const dark=new THREE.MeshStandardMaterial({color:'#1b2830',roughness:.38});
 const indicator=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const parts=staticParts(group);
 for(const x of housings){
  pad(parts,dark,indicator,x,floor,z);
  for(const side of [-1,1])servicePanel(parts,x,floor,z-.05,side,dark);
 }
 parts.flush();freezeGate(group);
 return group;
}

// Original fittings within the existing housings, not a surveyed machine model.
// References establish station context; seams, readers and dimensions are inferred.
export function buildKeihanFareGateDetail(floor,z){
 const group=new THREE.Group();group.name='Keihan High gate fittings';group.visible=false;
 const map=brushedFinish(),metal=new THREE.MeshStandardMaterial({name:'Gate brushed stainless panels',color:'#b2bab9',metalness:.82,roughness:.48,roughnessMap:map});
 const dark=new THREE.MeshStandardMaterial({name:'Gate reader casing and service joints',color:'#17252d',roughness:.44,metalness:.16});
 const glass=new THREE.MeshPhysicalMaterial({name:'Gate opaque reader glass',color:'#173c47',metalness:.04,roughness:.14,clearcoat:.35,clearcoatRoughness:.22,envMapIntensity:.8});
 const indicator=new THREE.MeshBasicMaterial({name:'Gate card glyph and status',vertexColors:true,toneMapped:false});
 const parts=staticParts(group);
 for(const x of housings){
  const bodyZ=z-.05;
  for(const side of [-1,1]){
   // Skins stand only 1–2 mm proud of the existing .40 m housing width.
   servicePanel(parts,x,floor,bodyZ,side,dark,metal,glass);
   // A recessed black aperture and projecting upper/lower lips give the ticket
   // opening a section. The physical access logic remains in the original gate.
   for(const edge of [-1,1])parts.box(.245,.005,.004,x,floor+.77+edge*.019,bodyZ+side*.725,metal);
   parts.box(.24,.055,.003,x,floor+.875,bodyZ+side*.726,glass);
   mark(parts,indicator,new THREE.PlaneGeometry(.11,.007).rotateY(side<0?Math.PI:0).translate(x,floor+.875,bodyZ+side*.728),teal);
  }
  pad(parts,dark,indicator,x,floor,z,glass);
 }
 const stats={...parts.flush(),textures:1,textureSize:128,draws:0,extraLights:0,source:'https://fushimiinari-guide.com/fushimiinari-station/',limits:'Interpretive fittings on the existing three housings; no surveyed gate manufacturer or dimensions.'};
 steelTint(group.children.find(m=>m.material===metal),floor);
 freezeGate(group);
 let disposed=false;
 return {group,stats,dispose(){if(disposed)return;disposed=true;group.visible=false;stats.draws=0;group.removeFromParent();for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}map.dispose();}};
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
