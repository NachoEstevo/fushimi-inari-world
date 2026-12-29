import * as THREE from 'three';
import {curvedLintel,staticParts} from './mountain-landmarks-geometry.mjs';
import {forestFloor} from './forest-floor.mjs';
import {omatsuGuardian} from './omatsu-guardian.mjs';
import {gourd,omatsuInscriptions,omatsuOffering,omatsuShrub} from './omatsu-offerings.mjs';

export const omatsuAltarId='way/626342326';
const name='Ōmatsu Ōkami · gourd stone';
const sources=['https://livingkyo.com/2145/','https://avantdoublier.blogspot.com/2016/04/blog-post_19.html',
 'https://ameblo.jp/osaka-no-ossan-no-blog/entry-12612956488.html','https://hayabusa8823.hatenablog.com/entry/2021/02/09/070000'];

// Front and side photographs place the gourd above the offerings between
// two bibbed foxes, beyond a stone myōjin gate. The footprint and approach
// belong to OSM. The sculpture dimensions and pieces behind it are inferred.
function registration(features,surfaces){
 const site=features.buildings.find(b=>b.id===omatsuAltarId);
 const lane=features.paths.find(p=>p.id==='way/649037626');
 if(!site||!lane||site.tags.name!=='大松大神')return null;
 const ring=site.points.slice(0,-1);
 if(ring.length!==4)return null;
 const center=ring.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[2]/4],[0,0]);
 let road,min=Infinity;
 for(let i=1;i<lane.points.length;i++){
  const a=lane.points[i-1],b=lane.points[i],dx=b[0]-a[0],dz=b[2]-a[2];
  const t=THREE.MathUtils.clamp(((center[0]-a[0])*dx+(center[1]-a[2])*dz)/(dx*dx+dz*dz||1),0,1);
  const x=a[0]+t*dx,z=a[2]+t*dz,d=Math.hypot(x-center[0],z-center[1]);
  if(d<min){min=d;road=[x,z];}
 }
 if(!road||min<3||min>8)return null;
 const edges=ring.map((a,i)=>{
  const b=ring[(i+1)%4],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  return {dx,dz,len};
 }).sort((a,b)=>a.len-b.len);
 if(edges[0].len<2.64||edges[2].len<3.14)return null;
 const e=edges[0];
 let fx=-e.dz/e.len,fz=e.dx/e.len;
 if(fx*(road[0]-center[0])+fz*(road[1]-center[1])<0){fx=-fx;fz=-fz;}
 const yaw=Math.atan2(fx,fz),world=(u,v)=>[center[0]+fz*u+fx*v,center[1]-fx*u+fz*v];
 const ground=surfaces.terrainHeight??surfaces.height;
 const grade=(u,v)=>ground(...world(u,v));
 // The gate stands at the downhill edge. Terrace courses rise up the hill.
 const floor=Math.max(grade(-1.16,1.22),grade(1.16,1.22));
 if(!Number.isFinite(floor)||!ring.every(q=>Number.isFinite(ground(q[0],q[2]))))return null;
 return {center,yaw,world,grade,floor,road};
}

// Reuse the approach's grain at a coarser scale on the exposed hillside.
// Increase mineral contrast once. No pixel readback or extra remote texture.
function altarGranite(source){
 if(!source?.image?.getContext||typeof document==='undefined')return source;
 const canvas=document.createElement('canvas');
 canvas.width=source.image.width;canvas.height=source.image.height;
 const ctx=canvas.getContext('2d');if(!ctx)return source;
 ctx.filter='contrast(260%) brightness(86%)';
 ctx.drawImage(source.image,0,0);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=source.colorSpace;map.wrapS=source.wrapS;map.wrapT=source.wrapT;map.anisotropy=4;
 map.repeat.set(.58,.84);
 return map;
}

// Soiling concentrates along the uphill joints and under the caps.
function weatherStone(geometry){
 const {position:p,normal:n}=geometry.attributes,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const stain=.5+.5*Math.sin(x*18+y*4+z*3)*Math.cos(y*9+x*4);
  const moss=stain*THREE.MathUtils.clamp(1.2-y-.28*z,0,1);
  const light=.79+.28*stain-.13*moss+.10*n.getY(i);
  colors.push(light*(1-.26*moss),light*(1-.073*moss),light*(1-.40*moss));
 }
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
}

export function buildOmatsuAltar(root,features,surfaces,materials,colliders,{terrainPositions}={}){
 const old=root.getObjectByName(name);if(old)return old.userData;
 const plan=registration(features,surfaces);
 const red=materials.vermilionMat,dark=materials.blackNemakiMat;
 if(!plan||!materials.entryStoneMat||!red||!dark)return null;
 // The stock ishigaki wall material prints joints and moss at wall scale,
 // much too large for a carved guardian. Share the gate's fine granite maps.
 const stone=materials.entryStoneMat.clone();stone.color.set('#f2edde');stone.vertexColors=true;
 stone.map=altarGranite(stone.map);
 const rough=stone.clone();rough.color.set('#c2b9a8');rough.roughness=.96;
 const ink=omatsuInscriptions();
 const {world,grade,yaw,floor,center,road}=plan;
 const terrain=forestFloor(terrainPositions,surfaces.terrainHeight??surfaces.height);
 const support=(u,v)=>(terrain(...world(u,v))??grade(u,v))-floor;
 const group=new THREE.Group();group.name=name;group.position.set(center[0],floor,center[1]);group.rotation.y=yaw;
 const parts=staticParts(group),solids=[];
 function course(x,z,w,d,top,mat,solid=false){
  // Only the visible skirt follows the rendered triangles. Keep the old
  // analytical collider bounds, including their downhill clearance.
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2]);
  const bottom=Math.min(top-.12,...corners.map(([u,v])=>grade(u,v)-floor))-.035;
  const bed=Math.min(bottom,...corners.map(([u,v])=>support(u,v)-.055));
  parts.box(w,top-bed,d,x,(top+bed)/2,z,mat);
  if(solid){const [wx,wz]=world(x,z);solids.push({type:'box',args:[wx,wz,w/2,d/2,yaw,floor+bottom,floor+top,'omatsu_altar']});}
 }
 // Split joints and setback ledges are visible between the orange offerings.
 for(const [z,w,d,top] of [[-.32,2.18,1.83,.38],[-.57,2.03,1.31,.70],[-.79,1.88,.84,1.07]]){
  course(0,z,w,d,top,rough,true);
  parts.box(w+.018,.039,d+.014,0,top-.046,z,rough);
  for(const side of [-1,1])parts.box(w/2-.006,.092,d+.02,side*w/4,top+.022,z,stone);
 }
 gourd(parts,stone,ink);
 for(const side of [-1,1]){
  course(side*.86,.03,.45,.52,.716,stone,true);
  parts.box(.334,.08,.48,side*.804,.747,.03,rough);
  omatsuGuardian(parts,side,rough,red,dark,ink);
  // Low flanking blocks bed into the hillside, below the rear altar.
  for(let i=0;i<4;i++)course(side*1.16,-1.19+i*.47,.217,.46,1.01-i*.16,rough,true);
 }
 for(const [v,y,heights] of [[-.425,1.138,[.345,.52,.45,.409]],[-.015,.768,[.44,.55,.385]],[.446,.448,[.412,.357]]]){
  for(const [i,h] of heights.entries()){
   const x=(i-(heights.length-1)/2)*.441;
   omatsuOffering(parts,x,y,v-.043*(i%2),.186+.67*h,h,red,dark,ink);
  }
 }
 course(0,.802,1.25,.41,.069,rough);
 course(0,1.172,1.32,.337,-.082,stone);
 for(const side of [-1,1]){
  parts.box(.622,.057,.416,side*.315,.087,.802,stone);
  parts.box(.654,.06,.347,side*.33,-.062,1.172,stone);
 }
 course(0,.55,.57,.41,.15,rough,true);
 parts.box(.43,.232,.26,0,.266,.54,rough);parts.box(.46,.030,.29,0,.391,.54,stone);
 parts.box(.34,.126,.014,0,.274,.677,dark);
 for(const y of [.232,.283,.337])parts.box(.33,.012,.02,0,y,.685,rough);
 for(let i=-2;i<=2;i++)parts.box(.011,.115,.016,i*.057,.272,.69,rough);
 parts.box(.47,.022,.307,0,.411,.559,dark);
 // Incense stand on the right and clipped evergreen on the left of
 // the gate, visible from the lane in the front and side photographs.
 parts.beam([.48,.106,.702],[.48,.454,.702],.022,dark,.017,8);
 parts.beam([.48,.448,.702],[.48,.487,.702],.056,rough,.133,12);
 parts.beam([.48,.486,.702],[.48,.499,.702],.138,dark,.138,12);
 if(ink)omatsuShrub(parts,support(-1.055,.632),ink,dark);
 for(const side of [-1,1]){
  const x=side*.86,z=.99,foot=grade(x,z)-floor-.06;
  const seat=support(x,z)+.097;
  course(x,z,.314,.315,seat,rough);
  parts.beam([x,seat-.026,z],[x,seat+.044,z],.139,stone,.124,12);
  // Follow the full circumference with one UV seam. Box projection
  // stretches the granite vertically along a sloping round pillar.
  const start=seat+.025,shaft=new THREE.CylinderGeometry(.099,.112,2.065-start,14);
  const {position,uv}=shaft.attributes;
  shaft.translate(x,(start+2.065)/2,z);
  for(let i=0;i<position.count;i++){
   const t=(position.getY(i)-start)/(2.065-start);
   position.setX(i,position.getX(i)-side*t*.07);
   uv.setXY(i,uv.getX(i)*.47,position.getY(i)*1.14);
  }
  shaft.computeVertexNormals();parts.put(shaft,stone,false);
  const [wx,wz]=world(x,z);solids.push({type:'cylinder',args:[wx,wz,.121,floor+foot,floor+2.14,'omatsu_stone_gate']});
 }
 curvedLintel(parts,2.43,.112,.213,0,2.146,.99,stone,.104);
 curvedLintel(parts,2.29,.063,.185,0,2.060,.99,rough,.071);
 parts.box(2.18,.118,.146,0,1.788,.99,stone);
 parts.box(.267,.49,.093,0,1.986,1.123,dark);
 parts.box(.36,.034,.194,0,2.243,1.126,rough);
 parts.box(.318,.033,.117,0,1.742,1.123,dark);
 for(const side of [-1,1]){
  for(const y of [1.81,2.154])parts.box(.046,.063,.078,side*.14,y,1.125,rough);
 }
 if(ink){
  const sign=new THREE.PlaneGeometry(.235,.45).translate(0,1.985,1.174),uv=sign.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.004+uv.getX(i)*.311,.306+.69*uv.getY(i));
  parts.put(sign,ink,false);
 }
 const stats=parts.flush();
 for(const mesh of group.children)if(mesh.material===stone||mesh.material===rough)weatherStone(mesh.geometry);
 group.userData={osm:omatsuAltarId,sources,center:group.position.toArray(),
  road,gateYaw:yaw,offerings:9,guardians:2,dimensionsInferred:true,...stats};
 root.add(group);colliders.push(...solids);return group.userData;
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
