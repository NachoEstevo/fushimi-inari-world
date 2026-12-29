// node --loader ./scripts/webgpu-test-loader.mjs scripts/bake-keihan-light.mjs
// Offline only. Requires cwebp and a C++17 compiler as for shrine-ambient.
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import * as THREE from 'three';
import {heightAt} from '../fushimi_inari/geography/geo-core.mjs';
import {makePathSurfaces} from '../fushimi_inari/integrated-world/path-surfaces.mjs';
import {buildKeihanStation} from '../fushimi_inari/integrated-world/keihan-station.mjs';
import {buildKeihanStationDetailPolish} from '../fushimi_inari/integrated-world/keihan-station-detail-polish.mjs';
import {platformUV,PLATFORM_UV} from '../fushimi_inari/integrated-world/keihan-platform-light.mjs';
import {wallX,wallYaw,posterZ} from '../fushimi_inari/integrated-world/keihan-station-platform.mjs';

const root=new URL('../fushimi_inari/',import.meta.url);
const target=fileURLToPath(new URL('assets/textures/keihan/',root));
const {width,height,start,end,span}=PLATFORM_UV;
const clamp=x=>Math.min(1,Math.max(0,x));
const fade=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);
const bell=x=>Math.exp(-x*x);
const repeat=(x,d)=>x-d*Math.round(x/d);

async function prepare(){
  const load=async name=>JSON.parse(await readFile(new URL('geography/'+name+'.json',root)));
  const features=await load('features'),terrain=await load('terrain');
  const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
  const station=buildKeihanStation(new THREE.Group(),{},features,surfaces);
  buildKeihanStationDetailPolish({keihanStation:station});
  // The train and threshold travel. Only the fixed structures occlude this
  // atlas. Drinks move, but the two cabinets have static collider envelopes.
  station.trainGroup.visible=station.thresholdGroup.visible=false;
  const {group,spec}=station;
  for(const {args:[x,z,w,d,yaw,lo,hi,tag]}of station.colliders){
    if(tag!=='keihan-platform-vending')continue;
    const casework=new THREE.Mesh(new THREE.BoxGeometry(w*2,hi-lo,d*2));
    casework.position.set(x,(lo+hi)/2,z);casework.rotation.y=yaw;group.add(casework);
  }
  group.updateWorldMatrix(true,true);
  const triangles=[],p=new THREE.Vector3();
  group.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent)return;
    const {index,attributes:{position}}=mesh.geometry;
    for(let i=0;i<(index?.count??position.count);i++){
      p.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
      triangles.push(p.x,p.y,p.z);
    }
  });
  return {triangles,spec};
}

function sample(spec,u,v){
  const z=v+start,F=spec.platformFloor;
  if(u<23.7){
    const x=u<13.25?u-310.5:u-13.5-324;
    if((u<13.25&&u<.45)||(u>=13.25&&u<13.85)||z< -204||z> -149)return;
    return ['deck',x,F,z,0,1,0];
  }
  if(u<28){
    const h=u-24.3;
    if(h<-.2||h>3.32||z< -202||z> -151.6)return;
    return ['wall',wallX(z)-(h>2.44?.07:.08),F+h,z,Math.sin(wallYaw),0,Math.cos(wallYaw)];
  }
  const {rampFoot:a,rampHead:b}=spec.gate;
  const dx=a[0]-b[0],dz=a[2]-b[2],dy=a[1]-b[1],d=Math.hypot(dx,dz);
  const w=u-29.7,t=(v-3)/d;
  if(Math.abs(w)>1.48||t<-.02||t>1.02)return;
  return ['ramp',b[0]+t*dx+w*dz/d,b[1]+t*dy,b[2]+t*dz-w*dx/d,-dx*dy/d**2,1,-dz*dy/d**2];
}

async function trace(dir,triangles,spec){
  const indices=[],probes=new Float32Array(width*height*6);
  for(let i=0;i<width*height;i++){
    const u=(i%width+.5)/width,v=(Math.floor(i/width)+.5)/height;
    const q=sample(spec,u*span,v*(end-start));if(!q)continue;
    const [chart,x,y,z]=q,[a,b]=platformUV(chart,x,y-spec.platformFloor,z,spec);
    if(Math.max(Math.abs(u-a),Math.abs(v-b))>1e-5)throw Error('Light chart mismatch at '+[x,y,z]);
    probes.set(q.slice(1),indices.length*6);indices.push(i);
  }
  const header=new Uint32Array([triangles.length/9,indices.length]);
  const input=join(dir,'probes'),exe=join(dir,'ambient');
  console.log(header[0],'triangles,',header[1],'light samples');
  await writeFile(input,Buffer.concat([Buffer.from(header.buffer),Buffer.from(new Float32Array(triangles).buffer),
    Buffer.from(probes.buffer,0,indices.length*24)]));
  const source=fileURLToPath(new URL('scripts/shrine-ambient.cpp',root));
  execFileSync(process.env.CXX??'c++',['-std=c++17','-O3','-pthread','-ffp-contract=off',source,'-o',exe]);
  execFileSync(exe,[input,input+'.occ','96']);
  const hits=await readFile(input+'.occ');
  const result=new Float32Array(width*height);
  for(let i=0;i<indices.length;i++)result[indices[i]]=hits[i]/63;
  return result;
}

// Hemispherical visibility modulates indirect sky, never the moving solar
// shadow. A small additional falloff represents the deeper part of the shed.
function occlusion(spec,field){
  const out=Buffer.alloc(width*height*3,255);
  for(let i=0;i<field.length;i++){
    const u=(i%width+.5)/width*span,v=(Math.floor(i/width)+.5)/height*(end-start);
    const q=sample(spec,u,v);if(!q)continue;
    const [chart,x,y,z]=q;
    const blocked=.56*field[i]+.11*((field[i-1]??0)+(field[i+1]??0)+(field[i+width]??0)+(field[i-width]??0));
    const south=fade(z,-203,-200.2)*(1-fade(z,-152,-149));
    const shelter=chart==='wall'?.34:chart==='ramp'?.18:x< -311?.24*fade(-x,316.9,321):.41*fade(x,-306.9,-300);
    const inside=chart==='ramp'?1:south;
    const value=1-inside*(1-Math.max(.115,(1-shelter)*(1-1.56*blocked)));
    out.fill(Math.round(255*value),i*3,i*3+3);
  }
  return out;
}

// Broad irradiance, not glowing paint. Tube centres follow the fittings.
// Keep the tiny moving highlights and dynamic occluders in the renderer.
function fixtures(spec){
  const out=Buffer.alloc(width*height*3);
  for(let i=0;i<width*height;i++){
    const u=(i%width+.5)/width*span,v=(Math.floor(i/width)+.5)/height*(end-start);
    const q=sample(spec,u,v);if(!q)continue;
    const [chart,x,y,z]=q,h=y-spec.platformFloor;
    const south=fade(z,-201,-199)*(1-fade(z,-154,-151.8));
    const tube=bell(repeat(z+200,3.2)/1.38);
    let lamp=0,blue=0,incandescent=0;
    if(chart==='deck'){
      lamp=(.20+.21*tube)*bell((x+302.4)/2.4)*south;
      if(x< -311)lamp=.20*bell((x+319.3)/2.7)*south;
      blue=.84*bell((x+300.13)/1.12)*bell((z+169.625)/1.44);
      incandescent=.38*bell((z+151.48)/1.2)*bell((x+302.9)/2.86);
    }else if(chart==='wall'){
      lamp=(.16+.10*tube)*bell((h-2.2)/1.95)*south;
      for(const pos of [...posterZ,-188,-169.625]){
        const cone=.43+.24*Math.max(0,3.06-h);
        incandescent+=.91*bell((z-pos)/cone)*bell((h-2.69)/1.45);
      }
      blue=.38*bell((h-1.5)/.87)*bell((z+169.625)/1.71);
    }else{
      incandescent=.18+.27*bell(repeat(z+132.7,2.7)/.88);
    }
    const rgb=[lamp+.58*blue+incandescent,lamp*.95+.81*blue+.76*incandescent,lamp*.82+blue+.45*incandescent];
    for(let j=0;j<3;j++)out[i*3+j]=Math.round(255*clamp(rgb[j]));
  }
  return out;
}

async function encode(dir,stem,data,scale){
  const source=join(dir,stem+'.ppm');
  await writeFile(source,Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),data]));
  execFileSync('cwebp',['-quiet','-m','6','-q','92','-resize',String(width/scale),String(height/scale),
    source,'-o',join(target,stem+'-v1.webp')]);
}
const dir=await mkdtemp(join(tmpdir(),'keihan-light-'));
try{
  const {triangles,spec}=await prepare();
  await mkdir(target,{recursive:true});
  const field=await trace(dir,triangles,spec);
  await encode(dir,'occlusion',occlusion(spec,field),1);
  await encode(dir,'practicals',fixtures(spec),2);
}finally{await rm(dir,{recursive:true,force:true});}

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
