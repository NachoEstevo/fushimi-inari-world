import * as THREE from 'three';
import {riceSheafCrest} from './ichinomine-refinements.mjs';

// 2024 Naka-no-sha and Shimo-no-sha. The characters across the curtain
// read from right to left. The smaller donor inscriptions are omitted.
// https://www.youtube.com/watch?v=T3HaFfKOruE&t=794s
// https://jinjafan.jp/img/shrine/kyoto/2601658/2601658_137.jpg
function paintCloth(map,san){
 const ctx=map.image.getContext('2d');
 const white='#fbf1df',red='#c22220';
 ctx.save();
 const gradient=ctx.createLinearGradient(0,0,0,240);
 gradient.addColorStop(0,san?'#901910':'#a25152');
 gradient.addColorStop(.32,san?'#ce331e':'#d47678');
 gradient.addColorStop(1,san?'#b11e12':'#ba5a5d');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,800,320);
 ctx.fillStyle='#352720';ctx.fillRect(0,0,799,14);
 ctx.fillStyle='#d99c70';
 for(let x=3;x<800;x+=15)ctx.fillRect(x,10,8,3);
 for(const x of [123,670]){
  ctx.strokeStyle=white;riceSheafCrest(ctx,x,141);
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 36px serif';ctx.fillStyle=white;
 const lettering=san?'納神大菊白奉':'納神大木青奉';
 [...lettering].forEach((letter,i)=>ctx.fillText(letter,289+43*i,77));
 for(const side of [-1,1]){
  ctx.save();
  ctx.translate(side<0?856:968,0);
  ctx.fillStyle=side<0?red:white;
  ctx.fillRect(-56,0,112,320);
  const ink=side<0?white:red;
  ctx.save();ctx.scale(.335,.335);ctx.strokeStyle=ink;
  // Mirror the bright and dark fields of the paired banners.
  riceSheafCrest(ctx,0,90,ink);ctx.restore();
  ctx.fillStyle=ink;ctx.font='bold 24px serif';
  ctx.fillText('奉 納',0,72);
  ctx.font='bold 45px serif';
  [...(san?'白菊大神':'青木大神')].forEach((letter,i)=>ctx.fillText(letter,0,122+50*i));
  ctx.restore();
 }
 if(san){
  ctx.fillStyle='#a9a493';ctx.fillRect(6,242,54,78);
  ctx.font='bold 20px serif';ctx.fillStyle='#4d473f';
  [...'三ノ峰'].forEach((letter,i)=>ctx.fillText(letter,32,260+21*i));
 }
 ctx.restore();map.needsUpdate=true;
}

function hangBanners(compound,panels,mat,san){
 const p=[],uv=[];
 for(const s of [-1,1]){
  const flag=(u,v)=>{
   const a=san?1.06+.908*v:3.77+.13*v;
   const x=s*a+(u-.5)*(san?.468:.423);
   const y=(san?5.29:4.26)-(san?1.886:2.47)*v+(san?s*(u-.5)*.218:0);
   const z=(san?1.785:2.784)+.041*Math.sin(u*5.4+v*7)*v+.064*v;
   return [x,y,z];
  };
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
   for(const [u,v]of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){
    p.push(...flag(u/4,v/7));uv.push(((s<0?810:922)+u*23)/1024,1-(5+v*44)/320);
   }
  }
  const [x,y,z]=flag(.5,0);
  // Cap and ties follow the leaning head of the cloth.
  const rail=(u,h)=>{const [a,b,c]=flag(u,0);return [a,b+h,c+.01];};
  panels.face([rail(-.13,.025),rail(1.13,.025),rail(1.13,-.024),rail(-.13,-.024)],0xbbac96);
  if(san)panels.box(x,y+.022,z-.172,.035,.106,.37,0x948474);
  else{
   panels.box(s*3.512,2.151,z,.048,4.266,.052,0x918a76);
   panels.box(s*3.337,1.784,z-.177,.413,.056,.394,0x90694a);
  }
 }
 if(san){
  // The small stone name tablet shares the unused hem of the cloth atlas.
  for(const [s,k]of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
   p.push(s*.249,4.81+.922*k,1.818);uv.push((32+18*s)/1024,1-(315-69*k)/320);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const banners=new THREE.Mesh(geo,mat);banners.name='Nobori · paired dedications';
 banners.castShadow=banners.receiveShadow=true;
 compound.add(banners);
}

export function peakCloth(compound,stone,timber,curtain,plaque,san){
 const {map}=curtain.material;
 // Reuse the two original 1024 x 320 canvases. Reserve their outer
 // 224 pixels for the banners so there is no additional sampler.
 paintCloth(map,san);
 const geo=curtain.geometry,{position:p,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),v=uv.getY(i),a=1-Math.abs(x)/1.806;
  const pull=Math.pow(Math.max(0,a),1.9)*(1-v);
  p.setY(i,(v-.5)*.92+.216*pull);
  p.setZ(i,.019*Math.sin(x*19)+.031*Math.sin(28*(v+.3*a))*(1-v));
  uv.setXY(i,(4+uv.getX(i)*785)/1024,1-(1+(1-v)*235)/320);
 }
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 curtain.material.roughness=.94;
 curtain.position.set(0,2.105,1.474);
 plaque.position.set(0,2.922,1.682);
 plaque.scale.set(.737,.538,.49);plaque.rotation.x=.058;
 timber.box(0,2.61,1.451,3.83,.076,.093,0x574132);
 for(const s of [-1,1]){
  timber.box(s*.232,2.922,1.682,.038,.649,.071,0xb48749);
  timber.box(0,2.922+s*.311,1.682,.517,.037,.071,0xb48749);
  timber.box(s*.252,2.924,1.686,.063,.148,.092,0xb08b5a);
  for(const k of [-1,1])timber.box(s*.222,2.922+k*.295,1.692,.091,.065,.102,0xbe995c);
  timber.box(s*1.066,2.904,1.482,.154,.469,.042,0x9e3322);
 }
 hangBanners(compound,stone,curtain.material,san);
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
