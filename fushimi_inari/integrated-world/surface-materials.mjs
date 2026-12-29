import * as THREE from 'three';
// One texture tile spans 1.5 m in the terrain UVs: fine aggregate, not boulders.
export function courtyardGravel(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#676c6e';ctx.fillRect(0,0,512,512);
  let seed=714;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<22000;i++){
    const x=rand()*512,y=rand()*512,r=.7+rand()*1.5,n=Math.floor(77+rand()*78);
    ctx.fillStyle=`rgb(${n},${n+2},${n+3})`;ctx.beginPath();ctx.ellipse(x,y,r,r*.7,rand()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
  return new THREE.MeshStandardMaterial({map,roughness:1,bumpMap:map,bumpScale:.008});
}
// User photos 1, 2 and 8: narrow joints, cool grey dressed stone, and small
// rectangular setts. The texture repeats over 2 metres on metric path UVs.
export function precinctPaving(cobbles=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d'),grain=graniteGrain();
  const pixels=ctx.createImageData(1024,1024),d=pixels.data;
  let seed=1621;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const cols=cobbles?16:4,rows=cobbles?24:3,w=1024/cols,h=1024/rows;
  const tones=Array.from({length:cols*rows},()=>144+(rand()-.45)*(cobbles?32:15));
  const joint=cobbles?1.65:1.12;
  // The joint, chipped arris and mineral clouds share the colour/bump field.
  // Wrap half-courses so the first and last stones have identical pigment.
  for(let y=0;y<1024;y++){
    const row=Math.floor(y/h),v=y+.5-row*h,dy=Math.min(v,h-v),offset=row%2?w/2:0;
    for(let x=0;x<1024;x++){
      const col=Math.floor((x+offset)/w),u=x+.5+offset-col*w;
      const edge=Math.min(dy,u,w-u),i=(y*1024+x)*4;
      const tone=grain[(y&255)*512+(x&511)];
      const shade=tones[row*cols+col%cols]+tone*.94;
      const rim=edge+tone*.064;
      const bevel=rim<joint?101+tone*.68:shade+(rim<joint+1.75?(u<w*.5&&v<h*.5?14:8):-Math.max(0,15-edge)*.61);
      const n=bevel+(rand()-.5)*12;
      d[i]=n+3;d[i+1]=n+2;d[i+2]=n-2;d[i+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
  return new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:cobbles?.012:.004,roughness:.94});
}
// One signed 128 KiB field feeds the entrance slabs, steps and gate posts.
// Only CPU data is shared. Each painter owns its separate, mutable canvas.
let grainTile;
function graniteGrain(){
  if(grainTile)return grainTile;
  grainTile=new Int8Array(512*256);
  // Reference walk: mineral clusters on dressed grey treads, not independent
  // high-contrast salt-and-pepper pixels. Bake once; keep the same sampler.
  const hash=(x,y)=>{
    let n=Math.imul(x+91,374761393)^Math.imul(y+37,668265263);
    n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;
  };
  const smooth=t=>t*t*(3-2*t);
  const vein=(x,y,step)=>{
    const gx=x/step,gy=y/step,ix=Math.floor(gx),iy=Math.floor(gy),u=smooth(gx-ix),v=smooth(gy-iy);
    const nx=(ix+1)%(512/step),ny=(iy+1)%(256/step);
    const top=hash(ix,iy)*(1-u)+hash(nx,iy)*u;
    const bottom=hash(ix,ny)*(1-u)+hash(nx,ny)*u;
    return top*(1-v)+bottom*v-.5;
  };
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const tone=vein(x,y,32)*15+vein(x,y,8)*16+vein(x,y,2)*17;
    const fine=hash(x+275,y+59),mica=fine>.97?13:fine<.04?-17:0;
    grainTile[y*512+x]=Math.max(-36,Math.min(29,Math.round(tone+(fine-.5)*14+mica)));
  }
  return grainTile;
}

export function fineGranite(){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,256),grain=graniteGrain();
  for(let j=0;j<grain.length;j++){
    const i=j*4,n=148+grain[j];
    pixels.data[i]=n+3;pixels.data[i+1]=n+2;pixels.data[i+2]=n-3;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
  return new THREE.MeshStandardMaterial({map,roughness:.96});
}

// DuckTravel Ae9AojJXt9I 24:13 and photo fHcXHFBi330: broad central
// slab with narrower side courses. Width ratios are visual estimates.
// Retain the existing 1.32 m across / .65 m along UV tile and shallow joints.
export function senbonPaving(){
  const material=fineGranite(),canvas=material.map.image,ctx=canvas.getContext('2d');
  // The heel-worn middle remains light. Recessed mortar darkens the edges
  // of both flanking courses. One tile serves both quality levels.
  if(ctx.getImageData){
    const image=ctx.getImageData(0,0,512,256),d=image.data;
    for(let y=0;y<256;y++)for(let x=0;x<512;x++){
      const outer=x<102||x>409,along=outer?Math.abs(y-128):Math.min(y,255-y);
      const joint=Math.min(along,Math.abs(x-102),Math.abs(x-410)),edge=Math.min(x,511-x);
      const gain=(outer?-7:0)-Math.max(0,19-edge)*1.1-Math.max(0,6-joint)*2+(joint===2?10:0);
      const i=(y*512+x)*4;
      // Fine sanding on the exposed lip. Mineral grains break up the
      // reflected rim and the few millimetres of dirt in the bevel.
      const pit=grainTile[i>>2];
      const wear=joint<=2?Math.max(-24,Math.min(9,pit*.89))-8:
        joint<5&&pit< -6?pit*.85:0;
      // Warm reflected pigment is strongest by the black foot sleeves.
      // Keep the centre neutral enough to read under moonlight as well.
      const bounce=Math.max(0,1-edge/231);
      d[i]+=gain+wear+4+10*bounce;d[i+1]+=gain+wear-3*bounce;d[i+2]+=gain+wear-3-8*bounce;
    }
    ctx.putImageData(image,0,0);
  }
  ctx.fillStyle='#66685f';
  ctx.fillRect(101,0,2,256);ctx.fillRect(409,0,2,256);
  // Central transverse joints wrap; the two edge courses stagger by half a tile.
  ctx.fillRect(103,0,306,1);ctx.fillRect(103,255,306,1);
  ctx.fillRect(0,127,101,2);ctx.fillRect(411,127,101,2);
  material.map.needsUpdate=true;
  material.bumpMap=material.map;material.bumpScale=.0015;
  return material;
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
