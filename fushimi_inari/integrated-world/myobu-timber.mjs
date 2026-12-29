import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toriiCrossbeamGeometry,toriiNukiWedges} from './torii-crossbeam-geometry.mjs';
import {myobuDimensions as D} from './myobu-layout.mjs';

function tint(g,tone){
  const p=g.attributes.position,n=g.attributes.normal;
  const colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    const shade=typeof tone==='number'?tone:tone(y,p.getX(i));
    const v=shade*(1+Math.min(0,n.getY(i))*.32);
    colors[3*i]=v;colors[3*i+1]=v;colors[3*i+2]=v;
  }
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  return g;
}

// Painted fibres are continuous through the sleeve joint. The different
// profiles let us bake the shadows under the nuki and at the foot directly
// in the vertex colours. No AO pass or dynamic work is needed.
function column(x,stone){
  const y=stone?-.017:D.sleeve-.046;
  const r=h=>D.radius+(D.topRadius-D.radius)*h/D.head;
  const profile=[y,y+.19,3.93,4.23,4.445,4.767,5.51];
  const g=new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(r(v),v)),16);
  const uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+x*.631,p.getY(i)*.283);
  g.translate(x,0,0);
  return tint(g,h=>{
    const joint=Math.abs(h-D.beam);
    return (.51+.49*THREE.MathUtils.smoothstep(h-y,0,.21))*
      (.63+.37*THREE.MathUtils.smoothstep(joint,.17,.42))*
      (1-.43*THREE.MathUtils.smoothstep(h,5.05,5.49));
  });
}
function shoe(x){
  const section=[[.405,-.026],[.395,.094],[.389,1.055],[.402,1.075],
    [.398,1.2],[.407,D.sleeve],[.345,D.sleeve]];
  const g=new THREE.LatheGeometry(section.map(([r,y])=>new THREE.Vector2(r,y)),16);
  g.translate(x,0,0);
  return tint(g,y=>y<.06?.37:y>1.073&&y<1.204?.71:1);
}
function join(parts){
  const geo=mergeGeometries(parts);
  parts.forEach(part=>part.dispose());
  geo.computeBoundingBox();geo.computeBoundingSphere();
  return geo;
}

export function myobuTimber(stone){
  const lintels=[],black=[];
  for(const side of [-1,1]){
    lintels.push(column(side*D.half,stone));
    if(!stone)black.push(shoe(side*D.half));
  }
  const nuki=new THREE.BoxGeometry(6.08,.448,.29,8);
  const uv=nuki.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*.236,uv.getX(i)*1.71);
  lintels.push(tint(nuki.translate(0,D.beam,0),(_,x)=>.58+.42*THREE.MathUtils.smoothstep(
    Math.abs(Math.abs(x)-D.half),.25,.58)));
  lintels.push(tint(new THREE.BoxGeometry(.348,.931,.408).translate(0,4.979,0),.88));
  if(!stone)lintels.push(tint(toriiNukiWedges({halfSpan:D.half,reach:.551,height:.105,depth:.204,seatY:4.543}),.85));
  const top=(width,depth,height,centerY)=>toriiCrossbeamGeometry({
    width,height,depth,centerY,segments:10,endRise:stone?.146:.24,curveWidth:2*D.reach
  });
  lintels.push(tint(top(6.571,.552,.373,5.508),.91));
  (stone?lintels:black).push(tint(top(6.9,.699,.236,5.797),.94));
  if(!stone)black.push(tint(top(6.61,.596,.068,5.685),.75));
  return {frame:join(lintels),sleeves:stone?null:join(black)};
}

// Neutral grain plus the existing timber normal. Accented patches near
// the damp lower edge of the shaft recall the flaked pink finish visible
// in the first several gates (iqK2tg-TxbY 06:46–06:55).
export function myobuLacquer(materials){
  const w=128,h=256,pixels=new Uint8Array(w*h*4);
  let seed=7281;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const streaks=Array.from({length:w},()=>rand()-.5);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const j=4*(y*w+x),k=2*Math.PI*x/w,v=2*Math.PI*y/h;
    const vein=Math.sin(7*k+Math.cos(v*2)*.6)+Math.sin(26*k+.54*Math.sin(5*k)+1.5*Math.sin(v));
    const grain=4*vein+8*streaks[x]+(rand()-.5)*11;
    const edge=Math.max(0,1-10*Math.abs(y/h-.345));
    const peel=Math.max(0,Math.sin(v*33+Math.sin(41*k)*1.1)+Math.sin(15*k+2*Math.cos(v*17))+rand()-.96);
    const tone=Math.floor(Math.min(255,242+grain-36*peel*edge));
    pixels[j]=tone;pixels[j+1]=tone;pixels[j+2]=Math.min(255,tone+3);pixels[j+3]=255;
  }
  const map=new THREE.DataTexture(pixels,w,h);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map,normalMap:materials.vermilionMat.normalMap,
    normalScale:new THREE.Vector2(.27,.27),roughness:.53,vertexColors:true,envMapIntensity:.33});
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
