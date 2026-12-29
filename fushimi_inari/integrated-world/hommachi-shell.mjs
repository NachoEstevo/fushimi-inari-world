import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';
import {hommachiHome,sideBays} from './hommachi-houses.mjs';

export function surveyHommachiLot(b,row,trace,ground){
 const src=b.points;
 if(!row||!b.id.startsWith('way/')||b.tags?.religion||b.tags?.height||src?.length!==row[4]+1)return;
 const points=src.slice(0,-1);
 if(!matchesStreetSurvey(points,row)||Math.hypot(src.at(-1)[0]-row[0],src.at(-1)[2]-row[1])>.02)return;
 const [,,,,n,i,h,kind,tint,line]=row;
 const ring=points.map(([x,,z],k)=>[line&&(k===i||k===(i+1)%n)?line:x,z]);
 return houseFrame(b.id,ring,i,h,kind,tint,trace,ground);
}

export function houseFrame(id,ring,i,h,kind,tint,trace,ground){
 const area=polygonArea(ring),n=ring.length;
 const [x,z]=ring[i],[a,bz]=ring[(i+1)%n],w=Math.hypot(a-x,bz-z);
 const mid=[(x+a)/2,(z+bz)/2],side=Math.sign(area);
 const normal=[side*(bz-z)/w,side*(x-a)/w];
 const grades=ring.map(([x,z])=>ground(x,z));
 const floor=trace.axis(mid[1])[1]+.069,low=Math.min(...grades,floor)-.31;
 if(!Number.isFinite(low+floor)||Math.abs(area)<10||w<3.24||Math.abs(normal[0])<.995||
    normal[0]*(trace.axis(mid[1])[0]-mid[0])<3.21)return;
 return {id,ring,i,h,kind,tint,mid,w,normal,low,floor,side};
}

function shell(d,lot,colliders){
 const {ring,i,h,kind,tint,normal,low,floor,side}=lot;
 const cap=kind==='futaba'?3.401:kind==='spice'?2.949:h;
 const sill=floor+cap;
 const triangles=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]);
 const top=j=>[ring[j][0],sill,ring[j][1]];
 // The two shop roofs pitch up from the fascia. The flat cap remains
 // behind the ridge, keeping the open bays in shade.
 for(const [a,b,c]of triangles)d.triangle(top(a),top(c),top(b),'#797472');
 for(let j=0;j<ring.length;j++){
  const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length],dx=u-x,dz=v-z;
  const len=Math.hypot(dx,dz),mx=(x+u)/2,mz=(z+v)/2;
  const yaw=-Math.atan2(dz,dx);
  colliders.push({type:'box',args:[mx,mz,len/2,.054,yaw,low,sill,'hommachi_house_'+lot.id.slice(4)]});
  if(j===i)continue;
  const visible=(len>3||kind==='barber'&&j===3)&&(Math.abs(mx+157.32)<18||kind==='white'&&j===3);
  const n=[side*dz/len,-side*dx/len];
  const handed=side<0?-1:1;
  const a=handed<0?x:u,b=handed<0?u:x,c=handed<0?z:v,r=handed<0?v:z;
  const split=visible?Math.max(1,Math.ceil(len/5)):1;
  for(let k=0;k<split;k++){
   const pt=(j,y)=>[a+(b-a)*j/split,y,c+(r-c)*j/split];
   const shade=sill-Math.min(1.368,(sill-low)*.28);
   d.quad(pt(k,low),pt(k+1,low),pt(k+1,shade),pt(k,shade),tint,'limewash',.355,.97);
   d.quad(pt(k,shade),pt(k+1,shade),pt(k+1,sill),pt(k,sill),tint,'limewash',.97,.65);
  }
  const lip=(x,z,height)=>[x+n[0]*.014,height,z+n[1]*.014];
  d.quad(lip(a,c,sill-.18),lip(b,r,sill-.18),lip(b,r,sill+.002),lip(a,c,sill+.002),'#514c46','board',.6,1);
  if(!visible||Math.abs(normal[0]*n[0]+normal[1]*n[1])>.7)continue;
  const trim=sideBays(lot,[mx,mz],n,len,cap);
  if(trim)lot.returns.push(trim);
 }
}

function apron(d,lot,trace){
 const {mid:[x,z],normal:[nx,nz],w,floor,kind}=lot;
 const outer=(s,y)=>{
  const v=z-s*nx*(w*.5-.01),[u,t]=trace.axis(v);
  return [u-Math.sign(nx)*3.076,t+y,v];
 };
 const back=(s,y)=>[x+s*nz*(w*.5-.01),floor+y,z-s*nx*(w*.5-.01)];
 const a=outer(-1,.043),b=outer(1,.043),c=back(1,0),e=back(-1,0);
 const pale=['tea','spice','sugita','rental'].includes(kind);
 d.quad(a,b,c,e,pale?'#d2ccc2':'#a19e96','paving',.98,.52);
 d.quad(outer(-1,-.224),outer(1,-.224),b,a,'#787671','paper',.32,.96);
 for(const s of [-1,1])d.quad(outer(s,-.54),back(s,-.54),back(s,0),outer(s,.043),'#716e67');
}

export function hommachiRow(group,label,material,row,trace,pending,front,courts=null){
 const base=merchantDisplay([0,0],[0,1],0),parts=[];
 for(const lot of row){
  const d=merchantDisplay(lot.mid,lot.normal,lot.floor);
  lot.returns=[];
  shell(base,lot,pending);apron(base,lot,trace);
  if(!front(d,lot))hommachiHome(d,lot);
  parts.push(...lot.returns,d.finish());delete lot.returns;
 }
 if(courts)parts.push(courts);
 parts.push(base.finish());
 const g=mergeGeometries(parts);
 parts.forEach(part=>part.dispose());
 const mesh=new THREE.Mesh(g,material);
 mesh.castShadow=mesh.receiveShadow=true;mesh.name=label;group.add(mesh);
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
