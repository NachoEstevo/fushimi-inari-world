import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {stoneCourt} from './valley-courts.mjs';
import {valleyLandscape} from './valley-landscape.mjs';
import {kitoden} from './gozendani-kito.mjs';
import {returnResidence} from './gozendani-residence.mjs';
import {sideAltar} from './gozendani-altars.mjs';

const sites=[
 ['kitoden','way/626313696',6.51,6.78],
 ['okumura','way/626313690',2.76,3.70],
 ['rikimatsu','way/626313693',2.79,3.67],
 ['cover','way/1268939061',1.19,.69],
];

function layout(features,[name,id,w,d]){
 const item=features.buildings.find(b=>b.id===id);
 if(!item||item.points.length!==5||item.tags?.building!==(name==='cover'?'roof':'shrine'))return null;
 const ring=item.points.slice(0,4);
 const [x,z]=[0,2].map(i=>ring.reduce((s,p)=>s+p[i]*.25,0));
 const [a,b,c]=ring;
 const dx=b[0]-a[0],dz=b[2]-a[2];
 if(Math.abs(Math.hypot(dx,dz)-w)>.18||Math.abs(Math.hypot(c[0]-b[0],c[2]-b[2])-d)>.18)return null;
 // The upper hall looks away from the two smaller altars photographed
 // behind it. Okumura's opening is aimed at the nearest path junction.
 let yaw=Math.atan2(dz,-dx);
 if(name==='okumura'){
  const branch=features.paths.find(p=>p.id==='way/1445308954')?.points[0];
  if(!branch)return null;
  yaw=Math.atan2(branch[0]-x,branch[2]-z);
 }
 if(name==='cover')yaw=Math.atan2(-dz,dx);
 const cs=Math.cos(yaw),sn=Math.sin(yaw);
 const world=(u,v)=>[x+cs*u+sn*v,z-sn*u+cs*v];
 return {x,z,world,yaw};
}

// A small stone landing wraps the hall. Without a level pad, the mountain
// rises more than a metre through its doors and side rails. The falloff
// stops inside the ring of paths. Source DEM elevations and OSM way nodes
// stay unchanged. https://jinjafan.jp/img/shrine/kyoto/2601658/2601658_66.jpg
export function makeKitodenGrade(features){
 const plan=layout(features,sites[0]);
 if(!plan||Math.hypot(plan.x-1032.92,plan.z+259.739)>.02)return null;
 const {x,z,yaw}=plan,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const {smoothstep,lerp}=THREE.MathUtils;
 // The common level follows the DEM 0.7 m towards the front of the hall.
 const level=149.786;
 function height(px,pz,h){
  const dx=px-x,dz=pz-z,u=dx*cs-dz*sn,v=dx*sn+dz*cs;
  const lateral=smoothstep(u,-4.65,-2.48)*(1-smoothstep(u,2.5,5.52));
  const slope=smoothstep(v,-4.015,-1.13)*(1-smoothstep(v,2.621,6.327));
  return lerp(h,level-.034*v,lateral*slope);
 }
 return {bounds:[1025,1041,-268,-253],height,level};
}

function wayside(root,plan,materials,colliders){
 const {x,z,yaw,level:y,world}=plan;
 const group=new THREE.Group(),panels=precinctPanels(),{box,face}=panels;
 group.position.set(x,y,z);group.rotation.y=yaw;
 for(const s of [-1,1]){
  const [u,v]=world(.426*s,0);
  box(.426*s,-.02,0,.137,.412,.135,0x858075);
  box(.426*s,.986,0,.097,1.692,.096,0x815a40);
  colliders.push({type:'cylinder',args:[u,v,.069,y-.08,y+1.909,'gozendani_roof_post']});
  const p=(k,l,n)=>[k*.582,l,n*.332*s];
  face([p(-1,1.904,1),p(1,1.904,1),p(1,2.128,0),p(-1,2.128,0)],0x4a5552);
  face([p(-1,1.855,1),p(1,1.855,1),p(1,2.074,0),p(-1,2.074,0)],0x81563b);
  box(0,1.882,s*.319,1.164,.062,.053,0x5d412e);
  box(s*.463,1.83,0,.091,.132,.591,0x7a5231);
  face([p(s,1.879,1),p(s,1.879,-1),p(s,2.126,0)],0x795237);
 }
 box(0,2.131,0,1.166,.074,.102,0x434542);
 box(0,1.754,0,1.107,.093,.1,0x705036);
 const triangles=panels.finish(group,materials,'Gozendani · covered posts');
 root.add(group);
 return {center:[x,y,z],triangles,batches:1};
}

function altar(root,plan,legacy,colliders,atlas,surfaces,name){
 const {x,z,yaw,level,world}=plan,main=name==='kitoden',oku=name==='okumura';
 const group=new THREE.Group(),panels=precinctPanels(plan.world),materials=legacy.materials;
 const floor=level+(main?.177:.03);
 group.position.set(x,floor,z);group.rotation.y=yaw;group.name='Gozendani · '+name;
 const cloth=main?kitoden(group,panels,atlas):sideAltar(group,panels,atlas,oku);
 const structure=panels.finish(group,materials,group.name+' structure');
 const facade=group.children[0];
 if(main){
  const data={reach:2.49,title:'Gozendani · Kitōden',language:'en',prompt:'Visit the prayer hall',
   description:'Offerings for the three sacred peaks are presented here.',
   directAction:()=> 'This prayer hall serves the three sacred peaks of Inariyama.'};
  facade.userData.interactable=data;legacy.interactables.push(facade);
 }
 // The temple landing joins the west path. Each of the two smaller
 // shrines has its own short, narrow approach from the upper path.
 const bounds=main?[-2.916,6.49,-1.855,4.068,2.707,1.329]:[-.889,.889,1.097,oku?8.912:6.844];
 const paving=stoneCourt(group,materials,surfaces,world,floor,bounds);
 colliders.push({type:'box',args:[x,z,main?1.708:1.149,main?1.823:.809,yaw,floor-.7,floor+2.756,'gozendani_'+name]});
 root.add(group);
 return {center:[x,floor,z],yaw,triangles:cloth+structure+paving,batches:group.children.length,paving};
}

export function gozendaniUpper(root,features,surfaces,legacy,colliders,atlas){
 const result={builtIds:[]};
 if(!surfaces.renderedFloor||!surfaces.height)return result;
 for(const spec of sites){
  const [name,id]=spec,plan=layout(features,spec);
  if(!plan)continue;
  plan.level=surfaces.renderedFloor(plan.x,plan.z);
  if(!Number.isFinite(plan.level))continue;
  result[name]=name==='cover'?wayside(root,plan,legacy.materials,colliders):altar(root,plan,legacy,colliders,atlas,surfaces,name);
  if(name==='kitoden')result.woodland=valleyLandscape('kito',root,legacy.materials,surfaces,plan.world);
  result.builtIds.push(id);
 }
 result.residence=returnResidence(root,features,surfaces,legacy.materials,colliders);
 if(result.residence)result.builtIds.push(result.residence.id);
 return result;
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
