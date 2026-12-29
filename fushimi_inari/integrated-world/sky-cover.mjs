import * as THREE from 'three/webgpu';
import {float,mix,positionWorld,normalWorld,smoothstep,texture,uniform,vec2} from 'three/tsl';

const half=THREE.DataUtils.toHalfFloat;

// Roofs, awnings, gates and crowns seen from above, over the walkable part of
// the world. One texel per metre holds the height of the cover and the share
// of the sky it closes, already softened by the bake (sky-cover-bake.mjs).
// It is data made from this model's own geometry, not a survey. The other two
// channels hold the light around every lamp the model already has.
export const SKY_COVER_GRID=Object.freeze({x:-420,z:-480,step:1,width:1680,height:800});
export const SKY_COVER_FILE='sky-cover-v1.gz';
// Cover never removes the light that enters from the sides. Level surfaces
// lose more of the sky than walls, which already face the horizon.
export const SKY_COVER_LOSS=Object.freeze({level:.64,upright:.5});
// Reach of one lamp in the field, in metres, and the radius of its core.
export const LAMP_REACH=7,LAMP_CORE=1.7;

// Transport: little-endian half-float heights, then 8-bit coverage. Both are
// differenced along each row, so open ground costs almost nothing in gzip.
export function encodeSkyCover(heights,cover,{width,height}=SKY_COVER_GRID){
  const n=width*height,out=new Uint8Array(3*n);
  for(let row=0,i=0;row<height;row++){
    let h=0,c=0;
    for(let x=0;x<width;x++,i++){
      const value=half(heights[i]),byte=Math.round(Math.min(1,Math.max(0,cover[i]))*255);
      const d=value-h&65535;
      out[i]=d&255;out[n+i]=d>>8;out[2*n+i]=byte-c&255;h=value;c=byte;
    }
  }
  return out;
}
// Texels are [cover height, cover, lamp height, lamp light].
export function decodeSkyCover(bytes,target,{width,height}=SKY_COVER_GRID){
  const n=width*height;
  if(bytes.length!==3*n||target.length!==4*n)return false;
  const share=Uint16Array.from({length:256},(_,i)=>half(i/255));
  for(let row=0,i=0;row<height;row++){
    let h=0,c=0;
    for(let x=0;x<width;x++,i++){
      h=h+(bytes[i]|bytes[n+i]<<8)&65535;c=c+bytes[2*n+i]&255;
      target[4*i]=h;target[4*i+1]=share[c];
    }
  }
  return true;
}

// Overlapping lamps approach a shared ceiling instead of adding without bound,
// so a row of shop fronts stays a row of shop fronts.
export function paintLampField(target,lamps,grid=SKY_COVER_GRID){
  const n=grid.width*grid.height,light=new Float32Array(n),weight=new Float32Array(n),height=new Float32Array(n),touched=new Set();
  const reach=Math.ceil(LAMP_REACH/grid.step);let used=0;
  for(const {position:[x,y,z],gain}of lamps){
    const cx=(x-grid.x)/grid.step-.5,cz=(z-grid.z)/grid.step-.5;
    if(!(cx>=0&&cz>=0&&cx<grid.width-1&&cz<grid.height-1&&gain>0&&Number.isFinite(y)))continue;
    used++;
    for(let j=Math.max(0,Math.floor(cz)-reach);j<=Math.min(grid.height-1,Math.floor(cz)+reach);j++)for(let i=Math.max(0,Math.floor(cx)-reach);i<=Math.min(grid.width-1,Math.floor(cx)+reach);i++){
      const d2=((i-cx)**2+(j-cz)**2)*grid.step**2,window=Math.max(0,1-d2/LAMP_REACH**2);
      if(!window)continue;
      const value=Math.min(1,gain*window*window/(1+d2/LAMP_CORE**2)),k=j*grid.width+i;
      light[k]=1-(1-light[k])*(1-value);weight[k]+=value;height[k]+=value*y;touched.add(k);
    }
  }
  // A lamp's height must reach the dark texels beside it, or the bilinear
  // filter would slope towards zero at the rim of every pool.
  for(const k of touched){
    target[4*k+2]=half(height[k]/weight[k]);target[4*k+3]=half(light[k]);
  }
  return {lamps:used,texels:touched.size};
}

// The texture and its binding exist from the first frame. A missing file
// leaves the strength at zero and the ordinary, unshaded sky fill in place.
export function createSkyCover({grid=SKY_COVER_GRID}={}){
  const map=new THREE.DataTexture(new Uint16Array(4*grid.width*grid.height),grid.width,grid.height,THREE.RGBAFormat,THREE.HalfFloatType);
  map.name='Sky cover · roofs, crowns and lamps';map.colorSpace=THREE.NoColorSpace;
  map.minFilter=map.magFilter=THREE.LinearFilter;map.generateMipmaps=false;map.needsUpdate=true;
  const strength=uniform(0),stats={status:'idle',bytes:map.image.data.byteLength,width:grid.width,height:grid.height};
  // closed: how much of the sky is shut off here. open: ambient light left.
  // lamp: warm light from the lamps around this point.
  function sample(){
    const place=positionWorld.xz.sub(vec2(grid.x,grid.z)).div(vec2(grid.width*grid.step,grid.height*grid.step));
    const cover=texture(map,place).level(0).toVar(),above=cover.r.sub(positionWorld.y);
    // Floors must be well below the cover: the top of a roof or a stair is
    // not under itself. A wall or soffit is sheltered right up to the eave.
    const level=normalWorld.y.max(0);
    const under=smoothstep(level.mul(.9),level.mul(2.1).add(.25),above);
    const loss=mix(float(SKY_COVER_LOSS.upright),float(SKY_COVER_LOSS.level),normalWorld.y.abs());
    const closed=cover.g.mul(under).mul(strength).toVar(),open=float(1).sub(closed.mul(loss)).toVar();
    // Lamps hang above the paving: floors below one and soffits above one face
    // it, walls catch it from the side. The pool closes with height as well.
    const rise=cover.b.sub(positionWorld.y),facing=normalWorld.y.mul(rise.clamp(-1,1)).mul(.36).add(.64);
    const lamp=cover.a.mul(facing).div(rise.mul(rise).mul(.16).add(1));
    return {closed,open,lamp};
  }
  async function load(url=new URL('./'+SKY_COVER_FILE,import.meta.url)){
    if(typeof DecompressionStream!=='function'){stats.status='unsupported';return false;}
    stats.status='loading';
    try{
      const response=await fetch(url);
      if(!response.ok)throw new Error('Sky cover HTTP '+response.status);
      let bytes=new Uint8Array(await response.arrayBuffer());
      // Some hosts advertise gzip and the browser has already decoded it.
      if(bytes[0]===31&&bytes[1]===139&&bytes.length!==3*grid.width*grid.height)
        bytes=new Uint8Array(await new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      if(!decodeSkyCover(bytes,map.image.data,grid))throw new Error('Sky cover size');
      map.needsUpdate=true;strength.value=1;stats.status='ready';return true;
    }catch(error){stats.status='unavailable';stats.error=String(error?.message??error);return false;}
  }
  // Which lamps are lit changes with the hour. Repaint only when it does.
  let lit=null;
  function setLamps(lamps){
    if(lamps===lit)return;
    const data=map.image.data;
    if(lit)for(let i=2;i<data.length;i+=4)data[i]=data[i+1]=0;
    lit=lamps;Object.assign(stats,paintLampField(data,lamps,grid));map.needsUpdate=true;
  }
  return {map,strength,sample,load,setLamps,stats,dispose(){map.dispose();}};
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
