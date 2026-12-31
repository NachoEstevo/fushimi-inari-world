import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {streetUV} from './kyoto-avenue-prints.mjs';
import {canalY} from './kyoto-takase-channel.mjs';

export function treesAlongCanal(plan,source){
 const {start:canalStart,stop:canalEnd,tunnel}=plan,trees=[];
 function plant(x,z){
  if(tunnel&&(z<tunnel[0]+3.1&&z>tunnel[1]-4||z< -5014.03&&z> -5039.1))return;
  if(z>canalStart-4||z<canalEnd+3)return;
  if(trees.some(t=>Math.abs(t.z-z)<6.24))return;
  if(plan.bridges.some(b=>Math.abs(z-b.v)<b.width*.5+2.26))return;
  trees.push({x,z,r:3.39+Math.sin(z*.71)*.744,kind:'tree',bank:1});
 }
 for(const [x,z] of source.trees??[]){
  if(x< -218||x> -192||z>canalStart)continue;
  const d=x-plan.east(z);
  if(d>.2&&d<1.088)plant(x,z);
 }
 for(let z=canalStart-7.493;z>canalEnd;z-=9.41+Math.sin(z)){
  if(Math.abs(z-berth)>6.5)plant(plan.east(z)+.837,z);
 }
 return trees;
}

// Keep the low sweeping branches on the canal side. Above the public
// walk, raise only sprays that would dip below a standing pedestrian.
function lift(r,dx,i,clear){
 return !clear&&r*(.592*dx+.552)<1.62?0:Math.max(0,2.241-r*(.458+i*.079));
}
export function trunks(p,trees,ground){
 for(const {x,z,r,clear,lean=1} of trees){
  const y=ground(x,z)-.136;
  const at=(a,b,c)=>[x+r*a*lean,y+r*b,z+r*c];
  const knee=at(-.149,.485,.069),elbow=at(-.283,.771,-.027);
  const rings=[[-.004,0,0,.091],[-.052,.174,.024,.059],[-.149,.485,.069,.055],
   [-.23,.591,.024,.047],[-.283,.771,-.027,.039],[-.193,1.262,.04,.012]];
  const sides=6;
  let last;
  for(const [u,v,w,d] of rings){
   const row=[];
   for(let i=0;i<sides;i++){
    const angle=i*Math.PI*2/sides+z;
    row.push(at(u+d*Math.cos(angle),v,w+d*Math.sin(angle)));
   }
   if(last)for(let i=0;i<sides;i++){
    const j=(i+1)%sides;
    p.quad(last[i],last[j],row[j],row[i],i%2?'#584739':'#514336','paper',.893,.996);
   }
   last=row;
  }
  for(let j=0;j<5;j++){
   const angle=j*2.39996+z,dx=Math.cos(angle),dz=Math.sin(angle);
   const joint=at(-.22+dx*.27,.728+j*.049,dz*.373);
   const start=j%2?elbow:knee;
   const turn=start.map((q,i)=>q*.56+joint[i]*.44+(i===1?.033:.008)*r);
   p.beam(start,turn,.029*r,'#5d483a',4);
   p.beam(turn,joint,.022*r,'#5d483a',3);
   p.beam(joint,at(-.201+dx*.599,.951+j*.079+lift(r,dx,j,clear)/r,dz*.591),.017*r,'#604738',3);
  }
 }
}

export function blossom(root,trees,ground){
 const gardens=[];
 for(const {x,z,r,clear,lean=1}of trees){
  const y=ground(x,z),clusters=[];
  for(let j=0;j<5;j++){
   const a=j*2.39996+z;
   clusters.push([x+r*lean*(Math.cos(a)*.592-.197),y+r*(.948+j*.079)+lift(r,Math.cos(a),j,clear),
    z+r*Math.sin(a)*.592,r*.658,r*.382]);
  }
  clusters.push([x-r*lean*.238,y+r*1.43,z,r*.676,r*.418]);
  const heart=clear?Math.max(r*.909,2.241+.373*r):r*.909;
  clusters.push([x-r*lean*.178,y+heart,z+r*.128,r*.534,r*.291]);
  gardens.push({kind:'cherry',s:Math.round(z*112.39),clusters});
  if(clear)continue;
  for(const i of [-1,1]){
   const a=x+.005,b=y+.213,c=z+i*1.115;
   const hedge=[[a,b,c,.676,.451]];
   if(i*Math.sin(z)>0)hedge.push([a,b,c+i*.72,.514,.311]);
   gardens.push({kind:'verge',s:Math.round(c*227),clusters:hedge});
  }
 }
 const asset=buildNorthGardens({gardens,ground});
 root.add(asset.group);
 const mesh=asset.group.children[0];
 mesh.name='Takase · canal cherry boughs';
 mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 const {position,color,normal}=mesh.geometry.attributes;
 // Store a single per-vertex weight. Recolour only on an actual season
 // change, preserving the darker undersides and evergreen box shrubs.
 const weight=new Float32Array(position.count);
 for(let j=0;j<weight.length;j++){
  if(position.getY(j)-ground(position.getX(j),position.getZ(j))>1.13){
   weight[j]=Math.min(1.16,.117+color.getY(j)*2.117);
   // A common soft sky-facing normal keeps an edge-on spray from
   // cutting a bright paper line across its more shaded neighbours.
   const u=normal.getX(j),v=normal.getY(j)+1.44,w=normal.getZ(j),s=1/Math.hypot(u,v,w);
   normal.setXYZ(j,u*s,v*s,w*s);
  }
 }
 let last;
 function season(mode){
  if(mode===last)return;
  last=mode;
  for(let j=0;j<weight.length;j++){
   const q=weight[j];
   if(!q)continue;
   const v=.5+.5*Math.cos(position.getZ(j)*.284);
   if(mode==='autumn')color.setXYZ(j,q*(.733+.238*v),q*(.144+.26*v),q*(.031+.026*v));
   else color.setXYZ(j,q*(1.072+.221*v),q*(.567+.303*v),q*(.687+.231*v));
  }
  color.needsUpdate=true;
 }
 return {group:asset.group,clear:asset.dispose,season};
}

// Tomohiko Ogawa's public dimensions for the festival boat are 6.5 by
// 1.2 metres. The spring mooring is by the north end of Rissei Hiroba.
// https://traditionalwoodenboat.jpn.org/rissei-takasebune/
// https://traditionalwoodenboat.jpn.org/n-20240312/
export const berth=-4291.24;
export function festivalBoat(root,plan,ground,shops){
 const p=railParts(streetUV);
 const x=plan.west(berth)+1.019,y=canalY(plan,berth,ground);
 const wood='#e4af6d',timber='#956435';
 const ribs=[[-3.25,.219,.309],[-2.56,.459,.128],[-1.93,.549,.047],
  [-1,.594,.019],[.86,.6,.014],[2.02,.565,.062],[2.78,.483,.137],[3.25,.416,.218]];
 function keel(i,side,top){
  const [z,w,h]=ribs[i];
  return [w*side*(top?1:.786),h+(top?.37:-.159),z];
 }
 for(let i=1;i<ribs.length;i++){
  p.quad(keel(i-1,-1),keel(i-1,1),keel(i,1),keel(i,-1),wood);
  for(const side of [-1,1]){
   const a=keel(i-1,side),b=keel(i,side),c=keel(i,side,true),d=keel(i-1,side,true);
   p.quad(a,b,c,d,'#fbc982','wood',.5,1.34);
   p.beam(c,d,.043,wood,4);
   const line=(u,v)=>[u[0]*.3+v[0]*.7+side*.018,u[1]*.3+v[1]*.7,u[2]];
   p.beam(line(a,d),line(b,c),.017,timber,3);
  }
 }
 for(const i of [0,ribs.length-1]){
  p.quad(keel(i,-1),keel(i,1),keel(i,1,true),keel(i,-1,true),wood);
 }
 // The floor boards sit just above the waterline, hiding the water
 // plane and the bottom of the hull when looking down from Bizenjima.
 for(let i=1;i<ribs.length;i++){
  const board=(j,k)=>[k*ribs[j][1]*.932,.112+ribs[j][2]*.51,ribs[j][0]];
  p.quad(board(i-1,-1),board(i-1,1),board(i,1),board(i,-1),'#ca975c','wood');
  p.beam(board(i,-1),board(i,1),.027,timber,4);
 }
 p.beam([.161,.379,-1.981],[.344,.365,1.674],.032,timber,7,true);
 p.box(.355,.367,1.841,.169,.062,.484,'#ae7638',.062);
 for(const [z,w,h]of ribs.slice(1,-1)){
  p.box(0,h+.264,z,w*1.936,.075,.266,wood);
  p.box(0,h+.197,z,w*1.678,.046,.103,timber);
 }
 for(const i of [1,ribs.length-2]){
  const a=keel(i,-1,true),z=berth+a[2]+(i===1?-.729:.683);
  const u=plan.west(z)-.156,v=ground(u,z)-y;
  const end=[u-x,v+.172,z-berth];
  const mid=[(end[0]+a[0])*.5,(end[1]+a[1])*.5-.126,(end[2]+a[2])*.5];
  p.beam(a,mid,.014,'#d9c296',4);p.beam(mid,end,.014,'#d9c296',4);
  p.beam([end[0],v-.13,end[2]],end,.081,'#5a5340',6,true);
 }
 const mesh=p.flush(root,shops.material,'Takase · Rissei festival boat');
 mesh.castShadow=mesh.receiveShadow=false;mesh.position.set(x,y,berth);
 let last,phase=0;
 return {mesh,update(time,options){
  if(!mesh.visible||options?.reducedMotion||options?.blocked){last=undefined;return;}
  if(last!==undefined)phase+=Math.min(.093,Math.max(0,time-last));
  mesh.position.y=y+.011*Math.sin(phase*1.36);
  mesh.rotation.z=.009*Math.cos(phase*.87);
  last=time;
 }};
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
