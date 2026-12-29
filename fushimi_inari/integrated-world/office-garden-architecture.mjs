import {timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';

const cedar=0x684b35,shade=0x46362d,bark=0x66514a;
// The two east-facing garden spans share their ground-floor registration
// with precinct-north-context. Maniwa's 007, 009 and 011 show the paired
// gables over the long upper glazing, with a lower return to the right.
// https://maniwa.sakura.ne.jp/work/works-pic/wj2010-fushimishamusho/wj2010-fushimishamusho.html
function wall(face,[x,z],[bx,bz]){
 const length=Math.hypot(bx-x,bz-z),dx=(bx-x)/length,dz=(bz-z)/length;
 const pt=(u,y,out)=>[x+dx*u+dz*out,y,z+dz*u-dx*out];
 const panel=(a,b,low,high,out,tint,lit=1)=>face(
  [pt(a,low,out),pt(b,low,out),pt(b,high,out),pt(a,high,out)],tint,lit);
 return {length,pt,panel};
}

function gable(face,pt,u,y,half,rise){
 // At the front, a deep open bargeboard above a recessed plaster triangle.
 // The slopes run back into the principal roof, with no second wall below.
 const eave=1.44,p=(s,t,out,offset=0)=>pt(u+s*half*(1-t),y+rise*(.73*t+.27*t*t)+offset,out);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const a=i*.25,b=a+.25;
   face([p(s,a,eave),p(s,a,-3.98),p(s,b,-3.98),p(s,b,eave)],bark);
   face([p(s,a,eave,-.16),p(s,b,eave,-.16),p(s,b,eave),p(s,a,eave)],shade);
   face([p(s,a,eave,-.16),p(s,a,.86,-.16),p(s,b,.86,-.16),p(s,b,eave,-.16)],cedar,.72);
   face([p(s,a,eave+.013,-.048),p(s,b,eave+.013,-.048),p(s,b,eave+.013,.01),p(s,a,eave+.013,.01)],0xb69968);
   const r=t=>pt(u+s*half*(1-t),y-.1,.89);
   face([r(a),r(b),p(s,b,.89),p(s,a,.89)],0xe9cc94,.89);
  }
 }
 const edge=(x,h)=>pt(u+x,y+h,.95);
 face([edge(-half,-.12),edge(half,-.12),edge(half,.045),edge(-half,.045)],cedar);
 face([edge(-.074,0),edge(.074,0),edge(.074,rise),edge(-.074,rise)],cedar);
 face([edge(-.136,rise-.08),edge(0,rise-.34),edge(.136,rise-.08)],0xbca160);
}

function gallery(face,{endpoints:[a,b],base,bays,pond}){
 const {length,pt,panel}=wall(face,a,b),step=length/bays;
 const south=pond==='way/626313851',eave=base+(south?5.68:4.91);
 const sill=base+3.11,top=eave-.21;
 // Close the plinth down past the stepped pond bed. The existing lower
 // windows stay exposed all the way from their original cill to the rail.
 panel(0,length,base-1.38,base+.26,.111,0x706b61);
 panel(0,length,base+.26,base+.351,.125,shade);
 panel(0,length,base+2.98,eave+.12,.158,south?0x4f5044:0xe5d6b9,.9);
 for(let i=0;i<bays;i++){
  const l=step*i+.065,r=step*(i+1)-.065,u=(r+l)*.5;
  // The original mullions stand proud of the glass by 3–5 cm. Leave
  // them exposed around the warmer inset screens behind the gallery.
  if(i%5===1||i%5===2){
   panel(l,r,base+.753,base+2.244,.102,0xab9975,.8+.14*Math.sin(i));
   panel(l,r,base+1.828,base+1.859,.108,shade);
  }
  if(south){
   panel(l,r,sill,top,.17,0x596c69,.92+.25*Math.sin(i*2.3));
   panel(l,r,sill,top-.92,.18,i===3||i===9?0xa79578:0x485657,.95+.16*Math.sin(i*1.8));
   panel(u-.023,u+.023,sill,top,.184,shade);
   panel(l,r,top-.38,top-.344,.189,shade);
   panel(u-.02,u+.02,sill,sill+.81,.51,shade);
  }else{
   panel(l,r,sill+.52,top-.27,.168,cedar,.72);
   for(let j=1;j<8;j++){
    const x=l+(r-l)*j/8;
    panel(x-.024,x+.024,sill+.52,top-.27,.179,shade);
   }
  }
  const post=i*step+.011;
  panel(post-.061,post+.061,sill-.12,eave,.204,cedar);
  face([pt(post+.061,sill,.157),pt(post+.061,sill,.204),pt(post+.061,eave,.204),pt(post+.061,eave,.157)],shade);
  if(south)panel(post-.027,post+.027,sill,sill+.81,.51,shade);
 }
 for(const y of [sill-.11,top])panel(-.04,length+.04,y,y+.138,.227,shade);
 if(south){
  for(const h of [.09,.49,.81])panel(0,length,sill+h,sill+h+.043,.524,shade);
  face([pt(0,sill,.141),pt(length,sill,.141),pt(length,sill,.559),pt(0,sill,.559)],0x927257);
 }
 for(const end of [0,length])face([pt(end,sill-.1,.175),pt(end,sill-.1,-3.3),
  pt(end,eave+.08,-3.3),pt(end,eave+.08,.175)],0xe1cdaa);
 const [x,,z]=pt(length/2,0,-4.04),yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);
 ochayaRoof(face,base,[x,z,length+.86,10.38,yaw,eave-base,south?1.89:1.28,'stage']);
 if(south)for(const u of [4.31,length-4.31])gable(face,pt,u,eave,3.86,1.69);
 else gable(face,pt,5.13,eave,3.49,1.13);
}

// Low rendered land can fall away behind the office stair, especially
// at the break of grade. Follow the actual triangulated surface here.
function returnEdge(face,floor,datum,left,right){
 const {length,pt,panel}=wall(face,left,right);
 const [cx,cy,cz]=datum.center,[ax,az]=datum.grade;
 const eave=([x,z])=>cy+ax*(x-cx)+az*(z-cz)+4.3;
 const e=(u,h,r)=>pt(u,eave(left)+(eave(right)-eave(left))*u/length+h,r);
 const steps=Math.ceil(length/.81);
 for(let i=0;i<steps;i++){
  const a=length*i/steps,b=length*(i+1)/steps;
  const ys=[a,(a+b)/2,b].map(u=>{const [x,,z]=pt(u,0,.135);return floor(x,z)});
  if(!ys.every(Number.isFinite))continue;
  const high=Math.max(...ys)+.32;
  panel(a,b,Math.min(...ys)-.67,high,.107,0x767267,.87+.13*Math.sin(3.71*i));
  panel(a,b,high-.07,high,.129,0x999182);
  panel(a,b,high,high+.46,.079,cedar,.86+.1*Math.sin(i*4.13));
  panel(a,b,high+.46,high+.542,.096,shade);
 }
 if(length<2)return;
 face([e(0,-1.18,.099),e(length,-1.18,.099),e(length,-.53,.099),e(0,-.53,.099)],shade);
 const slats=Math.floor(length/.156);
 for(let j=0;j<slats;j++){
  const u=j*length/slats+.045;
  face([e(u,-1.18,.127),e(u+.06,-1.18,.127),e(u+.06,-.52,.127),e(u,-.52,.127)],0x906e4a);
 }
 for(const u of [0,length])face([e(u,-.27,.635),e(u,0,.635),e(u,.23,-.171),e(u,-.18,-.171)],cedar);
 face([e(0,-.27,.635),e(length,-.27,.635),e(length,0,.635),e(0,0,.635)],cedar);
 face([e(0,0,.635),e(length,0,.635),e(length,.23,-.171),e(0,.23,-.171)],0x606969);
 face([e(0,-.27,.635),e(length,-.27,.635),e(length,-.18,0),e(0,-.18,0)],shade);
}

// One combined compound solid in PLATEAU 2025, bldg_05a53c1e-55fc-431b-
// a7e8-0600d6018950. Preserve both OSM rings. The tile ridges follow
// the GSI orthophoto. Neither a specific use nor a doorway is inferred.
function northWing(face,features,floor,id){
 const building=features.buildings.find(b=>b.id===id);
 if(building?.tags?.building!=='yes')return;
 const ring=building.points.slice(0,-1).map(([x,,z])=>[x,z]);
 const large=id==='way/626177622';
 if(ring.length!==(large?21:5)||ring.some(([x,z])=>!(x>61&&x<91&&z> -137&&z< -108)))return;
 const ground=ring.map(([x,z])=>floor(x,z));
 if(!ground.every(Number.isFinite))return;
 const base=Math.min(...ground)-.39,level=(Math.max(...ground)+Math.min(...ground))/2+.11;
 // The low connector shares its north edge with the taller wing. Keep
 // the wall on the taller side so the spandrel above it stays closed.
 timberWalls(face,ring,base,level,large?2.71:3.49,'office',large?-1:0);
 if(large){
  timberWalls(face,ring,level+2.71,level+2.71,2.74,'office');
  ochayaRoof(face,level,[76.47,-123.78,29.48,21.86,-.027,5.45,2.98,'tile']);
  ochayaRoof(face,level,[74.54,-133.12,9.28,8.72,1.544,5.45,1.84,'tile']);
 }else ochayaRoof(face,level,[67.699,-111.73,7.62,6.03,1.543,3.49,1.21,'tile']);
 return {id,base,level,storeys:large?2:1};
}

export function gardenArchitecture(face,features,floor,context){
 const edges=context.gardenFacades;
 for(const f of edges)gallery(face,f);
 const points=features.buildings.find(b=>b.id===context.sourceFeature).points;
 for(let i=17;i<=27;i++){
  const ends=[points[i],points[i+1]].map(([x,,z])=>[x,z]);
  if(ends.every(([x,z])=>x>=64&&x<=92&&z< -48&&z>=-68))returnEdge(face,floor,context.datum,...ends);
 }
 return ['way/626177621','way/626177622'].map(id=>northWing(face,features,floor,id)).filter(Boolean);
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
