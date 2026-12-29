import * as THREE from 'three';

// 01_precinct_map_sign.jpg shows lettering incised into the two shafts,
// moss at their feet and a red, two-faced marker. A single texture carries
// all three carvings. The donor names are not reliably legible, so the
// shaft inscriptions are illustrative blessings, not a transcription.
export function senbonStoneAtlas(pillar,granite){
  const map=pillar.material.map,image=map?.image,ctx=image?.getContext('2d');
  if(!ctx?.getImageData)return false;
  const grain=granite.map.image.getContext('2d').getImageData(0,0,512,256)?.data;
  if(!grain)return false;
  image.width=768;image.height=512;
  ctx.fillStyle='#afada4';ctx.fillRect(0,0,768,512);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=4;
  const font=size=>'600 '+size+'px "Yu Mincho","Hiragino Mincho ProN",serif';
  function incise(text,x,y,step,size,base){
    ctx.font=font(size);
    for(const [i,glyph] of Array.from(text).entries()){
      ctx.fillStyle='#e3ddc9';ctx.fillText(glyph,x+1,y+i*step+1.7);
      ctx.fillStyle='#3d372d';ctx.fillText(glyph,x-1,y+i*step-1.3);
      ctx.fillStyle=base;ctx.fillText(glyph,x,y+i*step);
    }
  }
  for(const x of [64,192]){
    const side=x<128?-1:1;
    ctx.strokeStyle='#773528';
    ctx.beginPath();ctx.moveTo(x-48*side,56);ctx.lineTo(x+48*side,56);
    ctx.lineTo(x+31*side,40);ctx.stroke();
    incise('奥之院',x,114,75,70,'#913322');
    incise('へ一丁',x,325,48,44,'#87392b');
  }
  for(const [i,wish]of ['五穀豊穣','商売繁昌'].entries()){
    const x=384+i*256;
    incise('奉納',x,215,26,25,'#757066');
    incise(wish,x,292,35,33,'#736d62');
  }
  const pixels=ctx.getImageData(0,0,768,512),d=pixels.data;
  let seed=481;
  for(let y=0;y<512;y++)for(let x=0;x<768;x++){
    const marker=x<256,i=(y*768+x)*4,u=x%(marker?128:256);
    const grit=grain[((y&255)*512+(x&511))*4]-151;
    const coarse=grain[((y>>2)*512+(x>>2))*4]-151;
    const fleck=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const moss=THREE.MathUtils.smoothstep(y+coarse*2+grit*.6,marker?373:412,505);
    const edge=marker?Math.max(0,8-Math.min(u,127-u))*1.4:0;
    const shade=grit*1.4+coarse*.62+(fleck-.5)*27+(fleck<.019?-32:0)-edge;
    d[i]+=shade-40*moss;d[i+1]+=shade-32*moss;d[i+2]+=shade-59*moss;
  }
  ctx.putImageData(pixels,0,0);
  map.anisotropy=4;map.needsUpdate=true;
  const uv=pillar.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const face=Math.floor(i/4);
    if(face===1||face===4)uv.setX(i,(2+124*uv.getX(i)+(face===4?128:0))/768);
    else uv.setXY(i,(8+20*uv.getX(i))/768,.035+uv.getY(i)*.065);
  }
  return true;
}

// Concentrate the texels along the broad face seen on approach.
// Keep similar horizontal and vertical glyph scales on both shafts,
// with the texture seam on the back.
export function senbonShaft(side){
  const g=new THREE.CylinderGeometry(.28,.32,4.65,32,12,false,-Math.PI);
  const {uv,normal}=g.attributes,offset=side<0?256:512;
  for(let i=0;i<uv.count;i++){
    if(Math.abs(normal.getY(i))>.99){
      // The lintel is narrower than the pillar. Leave the exposed
      // crescent of the top cap unlettered.
      uv.setXY(i,(offset+80+96*uv.getX(i))/768,(364+96*uv.getY(i))/512);
      continue;
    }
    const q=uv.getX(i)-.5,r=Math.abs(q);
    const u=.5+Math.sign(q)*(r<=.125?r*1.3:.1625+(r-.125)*.9);
    const t=uv.getY(i),v=t*.5+THREE.MathUtils.clamp(t-.25,0,.5);
    uv.setXY(i,(offset+3+250*u)/768,(3+506*v)/512);
  }
  return g;
}

// Round the kamebara into a low, stepped shoulder. Keep the existing
// footprint, the sunk foundation and its collision volume unchanged.
export function senbonShoe(){
  const rows=[[-.56,.54],[.106,.54],[.156,.526],[.199,.497],[.218,.451],
    [.221,.412],[.231,.394],[.24,.38],[.278,.38],[.302,.36],[.302,.307]];
  const g=new THREE.LatheGeometry(rows.map(([y,r])=>new THREE.Vector2(r,y)),32);
  const {position,uv}=g.attributes;
  for(let i=0;i<uv.count;i++){
    const y=position.getY(i);
    uv.setXY(i,uv.getX(i)*3,2*y+.65-Math.hypot(position.getX(i),position.getZ(i)));
  }
  return g;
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
