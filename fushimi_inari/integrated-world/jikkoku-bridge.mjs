import {precinctPanels} from './precinct-timber-panels.mjs';
import {turnedBands} from './peak-worship.mjs';
import {jikkokuStream} from './jikkoku-stream.mjs';

// Hasegawa rebuilt the bridge in 2013. The later approach and crossing
// photos show planks, three rail bays, black finials and the stone lamps.
// https://ameblo.jp/hasegawa-torii/entry-11735436706.html
// https://fushimiinari-guide.com/shinden/
const red=0xc33b1d,bright=0xe05423,dark=0x282426,post=0xd7471e;
const granite=0x979483,shaded=0x666456,cap=0x4f524a;

function finial(face,x,z,y){
 turnedBands(face,x,z,[
  [y,.109,dark],[y+.058,.112,0x403d36],[y+.069,.114,dark],
  [y+.16,.099,0x4a4841],[y+.185,.076,dark],[y+.21,.092,dark],
  [y+.267,.117,0x3b3834],[y+.322,.097,0x55514a],[y+.356,.04,dark],[y+.387,0]
 ],10);
}

// The three characters 十石橋 are visible on the post facing the tea house.
const inscription=[
 [[1,5,9,5],[5,1,5,9]],
 [[1,1,9,1],[4,1,1,6],[3,4,9,4],[9,4,9,9],[3,4,3,9],[3,9,9,9]],
 [[2,1,2,9],[.3,3,4,3],[2,3,.3,7],[2,4,3,6],[4,1,9,.4],[3.6,2,9.4,2],
 [6,1,3.6,4],[7,2,9.4,4],[5,3.3,8,3.3],[5,3.3,5,4.8],[8,3.3,8,4.8],
 [5,4.8,8,4.8],[4,5.8,9,5.8],[4,5.8,4,9.3],[9,5.8,9,9.3],[8,9.3,9,9.3],
 [5.5,6.8,7.5,6.8],[5.5,6.8,5.5,8.3],[7.5,6.8,7.5,8.3],[5.5,8.3,7.5,8.3]]
];
function bridgeName(face,point,start){
 for(let i=0;i<inscription.length;i++)for(const [a,b,c,d]of inscription[i]){
  const scale=.32/Math.hypot(c-a,d-b),dx=(d-b)*scale,dy=(a-c)*scale;
  const at=(x,y)=>point(start-.116,-1.09+(x-5)*.012,.852-i*.141-y*.012);
  face([at(a-dx,b-dy),at(a+dx,b+dy),at(c+dx,d+dy),at(c-dx,d-dy)],dark);
 }
}

function lantern(panels,colliders,x,z,ground,scale){
 const levels=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>ground(x+u*.49,z+v*.49));
 if(!levels.every(Number.isFinite))return;
 const {face,box}=panels,y=Math.max(...levels)+.026,bottom=Math.min(...levels)-.193;
 box(x,(bottom+y)/2,z,.94*scale,y-bottom,.94*scale,shaded);
 const pillar=sections=>turnedBands(face,x,z,sections.map(([h,r,c])=>[y+h*scale,r*scale,c]),8);
 pillar([[0,.461,granite],[.11,.461,shaded],[.208,.34,granite],[.352,.31,cap],
  [.41,.19,granite],[1.057,.156,shaded],[1.19,.25,cap],[1.263,.378,granite],[1.35,.378,shaded],[1.416,.238]]);
 const body=y+1.615*scale;
 box(x,body,z,.344*scale,.413*scale,.344*scale,0x37372f);
 for(const u of [-1,1])for(const v of [-1,1]){
  box(x+u*.19*scale,body,z+v*.19*scale,.09*scale,.428*scale,.09*scale,granite);
 }
 pillar([[1.816,.217,cap],[1.845,.481,granite],[1.918,.479,shaded],[2.014,.293,granite],
  [2.196,.128,cap],[2.25,.12,shaded],[2.297,.095,granite],[2.388,.138,granite],[2.454,.062,shaded],[2.5,0]]);
 colliders.push({type:'cylinder',args:[x,z,.51*scale,bottom,y+2.5*scale,'jikkoku_lantern']});
}

// Short bamboo rails separate the path from each bank. Heights follow
// the represented slope. These lie entirely outside the admitted deck.
function abutmentFence(face,xy,u,side,ground,top){
 const offsets=side<0?[1.136,2.681,4.267,5.785]:[1.136,1.674];
 let previous=null;
 for(const v of offsets){
  const [x,z]=xy(u,v*side),y=ground(x,z);
  const level=previous?y+.821:top;
  if(previous){
   const [last,high]=previous;
   for(const [h,r,color]of [[0,.055,0xa09970],[-.457,.031,0x6f6847]]){
    const corner=(a,t,y)=>{const [x,z]=xy(u+Math.cos(a)*r,t*side);return [x,y+h+Math.sin(a)*r,z];};
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3,b=(j+1)*Math.PI/3;
     face([corner(a,last,high),corner(b,last,high),corner(b,v,level),corner(a,v,level)],color,.82+.21*Math.sin(a));
    }
   }
   turnedBands(face,x,z,[[y-.125,.074,0x574638],[level+.14,.074,0x92734d],[level+.14,0]],6);
  }
  previous=[v,level];
 }
}

export function buildJikkokuBridge(root,plan,surfaces,materials,colliders){
 if(!plan)return {built:false};
 const {start,end,length,xy,deck,yaw}=plan,ground=surfaces.renderedFloor;
 const panels=precinctPanels(plan),paving=precinctPanels(plan),{face}=panels;
 const point=(s,t,offset=0)=>{
  const [x,z]=xy(s,t);return [x,deck(s,t)+offset,z];
 };
 function timber(a,b,l,r,h,height,color){
  const low=[[a,l],[b,l],[b,r],[a,r]].map(([s,t])=>point(s,t,h));
  const top=low.map(([x,y,z])=>[x,y+height,z]);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([low[i],low[j],top[j],top[i]],color,i===0?.91:1);
  }
  face(low,color,.67);face(top,color,1.1);
 }
 const quad=(a,b,t,u,y=0)=>[point(a,t,y),point(a,u,y),point(b,u,y),point(b,t,y)];
 // Only the upper walking faces are admitted to the floor query. Render
 // masonry below the approaches independently of the support footprint.
 for(const [s,t]of [[0,start],[end,length]]){
  const joints=s===0?Array.from({length:7},(_,j)=>t*j/6):
   [s,t-2.317,t-1.755,t-1.20,t-.96,t-.47,t];
  for(let j=0;j<6;j++){
   const a=joints[j],b=joints[j+1];
   const sections=[-1,-.5,0,.5,1];
   for(let k=0;k<sections.length-1;k++){
    const u=sections[k],v=sections[k+1];
    paving.face(quad(a,b-.013,u,v-.012),0xc6bcaa,.894+.093*Math.cos(j*5+k));
    paving.face(quad(a,b-.013,v-.012,v),granite);
    paving.face(quad(b-.013,b,u,v),granite);
   }
   for(const sign of [-1,1]){
    const side=sign*1.004;
    face([point(a,side),point(b,side),point(b,side,-.528),point(a,side,-.528)],granite,.79);
   }
  }
 }
 const boards=57;
 for(let j=0;j<boards;j++){
  const a=start+(end-start)*j/boards,b=a+(end-start)/boards;
  paving.face(quad(a,b-.008,-1,1),0xaa8a69,.88+.087*Math.sin(j*3.79));
  paving.face(quad(b-.008,b,-1,1),0x483932);
 }
 const floorTriangles=paving.finish(root,materials,'Jikkoku · public planks and abutments');
 root.children.at(-1).userData.publicWalkSupport=true;
 for(let i=0;i<3;i++){
  const a=start+i*(end-start)/3,b=a+(end-start)/3;
  face(quad(a,b,-1.147,1.147,-.165),0x524339);
 }
 for(const sign of [-1,1]){
  const side=sign*1.09,span=(end-start)/3;
  for(let j=0;j<=3;j++){
   const u=start+j*span;
   timber(u-.114,u+.114,side-.114,side+.114,-.189,1.134,post);
   const [x,y,z]=point(u,side,.94);finial(face,x,z,y);
   if(j===3)continue;
   const v=u+span;
   timber(u,v,side-.116,side+.116,-.23,.274,0x504538);
   timber(u,v,side-.073,side+.073,.046,.126,red);
   timber(u,v,side-.072,side+.072,.437,.105,red);
   timber(u,v,side-.071,side+.071,.786,.096,bright);
   for(let n=1;n<7;n++){
    const s=u+span*n/7;
    timber(s-.05,s+.05,side-.05,side+.05,.162,n%2===0?.631:.295,post);
   }
  }
  const [cx,cz]=xy((start+end)*.5,side);
  colliders.push({type:'box',args:[cx,cz,(end-start)*.5+.114,.114,yaw,deck(start,side)-.4,deck(end,side)+1.31,'jikkoku_bridge_rail']});
  for(const u of [start,end]){
   abutmentFence(face,xy,u,sign,ground,deck(u,side)+.716);
   const [x,z]=xy(u,side);
   const low=ground(x,z)-.224;
   const high=deck(u,side)-.12;
   if(high>low)panels.box(x,(low+high)/2,z,.493,high-low,.495,shaded);
   const inner=u===start?1:-1;
   for(let j=0;j<3;j++){
    const s=u+j*.126*inner;
    timber(s-.06,s+.06,side-.421,side+.42,-.569+j*.116,.127,0x63523f);
   }
  }
 }
 bridgeName(face,point,start);
 lantern(panels,colliders,...xy(start-.21,2.482),ground,1.09);
 lantern(panels,colliders,...xy(end+.133,2.249),ground,.95);
 const water=jikkokuStream(root,plan,face,ground);
 const details=panels.finish(root,materials,'Jikkoku · carved rails, lanterns and streambed');
 return {built:true,id:plan.id,waterId:plan.channelId,length,width:2,span:end-start,water,details,floorTriangles,triangles:water+details+floorTriangles};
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
