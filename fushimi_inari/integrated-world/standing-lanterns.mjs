import * as THREE from 'three';

// The modest octagonal lamp and lacquered light on the low side of
// Shinme are distinct from the tall granite lantern beside the map.
// See the front view in asobikokoro2/201610090000 and iqK2tg-TxbY 06:02.
const red=0xe85629,carmine=0x9d311d,wood=0x382e24,brass=0xdab471;
const green=0x244742,verdigris=0x476957,rock=0x8b8a76;

export function graniteLantern(boards,out,m,x,y,z,tall){
  const k=tall?1.74:1,shaft=tall?2.485:.71;
  const profile=(points,h)=>{
    const line=points.map(([r,v])=>new THREE.Vector2(r*k,h+v*k));
    const geometry=new THREE.LatheGeometry(line,8).rotateY(Math.PI/8);
    out.put(geometry.translate(x,y,z),m.entryStoneMat??m.stoneMat);
  };
  profile([[.314,-.14],[.314,.083],[.259,.104],[.207,.105],[.174,.137],
    [.137,shaft/k],[.155,shaft/k+.015],[.159,shaft/k+.052]],0);
  profile([[.153,.051],[.232,.062],[.275,.095],[.281,.152],[.245,.176],[.216,.178]],shaft);
  profile([[.21,.435],[.335,.453],[.345,.535],[.293,.578],[.113,.665],
    [.082,.664],[.083,.7],[.114,.735],[.109,.798],[.053,.85],[.024,.909],[0,.925]],shaft);
  // Pierce the eight facets. The small reveal and the blackened inner rim
  // keep the holes round in oblique views without a transparency pass.
  const mid=y+shaft+.308*k;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    const at=(u,v,d=.205)=>[x+k*(c*u+s*d),mid+k*v,z+k*(c*d-s*u)];
    for(let j=0;j<12;j++){
      const point=(h,r,d)=>{
        const angle=h*Math.PI/6+Math.PI/4,u=Math.cos(angle),v=Math.sin(angle);
        const span=Math.max(.01,Math.abs(u),Math.abs(v));
        return r?at(u*r,v*r,d):at(.085*u/span,.136*v/span);
      };
      boards.face([point(j),point(j+1),point(j+1,.058),point(j,.058)],0xc3bda7);
      boards.face([point(j,.058),point(j+1,.058),point(j+1,.051,.18),point(j,.051,.18)],rock,.65);
    }
  }
  out.put(new THREE.CylinderGeometry(.114*k,.114*k,.269*k,8,1,true).translate(x,mid,z),m.lanternGlowMat);
  return mid;
}

export function timberLantern(boards,out,m,x,y,z){
  const box=(u,h,v,...args)=>boards.box(x+u,y+h,z+v,...args);
  const face=points=>points.map(([u,h,v])=>[x+u,y+h,z+v]);
  // Three visible folds per thin sash. Ends enter the surrounding
  // frame and the back lies inside the glowing paper.
  function sash(axis,sign,u,v,w,h,vertical){
    const left=u-w/2,right=u+w/2,bottom=v-h/2,top=v+h/2;
    const front=vertical ? .2625 : .27;
    const corner=(i,d)=>{
      const a=[left,left,right,right][i%4],y=[bottom,top,top,bottom][i%4];
      return axis?[d*sign,y,a]:[a,y,d*sign];
    };
    boards.face(face([0,1,2,3].map(i=>corner(i,front))),green);
    for(const i of vertical?[0,2]:[1,3])boards.face(face([corner(i,.236),corner(i+1,.236),
      corner(i+1,front),corner(i,front)]),green,.85);
  }
  box(0,.028,0,.536,.214,.536,rock);box(0,.157,0,.388,.082,.388,0xa49f84);
  box(0,1.124,0,.189,1.917,.189,red);
  box(0,.254,0,.207,.104,.207,carmine);
  box(0,.306,0,.218,.021,.218,brass);
  for(const sign of [-1,1]){
    box(0,1.925,.147*sign,.743,.088,.078,carmine);
    box(.147*sign,2.014,0,.078,.094,.773,red);
    for(const hand of [-1,1]){
      box(.147*hand,2.014,.39*sign,.074,.079,.013,brass);
      box(.364*hand,1.924,.147*sign,.015,.078,.079,brass);
      box(.259*hand,2.353,.259*sign,.069,.669,.069,red);
    }
    for(const v of [2.12,2.626]){
      box(0,v,.244*sign,.553,.054,.071,green);
      box(.244*sign,v,0,.071,.054,.553,green);
    }
    for(const axis of [0,1]){
      for(const i of [-1,0,1])sash(axis,sign,i*.109,2.358,.018,.48,true);
      for(const v of [2.274,2.451])sash(axis,sign,0,v,.456,.02,false);
    }
  }
  out.box(.474,.484,.474,x,y+2.366,z,m.lanternGlowMat);
  box(0,2.076,0,.759,.066,.759,red);
  box(0,2.667,0,.837,.077,.837,carmine);
  for(let i=0;i<4;i++){
    const pt=(u,h,w)=>{
      const t=i*Math.PI/2,a=Math.cos(t),b=Math.sin(t);
      return [a*u+b*w,h,b*u-a*w];
    };
    for(let j=0;j<4;j++){
      const profile=(v,t)=>{
        const w=.473-.415*t;
        return pt(w*v,2.742+.057*v*v*(1-t)+.212*t*t,w);
      };
      const l=j/2-1,r=l+.5;
      const eave=(v,h)=>pt(.473*v,h+.057*v*v,.473);
      boards.face(face([eave(l,2.693),eave(r,2.693),pt(r*.349,2.677,.349),pt(l*.349,2.677,.349)]),wood);
      boards.face(face([eave(l,2.693),eave(r,2.693),eave(r,2.742),eave(l,2.742)]),green);
      for(const t of [0,.5])boards.face(face([profile(l,t),profile(r,t),profile(r,t+.5),profile(l,t+.5)]),verdigris);
    }
  }
  box(0,2.982,0,.144,.091,.144,green);
  box(0,3.044,0,.09,.072,.09,brass);
  return y+2.36;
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
