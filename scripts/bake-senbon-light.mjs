// Run with node scripts/bake-senbon-light.mjs (C++17, cwebp). Offline only.
// The normal and high renderers both read one small, shared RGBA light field.
import {timberField} from './senbon-timber-light.mjs';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import * as THREE from 'three';
import {heightAt} from '../fushimi_inari/geography/geo-core.mjs';
import {makePathSurfaces} from '../fushimi_inari/integrated-world/path-surfaces.mjs';
import {pathFrame} from '../fushimi_inari/integrated-world/path-frame.mjs';
import {makeSpatial} from '../fushimi_inari/integrated-world/spatial.mjs';
import {buildSenbon,TIMBER_ATLAS} from '../fushimi_inari/integrated-world/senbon.mjs';
import {senbonFork,senbonRibbon,senbonLightUV,SENBON_ATLAS} from '../fushimi_inari/integrated-world/senbon-fork.mjs';
import {routeSpec} from '../fushimi_inari/integrated-world/route-spec.mjs';
import {SUN_DIRECTIONS} from '../fushimi_inari/integrated-world/atmosphere-profile.mjs';

const root=new URL('../fushimi_inari/',import.meta.url);
const target=fileURLToPath(new URL('assets/textures/senbon/',root));
const {width,height}=SENBON_ATLAS;
const clamp=x=>Math.min(1,Math.max(0,x));
const fade=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);

async function prepare(){
  const load=async name=>JSON.parse(await readFile(new URL(name+'.json',root)));
  const terrain=await load('geography/terrain'),features=await load('geography/features');
  const spatial=makeSpatial(terrain,features,await load('integrated-world/anchors'));
  const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
  const mat=()=>new THREE.MeshPhysicalMaterial(),group=new THREE.Group(),lights=[];
  const legacy={torii:{fresh:mat(),weathered:mat()},materials:{vermilionMat:mat(),blackNemakiMat:mat(),lanternGlowMat:mat()}};
  // Inscriptions are paint. They have no thickness and never occlude the sun.
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  const report=buildSenbon(group,legacy,spatial,surfaces.height,[],lights);
  delete globalThis.document;
  group.updateWorldMatrix(true,true);
  const triangles=[],p=new THREE.Vector3(),m=new THREE.Matrix4();
  group.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.isInstancedMesh&&mesh.parent?.name!=='Senbon · tsuri-dōrō')return;
    const {index,attributes:{position,headerTrim:trim}}=mesh.geometry;
    for(let j=0;j<(mesh.isInstancedMesh?mesh.count:1);j++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(j,m);else m.copy(mesh.matrixWorld);
      for(let i=0;i<(index?.count??position.count);i++){
        p.fromBufferAttribute(position,index?index.getX(i):i);
        const inset=trim?Math.max(0,p.x*trim.getZ(j)-.98):0;
        p.applyMatrix4(m);
        if(inset){p.x+=inset*trim.getX(j);p.z+=inset*trim.getY(j);}
        triangles.push(p.x,p.y,p.z);
      }
    }
  });
  console.log(report.gates,'gates,',lights.length,'lanterns');
  return {triangles,surfaces,lights,group};
}

// Rasterise in chart space with the exact diagonal used by path-meshes.
// In particular the broad outside edge of a bend isn't a simple offset.
function receivers({segments}){
  const positions=new Float32Array(width*height*3);
  const triangle=(a,b,c)=>{
    const [ax,ay]=a,[bx,by]=b,[cx,cy]=c;
    const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(Math.abs(den)<1e-7)return;
    for(let y=Math.ceil(Math.min(ay,by,cy));y<=Math.max(ay,by,cy);y++){
      for(let x=Math.ceil(Math.min(ax,bx,cx));x<=Math.max(ax,bx,cx);x++){
        const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den;
        const v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den,w=1-u-v;
        if(Math.min(u,v,w)<-1e-8)continue;
        const i=(y*width+x)*3;
        for(let j=0;j<3;j++)positions[i+j]=u*a[j+2]+v*b[j+2]+w*c[j+2];
      }
    }
  };
  const fork=senbonFork(segments);
  for(const [i,s]of segments.entries()){
    if(!routeSpec.senbon.paths.some(p=>p.id===s.id))continue;
    const {startNormal,endNormal}=pathFrame(segments,i);
    const point=(p,h,d)=>{
      const [x,z]=p===s.a?startNormal:endNormal;
      return [p[0]+x*d,h,p[2]+z*d];
    };
    senbonRibbon(s,point,fork,{senbon:false,senbonGravel:true},(gravel,...corners)=>{
      const [a,b,c,d]=corners.map(([x,y,z,u,v])=>{
        const [s,t]=senbonLightUV(u,v,gravel);
        if(s<0||s>1||t<0||t>1)throw Error('Receiver outside atlas');
        return [width*s-.5,height*t-.5,x,y,z];
      });
      triangle(a,b,c);triangle(a,c,d);
    });
  }
  return positions;
}

async function trace(dir,triangles,points,normals){
  const indices=[],probes=new Float32Array(points.length*2);
  for(let i=0;i<points.length/3;i++){
    if(!points[i*3])continue;
    const j=i*3;
    probes.set([points[j],points[j+1],points[j+2],normals?.[j]??0,normals?.[j+1]??1,normals?.[j+2]??0],indices.length*6);
    indices.push(i);
  }
  const header=new Uint32Array([triangles.length/9,indices.length]);
  const input=join(dir,'probes'),exe=join(dir,'ambient');
  console.log(header[0],'triangles,',header[1],'samples');
  await writeFile(input,Buffer.concat([Buffer.from(header.buffer),Buffer.from(new Float32Array(triangles).buffer),
    Buffer.from(probes.buffer,0,indices.length*24)]));
  const source=fileURLToPath(new URL('scripts/shrine-ambient.cpp',root));
  execFileSync(process.env.CXX??'c++',['-std=c++17','-O3','-pthread','-ffp-contract=off',source,'-o',exe]);
  execFileSync(exe,[input,input+'.occ','80',...SUN_DIRECTIONS.day.map(String),...SUN_DIRECTIONS.gold.map(String)]);
  const hits=await readFile(input+'.occ'),field=new Uint8Array(points.length);
  if(hits.length!==indices.length*3)throw Error('Wrong sample count');
  for(let i=0;i<indices.length;i++){
    for(let c=0;c<3;c++)field[indices[i]*3+c]=hits[i*3+c];
  }
  return field;
}

function noise(x,z){
  const hash=(a,b)=>{
    let n=Math.imul(a,374761393)^Math.imul(b,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  const a=Math.floor(x),b=Math.floor(z),u=fade(x-a,0,1),v=fade(z-b,0,1);
  return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1));
}

function canopy(x,z){
  // A broad, inferred broken canopy and small leaf gaps modulate the
  // transmitted sun. No moving tree or visitor is baked into the atlas.
  const veil=noise(x*.27,z*.27)*.48+noise(x*1.4,z*1.4)*.28+noise(x*5,z*5)*.17+noise(x*12,z*12)*.07;
  return {sky:.24+.76*fade(veil,.31,.65),patch:.055+.945*fade(veil,.4,.65)};
}

function shade(field,points,lights){
  const out=Buffer.alloc(width*height*4),sum=[0,0,0,0];
  for(let i=0;i<points.length;i+=3){
    const x=points[i],y=points[i+1],z=points[i+2],k=i/3,p=k*4;
    out[p]=255;out[p+3]=128;
    if(!x)continue;
    const ao=(.56*field[i]+.11*((field[i-3]??0)+(field[i+3]??0)+field[i-width*3]+field[i+width*3]))/63;
    const {sky,patch}=canopy(x,z);
    let lamp=0;
    for(const [a,b,c]of lights){
      const d2=(x-a)**2+(y-b)**2+(z-c)**2;
      lamp+=4*(b-y)/Math.pow(.78+d2,1.5);
    }
    // Keep alpha >= .5 to preserve RGB when decoded through premultiplied
    // image paths. Compress the broad, smooth spill to 7 bits.
    const course=(k%width+.5)*SENBON_ATLAS.length/width/.65;
    const offset=((Math.floor(k/width)%(height/2)+.5)*2/height-.5)*SENBON_ATLAS.span;
    const side=Math.abs(offset)>.397;
    // Vary actual stone courses, keeping the half-tile stagger on the sides.
    const block=noise(Math.floor(course+(side?.5:0)),side?Math.sign(offset)*7:0);
    const stone=Math.abs(offset)<.66?1+(block-.5)*.26:1;
    out[p]=Math.round(255*clamp((1-1.42*ao)*(.71+.29*sky)*stone));
    out[p+1]=Math.round(field[i+1]*patch);
    out[p+2]=Math.round(field[i+2]*(.42+.58*patch));
    out[p+3]=128+Math.round(127*clamp(lamp));
    for(let j=0;j<4;j++){
      // Coarse levels before lossless encoding preserve the narrow slits
      // that lossy chroma subsampling would smear into adjacent channels.
      const step=j===3?4:6;
      out[p+j]=Math.min(255,Math.round(out[p+j]/step)*step);
      sum[j]+=out[p+j];
    }
  }
  if(sum.some(n=>!Number.isFinite(n)||n<=0))throw Error('Empty lighting channel');
  console.log('channel sums',sum);
  // Pad high mip levels across the outer shoulder, not between the arms.
  for(let y=0;y<height;y++){
    const v=y%(height/2),lo=Math.round((.5-1/SENBON_ATLAS.span)*height/2);
    const row=y+Math.min(height/2-1-lo,Math.max(lo,v))-v;
    if(y!==row)out.copy(out,y*width*4,row*width*4,(row+1)*width*4);
  }
  return out;
}

async function encode(dir,name,{width:w,height:h},pixels){
  const source=join(dir,name+'.pam');
  const header='P7\nWIDTH '+w+'\nHEIGHT '+h+'\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n';
  await writeFile(source,Buffer.concat([Buffer.from(header),pixels]));
  execFileSync('cwebp',['-quiet','-lossless','-m','5',source,'-o',join(target,name+'-v1.webp')]);
}
const dir=await mkdtemp(join(tmpdir(),'senbon-light-'));
try{
  const {triangles,surfaces,lights,group}=await prepare();
  await mkdir(target,{recursive:true});
  const points=receivers(surfaces),field=await trace(dir,triangles,points);
  await encode(dir,'paving',SENBON_ATLAS,shade(field,points,lights));
  const timber=await timberField(group,lights,(p,n)=>trace(dir,triangles,p,n),canopy);
  await encode(dir,'timber',TIMBER_ATLAS,timber);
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
