import * as THREE from 'three';
import {segmentDistance} from './forest-floor.mjs';

// Kyoto City's Fushimi walking guide locates the Go-Daigo poem beside
// Omokaru. The 2018-11-27 photograph shows a recess in a ragged stone,
// capped red slats on the sides and rear, and a separate reading board.
// https://www.city.kyoto.lg.jp/fushimi/page/0000105213.html
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201811280000/
const id='node/9664306043',yaw=-2.39,cos=Math.cos(yaw),sin=Math.sin(yaw);
const width=1.24,depth=1.073;

function poemSlab(point,parts,material){
  const positions=[],colors=[];
  const tints=[0xa2997b,0xafa27d,0x9f967d,0x85856d,0x878365,0xaea888,0x76765c,0x919279];
  function face(a,b,c,tint){
    const col=new THREE.Color(tint);
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
  }
  const border=[[-.763,.132],[.017,.132],[.731,.132],[.715,.749],[.661,1.784],
    [.402,1.811],[.328,1.849],[-.021,1.997],[-.281,2.011],[-.443,2.072],[-.684,2.016],[-.738,1.636],[-.747,.874]];
  const front=border.map(([u,h],i)=>point(u,h,.273+.038*Math.sin(i*2.24)));
  const back=border.map(([u,h],i)=>point(u*.934,h-.003,-.275+.053*Math.cos(i*4.7)));
  const rim=border.map(([u,h],i)=>{
    const v=i<3?.236:i===3?.765:i===11?1.497:i===12?.896:1.633;
    const x=i>=2&&i<=4?.525:i===1?0:i>=10?-.525:u*.714;
    return point(x,v,.319);
  });
  const opening=rim.map(([x,y,z])=>[x-sin*.108,y,z-cos*.108]);
  const centre=point(0,.928,.211),rear=point(0,.967,-.358);
  for(let i=0;i<border.length;i++){
    const k=(i+1)%border.length,col=tints[i%tints.length];
    face(back[i],back[k],front[k],col);face(back[i],front[k],front[i],tints[k%tints.length]);
    face(front[i],front[k],rim[k],col);face(front[i],rim[k],rim[i],tints[(k+3)%tints.length]);
    face(rim[i],rim[k],opening[k],0x403e33);face(rim[i],opening[k],opening[i],0x4e493e);
    face(opening[i],opening[k],centre,0x555348);face(back[k],back[i],rear,0x5e5f4d);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  parts.put(geometry,material);
}

export function goDaigoStone(features,network,parts,materials,dark,masonry,colliders){
  const source=features.pois?.find(p=>p.id===id);
  if(!network?.renderedFloor||!network.segments?.length||source?.tags?.historic!=='memorial'||source.tags.material!=='stone'||
    source.point?.length!==3||!source.point.every(Number.isFinite))return null;
  const [x,,z]=source.point;
  if(Math.hypot(x-277.121,z-81.853)>.025)return null;
  for(const e of network.segments){
    if(Math.abs(e.a[0]-x)>6||Math.abs(e.a[2]-z)>6)continue;
    if(segmentDistance(x,z,[e.a[0],e.a[2]],[e.b[0],e.b[2]])<Math.hypot(width,depth)+e.width/2+.31)return null;
  }
  const ground=(u,v)=>network.renderedFloor(x+cos*u+sin*v,z+cos*v-sin*u);
  const levels=[ground(0,0)];
  for(const u of [-width,0,width])for(const v of [-depth,0,depth])levels.push(ground(u,v));
  if(!levels.every(Number.isFinite))return null;
  const low=Math.min(...levels)-.136,level=Math.max(levels[0]+.583,Math.max(...levels)+.107);
  if(level-low>1.47)return null;
  const point=(u,h,v)=>[x+cos*u+sin*v,level+h,z+cos*v-sin*u];
  const red=materials.vermilionMat,stone=materials.entryStoneMat;
  const box=(u,h,v,w,t,d,material)=>{
    const geometry=new THREE.BoxGeometry(w,t,d).rotateY(yaw);
    // The retaining course already uses the stone map and vertex colours.
    // Tint the plinth in that batch instead of adding another stone draw.
    if(material===stone){
      const count=geometry.attributes.position.count;
      const rgb=new Float32Array(count*3);
      for(let i=0;i<count;i++)stone.color.toArray(rgb,3*i);
      geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
      material=masonry;
    }
    parts.put(geometry.translate(...point(u,h,v)),material);
  };
  box(0,(low-level-.064)*.5,0,width*2-.11,level-low-.064,depth*2-.11,stone);
  box(0,-.067,0,width*2,.134,depth*2,stone);
  box(0,-.307,0,width*2-.01,.094,depth*2-.01,stone);
  box(0,.077,0,1.716,.154,.855,stone);
  poemSlab(point,parts,masonry);
  // One open side toward the court. No entrance through the memorial.
  function paling(u,v,along){
    const span=along?2.266:1.874,count=along?12:10;
    const bar=(t,h,w,r,d,material)=>{
      box(along?u+t:u,h,along?v:v+t,along?w:d,r,along?d:w,material);
    };
    for(let j=0;j<count;j++){
      const t=(j+.5)*span/count-span*.5;
      bar(t,.569,.093,1.138,.059,red);
      bar(t,1.182,.095,.088,.061,dark);
    }
    for(const h of [.218,1.03])bar(0,h,span+.035,.073,.091,red);
  }
  paling(0,-.984,true);
  for(const sign of [-1,1])paling(sign*1.134,-.052,false);
  for(const u of [-.327,.327])box(u,.232,.736,.05,.464,.053,dark);
  box(0,.582,.774,.916,.532,.063,dark);
  colliders.push({type:'box',args:[x,z,width,depth,yaw,low,level+2.072,'go_daigo_poem']});
  return {id,x,z,low,level,yaw,title:source.tags.name,poem:source.tags.inscription,
    board:point(0,.581,.811),panel:point(0,.934,.218),estimated:true};
}

// Only the name and text attested at the mapped stone. This is a new
// typesetting, not a replica of the historical calligraphy or plaque.
export function poemBoard(ctx,site,parts,material){
  const lines=['ぬば玉の','くらきやみ路に','まよふなり','われにかさなむ','三つのともし火'];
  if(!site.title||lines.join('')!==site.poem?.replace(/\s/g,''))return;
  ctx.fillStyle='#e5dfcf';ctx.fillRect(128,0,256,256);
  ctx.strokeStyle='#3b352f';ctx.lineWidth=2;ctx.strokeRect(141,14,230,228);
  ctx.save();ctx.translate(128,0);ctx.scale(1,1.44);ctx.fillStyle='#342d25';
  for(const [index,line] of [site.title,...lines].entries()){
    ctx.font=(index?'500 16px':'600 17px')+' "Hiragino Mincho ProN","Yu Mincho",serif';
    for(const [i,glyph] of [...line].entries())ctx.fillText(glyph,218-index*35-(index?12:0),28+i*19);
  }
  ctx.restore();
  // Subtle mineral streaks on the polished inset. Reserve the last
  // 128 pixels of the same atlas for the low-contrast engraving.
  ctx.fillStyle='#625e4c';ctx.fillRect(384,0,128,256);
  for(let j=0;j<210;j++){
    ctx.fillStyle=j%3?'#f1e4b00c':'#211f1a1b';
    ctx.fillRect(384+(j*73)%128,(j*37)%256-42,1+j%4,66+j%117);
  }
  ctx.fillStyle='#393830';ctx.font='500 14px "Hiragino Mincho ProN","Yu Mincho",serif';
  for(const [i,line] of lines.entries()){
    for(const [j,glyph] of [...line].entries())ctx.fillText(glyph,490-21*i,58+j*20+i*6);
  }
  const slab=new THREE.PlaneGeometry(1.048,1.391);
  const stoneUV=slab.attributes.uv;
  for(let i=0;i<stoneUV.count;i++)stoneUV.setX(i,(387+122*stoneUV.getX(i))/512);
  parts.put(slab.rotateY(site.yaw).translate(...site.panel),material,false);
  const board=new THREE.PlaneGeometry(.875,.497);
  const uv=board.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(131+250*uv.getX(i))/512);
  parts.put(board.rotateY(site.yaw).translate(...site.board),material,false);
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
