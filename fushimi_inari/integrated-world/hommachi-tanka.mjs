import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {surveyHommachiLot} from './hommachi-shell.mjs';
import {districtTrace} from './hommachi-lanes.mjs';
import {counterGlass} from './hommachi-glass.mjs';
import {tankaPigments,tankaUV} from './hommachi-tanka-print.mjs';
import {tankaFront} from './hommachi-tanka-front.mjs';
import {tankaRoof} from './hommachi-tanka-roof.mjs';

const id='way/626177626',name='Hommachi · Tanka';
const row=[-162.99,-367.922,-186.681,-363.759,6,0,4.17,'clay'];
const stone='#b5b0a9',timber='#503932';

function southWall(d){
 // Low block base and smooth upper gable seen from the parking entrance.
 // https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/images/tanka-a-5-2.JPG
 const wall=-4.081;
 const side=(x,y,z,w,h,tint,id)=>d.quad([x,y,z-w],[x,y,z],[x,y+h,z],[x,y+h,z-w],tint,id,.53,1);
 for(let j=0;j<5;j++){
  const z=-.022-j*2.056;
  side(wall,-.561,z,2.056,1.72,stone,'brickField');
  side(wall-.016,1.15,z,2.056,.042,'#706b61','paper');
 }
 side(wall,3.029,-7.941,1.028,.65,timber,'slats');
 d.block(-4.112,1.491,-.234,.084,3.086,.093,'#84857e','paper','post');
 for(const h of [.348,1.278,2.584])d.block(-4.112,h,-.232,.12,.038,.111,'#4c4540');
 d.block(-4.139,2.6,-.425,.225,.056,.32,'#705040');
 // The amber lip, domed face and two-tone horizon of the small street
 // mirror are static. It has no render target and no camera dependency.
 const at=(u,y,depth)=>[-4.351-.674*depth+u*.739,2.536+y,-.396+.739*depth+.674*u];
 const p=(a,r,h)=>at(Math.sin(a)*r,Math.cos(a)*r,h);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,b=a+Math.PI/8;
  d.quad(p(a,.242,0),p(b,.242,0),p(b,.214,.035),p(a,.214,.035),'#db5b2e');
  const sky=(a+b)/2;
  const tint=Math.cos(sky)>.4?'#c9e1e7':Math.cos(sky)>-.2?'#9c9383':'#888079';
  d.quad(p(a,.214,.035),p(b,.214,.035),p(b,.145,.057),p(a,.145,.057),tint,'paper',.54,1.22);
  d.triangle(p(a,.145,.057),p(b,.145,.057),at(0,.022,.072),tint);
  d.triangle(p(a,.242,0),p(b,.242,0),p(0,0,-.04),'#9d4e32');
 }
 for(const s of [-1,1]){
  d.quad(at(s*.196,-.019,.053),at(s*.079,.019,.074),at(s*.071,.06,.074),at(s*.177,.126,.048),'#d4b694','slats');
  d.quad(at(s*.076,.013,.074),at(s*.194,-.023,.061),at(s*.129,-.139,.057),at(s*.11,-.15,.057),'#e6dcc0');
 }
 d.quad(at(-.133,.029,.076),at(-.11,.028,.076),at(-.024,.158,.067),at(-.031,.154,.067),'#f0ffff');
}

function shell(d,lot,solids){
 const {mid:[cx,cz],normal:[nx,nz],ring,low,floor,h}=lot;
 const local=ring.map(([x,z])=>[(x-cx)*nz-(z-cz)*nx,(x-cx)*nx+(z-cz)*nz]);
 const top=3.048;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
  // The wooden board projects 24.6 cm. Keep a visitor's shoulder clear
  // of it and the lower hem while retaining the original inner boundary.
  const offset=i?0:.098;
  solids.push({type:'box',args:[(a+x)/2+nx*offset,(b+z)/2+nz*offset,Math.hypot(a-x,b-z)/2,
   .062+offset,-Math.atan2(b-z,a-x),low,floor+h,'hommachi_tanka']});
  if(!i)continue;
  const [l,q]=local[i],[r,t]=local[(i+1)%ring.length];
  const point=(k,y)=>[l+k*(r-l),y,q+k*(t-q)];
  const panels=Math.ceil(Math.hypot(a-x,b-z)/4.79);
  for(let j=0;j<panels;j++){
   const y=low-floor;
   d.quad(point(j/panels,y),point((j+1)/panels,y),point((j+1)/panels,top),point(j/panels,top),'#e8e3d9','limewash',.39,1);
   d.quad(point(j/panels,top),point((j+1)/panels,top),point((j+1)/panels,top+.079),point(j/panels,top+.079),timber,'board');
  }
 }
 const cap=(k,y)=>[local[k][0],y,local[k][1]];
 const apex=k=>[local[k][0],top+.077,Math.min(-1.249,local[k][1])];
 for(const [i,j,k]of THREE.ShapeUtils.triangulateShape(local.map(p=>new THREE.Vector2(...p)),[]))
  d.triangle(apex(i),apex(j),apex(k),'#544f4c');
 for(const s of [-1,1]){
  const x=4.018*s;
  const a=(y,z)=>[x,y,z];
  d.quad(a(3.073,-8.086),a(3.073,-1.231),a(4.152,-1.231),a(4.152,-8.086),'#f4ede0','limewash',.98,.75);
 }
 d.quad([-4.021,3.071,-8.072],[4.021,3.071,-8.072],[4.021,4.14,-8.072],[-4.021,4.14,-8.072],'#c0b7a3','wall');
 d.quad(cap(0,low-floor),cap(1,low-floor),cap(1,.052),cap(0,.052),stone,'paper');
 southWall(d);
}

function apron(d,lot,axis){
 const {mid:[cx,cz],normal:[nx,nz],floor,w}=lot;
 function edge(u,h){
  const z=cz-u*nx,[a,b]=axis(z);
  const x=a-cx-3.02;
  return [x*nz+u*nx*nx,b-floor+h,x*nx-u*nx*nz];
 }
 for(let i=0;i<4;i++){
  const a=w*(i/4-.5),b=a+w/4;
  const l=edge(a,.043),r=edge(b,.043);
  d.quad(l,r,[b,0,.012],[a,0,.012],'#cdc9bf','paving',1,.59);
  d.quad(edge(a,-.573),edge(b,-.573),r,l,'#8c847d','paper',.44,.972);
 }
 for(const s of [-1,1]){
  const x=s*w/2;
  d.quad(edge(x,-.573),edge(x,.043),[x,0,-.028],[x,-.682,-.028],'#857d72','paper');
 }
}

export function buildHommachiTanka(root,features,surfaces,shops,parking,colliders=[]){
 const old=root.getObjectByName(name);
 if(old)return old.userData;
 const empty={built:false,builtIds:[]};
 if(!shops?.built||!Array.isArray(parking?.pools)||!surfaces?.terrainHeight)return empty;
 const source=root.children.find(g=>g.userData===shops)?.children[0]?.material;
 const trace=districtTrace(features,surfaces);
 const b=features.buildings.find(o=>o.id===id);
 if(!source||!trace||b?.tags?.name!=='伏見人形 丹嘉')return empty;
 for(const group of root.children)for(const key of group.userData.builtIds??[])if(key===id)return empty;
 const lot=surveyHommachiLot(b,row,trace,surfaces.terrainHeight);
 if(!lot||Math.abs(lot.w-8.12765)>.017||Math.abs(lot.normal[1]+.02018)>.002)return empty;
 // The street is on a bank. Pitch the shop paving gently down to the
 // threshold, within the 30 cm support window at the lower, north end.
 lot.floor=Math.min(lot.floor,...lot.ring.slice(0,2).map(([x,z])=>surfaces.terrainHeight(x,z)+.287));
 const group=new THREE.Group(),pending=[],glass=counterGlass();
 group.name=name;
 const d=merchantDisplay(lot.mid,lot.normal,lot.floor);
 const paint=merchantDisplay(lot.mid,lot.normal,lot.floor,tankaUV);
 shell(d,lot,pending);
 const paving=merchantDisplay(lot.mid,lot.normal,lot.floor);
 apron(paving,lot,trace.axis);
 tankaFront(d,paint,glass.at(lot));
 tankaRoof(d);
 for(const [builder,material,suffix]of [[d,source,'house'],[paint,tankaPigments(),'pigments'],[paving,source,'threshold']]){
  const mesh=new THREE.Mesh(builder.finish(),material);
  if(builder===paving){mesh.userData.publicWalkSupport=true;mesh.userData.publicWalkRise=.3;}
  mesh.name=name+' · '+suffix;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 glass.attach(group);
 const [nx,nz]=lot.normal,[x,z]=lot.mid;
 for(const [u,w]of [[-3.2,1.38],[1.534,2.007]])parking.pools.push({
  x:x+u*nz+.085*nx,z:z-u*nx+.085*nz,nx,nz,w,power:.56
 });
 let triangles=0;
 for(const {geometry:g}of group.children)triangles+=(g.index??g.attributes.position).count/3;
 group.userData={built:true,builtIds:[id],drawBatches:group.children.length,triangles,collidersAdded:pending.length,
  provenance:'Kyoto City, Tanka, 1–043. OSM footprint and PLATEAU 2025. See docs/hommachi-tanka.md.'};
 colliders.push(...pending);root.add(group);
 return group.userData;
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
