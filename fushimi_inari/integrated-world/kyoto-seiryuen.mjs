import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {paving} from './kyoto-north-ground.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {lighting} from './kyoto-kiyomizu-finish.mjs';
import {oak,ink} from './kyoto-kiyomizu-timber.mjs';
import {courtHeight,gardenLevel as deck} from './kyoto-seiryuen-access.mjs';
import {arcade,seiryuenUV,shopFinish} from './kyoto-seiryuen-shops.mjs';
import {pondGarden,pondTrees,trees} from './kyoto-seiryuen-garden.mjs';

const lanterns=[[789.38,-3334.91],[792.053,-3343.47],[795.34,-3338.76],[782.04,-3343.51]];
function lamp(p,x,y,z){
 p.box(x,y+.061,z,.74,.301,.74,'#8d8b77');
 p.beam([x,y+.162,z],[x,y+1.124,z],.151,'#857765',6);
 p.box(x,y+1.128,z,.682,.184,.681,'#a5977d');
 p.box(x,y+1.447,z,.494,.558,.493,ink);
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2;
  p.panel(x+.252*Math.sin(a),y+1.423,z+.252*Math.cos(a),.349,.338,'lantern','#fff',a);
 }
 p.box(x,y+1.772,z,.876,.212,.873,'#76765a');
 p.box(x,y+1.918,z,.671,.149,.66,'#858056');
 p.beam([x,y+1.97,z],[x,y+2.194,z],.132,'#7d7c60',6,true);
}
function walk(root,ground,material){
 const b=paving(ground),grade=(x,z)=>courtHeight(x,z,ground);
 const area=(x,z,u,v,h,t,level=grade)=>b.paint([[x,z],[u,z],[u,v],[x,v]],h,t,false,level);
 const granite=0xb5aea4;
 area(765.06,-3342.87,766,-3339.68,.083,granite,ground);
 for(const [x,u] of [[766,771],[771,776],[776,780.79],[780.79,784],[784,787],[787,789.4],[789.4,792.86]]){
  const narrow=x<780.79;
  area(x,narrow?-3343.17:-3344.43,u,narrow?-3339.49:-3334,0,granite);
  for(const s of [-1,1]){
   const z=narrow?s<0?-3343.19:-3339.68:s<0?-3344.51:-3334.31;
   area(x,z,u,z+.211,.013,0x817969);
  }
 }
 area(792.86,-3340.94,795.28,-3337.52,0,granite);
 b.paint([[778,-3363],[818,-3363],[818,-3320],[778,-3320]],-.016,0x7a874c);
 const mesh=b.mesh(material,'Kyoto · Seiryūen granite walk');
 mesh.receiveShadow=false;textureFloor(mesh.geometry);root.add(mesh);return mesh;
}
function walls(p,ground){
 for(const [x,z] of lanterns)lamp(p,x,courtHeight(x,z,ground),z);
 const side=(x,z,u,v)=>{
  const a=courtHeight(x,z,ground),b=courtHeight(u,v,ground);
  p.quad([x,a-3,z],[u,b-3,v],[u,b,v],[x,a,z],'#827567','stone',.51,.96);
 };
 for(const z of [-3343.17,-3339.49])side(766,z,780.79,z);
 for(const z of [-3344.43,-3334])side(780.79,z,792.86,z);
 for(const z of [-3340.94,-3337.52])side(792.86,z,795.28,z);
 side(792.86,-3344.43,792.86,-3334);side(795.28,-3340.94,795.28,-3337.52);
 for(const z of [-3343.38,-3339.23]){
  for(let j=0;j<4;j++){
   const x=768.42+j*1.47,h=courtHeight(x,z,ground);
   p.panel(x,h+1.392,z,1.427,2.774,'lattice','#dbc6a8',z< -3340?0:Math.PI);
   p.box(x+.729,h+1.434,z,.104,3.09,.131,oak);
  }
 }
 for(const [x,z,v] of [[792.756,-3344.292,-3341.04],[795.17,-3340.88,-3337.59],[792.756,-3337.43,-3334.08]]){
  p.beam([x,deck+.81,z],[x,deck+.81,v],.078,oak);
  for(let j=0;j<4;j++){
   const b=z+(v-z)*j/3;
   p.beam([x,deck,b],[x,deck+.94,b],.096,ink,5,true);
  }
 }
 for(const x of [783.91,786.79]){
  p.box(x,deck-.27,-3333.92,2.543,.183,.671,oak);
  for(const s of [-1,1])p.box(x+s*.851,deck-.647,-3333.92,.115,.78,.514,ink);
 }
}
function patio(){
 return gardenFinish('Seiryūen',756,-3367,76,mark=>{
  for(const [x,z,r] of trees){
   mark(x-1.27,z+1.17,r*1.7,r*1.68,.57);mark(x,z,r*.91,r*.98,.75);
  }
  for(const [x,z] of lanterns){
   mark(x,z,1.35,1.03,.86);mark(x,z,4.71,4.53,0,.96);
  }
  for(let x=769;x<780;x+=2.73){
   for(const z of [-3343.12,-3339.31])mark(x,z,3.83,2.94,.61);
  }
  for(const x of [783,786,789])for(const z of [-3345.1,-3333.01])mark(x,z,3.91,3.83,.61);
  mark(767.42,-3341.3,2.36,3.71,.64,.31);
 });
}
export function drawSeiryuen(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group();
 group.add(root);
 for(const [x,z] of lanterns)block(x,z,.67,.67);
 cover.push({id:'seiryuen-entrance',floor:74.06,roofY:77.98,
  points:[[766,74,-3343.12],[768.92,74,-3343.12],[768.92,74,-3339.42],[766,74,-3339.42]]});
 const sections=[
  {name:'Seiryūen shops',x:779,z:-3341,w:13,d:22,r:78,lod:21,draw:arcade},
  {name:'Seiryūen garden',x:802,z:-3342,w:19,d:21,r:47,lod:17,draw:pondGarden},
  {x:786,z:-3341,w:25,d:21,r:39,draw:walk},
  {x:802,z:-3342,w:19,d:21,r:67,draw:pondTrees}
 ];
 let finish,floor,treesMesh,light=0;
 function build({draw,name},full){
  if(draw===walk){
   floor=patio();floor.setLight(light);return walk(root,ground,floor.material);
  }
  if(draw===pondTrees){
   treesMesh=pondTrees(ground);root.add(treesMesh.group);return treesMesh.group;
  }
  if(!finish){finish=shopFinish();finish.setLight(light);}
  const p=railParts(draw===arcade?seiryuenUV:templeUV);
  const pool=draw(p,ground,full,waterMaterial??paint.material);
  if(draw===arcade)walls(p,ground);
  const mesh=p.flush(root,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  lighting(mesh.geometry,ground);
  if(pool)mesh.add(pool);
  return mesh;
 }
 return siteStages(root,sections,build,value=>{
  light=value;finish?.setLight(value);floor?.setLight(value);
 },()=>{
  floor?.dispose();finish?.dispose();treesMesh?.dispose();
 });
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
