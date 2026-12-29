import * as THREE from 'three';
import {terrainCutOutput} from './terrain-triangles.mjs';
import {createStartupCheckpoint,yieldStartupTask} from './startup-work.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {mitsutsujiFrontageSpecs} from './mitsutsuji-frontages.mjs';
import {forestFloor} from './forest-floor.mjs';

export const mitsuApronSourceIds=Object.freeze(['way/1372838160','way/1372838161']);

export function clipMitsuTerrain(positions,masks){
  const work=clipTerrainWork(positions,masks);let next=work.next();
  while(!next.done)next=work.next();return next.value;
}
export async function clipMitsuTerrainAsync(positions,masks,{yieldWork=yieldStartupTask,clock}={}){
  const checkpoint=createStartupCheckpoint({yieldWork,clock}),work=clipTerrainWork(positions,masks);let next=work.next();
  while(!next.done){const pause=checkpoint();if(pause)await pause;next=work.next();}
  return next.value;
}
function* clipTerrainWork(positions,masks){
  if(!masks.length)return Array.from(positions);
  const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))];
  const indexed=masks.map(p=>({p,b:bounds(p)})),out=terrainCutOutput(positions);
  const extent=[Math.min(...indexed.map(c=>c.b[0])),Math.max(...indexed.map(c=>c.b[1])),Math.min(...indexed.map(c=>c.b[2])),Math.max(...indexed.map(c=>c.b[3]))];
  for(let i=0;i<positions.length;i+=9){
    if(i%4608===0)yield;
    // Almost every world triangle is far from these small cuts. Reject using
    // raw coordinates before allocating triangle/polygon arrays for clipping.
    if(i+8>=positions.length){out.copy(i);continue;}
    const minX=Math.min(positions[i],positions[i+3],positions[i+6]),maxX=Math.max(positions[i],positions[i+3],positions[i+6]);
    const minZ=Math.min(positions[i+2],positions[i+5],positions[i+8]),maxZ=Math.max(positions[i+2],positions[i+5],positions[i+8]);
    let cuts=null;
    if(minX<=extent[1]&&maxX>=extent[0]&&minZ<=extent[3]&&maxZ>=extent[2]){
      for(const cut of indexed)if(minX<=cut.b[1]&&maxX>=cut.b[0]&&minZ<=cut.b[3]&&maxZ>=cut.b[2]){
        (cuts??=[]).push(cut);
      }
    }
    if(!cuts){out.copy(i);continue;}
    const tri=[0,3,6].map(k=>positions.slice(i+k,i+k+3)),flat=tri.map(p=>[p[0],p[2]]);
    let pieces=[flat];for(const cut of cuts){pieces=pieces.flatMap(p=>subtractConvex(p,cut.p));if(!pieces.length)break;}
    const [a,b,c]=tri,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-12)continue;
    for(let p of pieces){if(polygonArea(p)>0)p=[...p].reverse();for(let j=1;j<p.length-1;j++){
      if(Math.abs(polygonArea([p[0],p[j],p[j+1]]))<1e-10)continue;
      for(const [x,z]of [p[0],p[j],p[j+1]]){const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;out.point(x,u*a[1]+v*b[1]+(1-u-v)*c[1],z);}
    }}
  }
  return out.finish();
}

// Close the actual cut edges of the mineral strips down to the DEM. At a
// step the matching edge has a different top elevation. Retain both in that
// case so the downhill face remains visible from either end of the street.
function closeApronEdges(positions,uv,terrainHeight,curbs){
  const edges=new Map();
  const key=p=>p.map(v=>Math.round(v*10000)).join(',');
  for(let i=0;i<positions.length;i+=9){
    const points=[0,3,6].map(j=>positions.slice(i+j,i+j+3));
    for(let j=0;j<3;j++){
      const a=points[j],b=points[(j+1)%3],id=[key(a),key(b)].sort().join('|');
      if(edges.has(id))edges.delete(id);
      else edges.set(id,[a,b]);
    }
  }
  const foot=([x,y,z])=>{
    const skin=terrainHeight(x,z);
    const limit=skin>y?skin+.043:skin-.045;
    return [x,curbs.has(x+','+z)?Math.min(y-.045,limit):limit,z];
  };
  const close=(a,b)=>{
    const c=foot(b),d=foot(a);
    // A single clipped edge can cross the ridge of two DEM triangles.
    // Split only a rising bank where that ridge would show through.
    if((c[1]>b[1]||d[1]>a[1])&&Math.hypot(a[0]-b[0],a[2]-b[2])>.058){
      const mid=a.map((v,i)=>(v+b[i])/2);
      if(terrainHeight(mid[0],mid[2])>(c[1]+d[1])/2-.016){
        close(a,mid);close(mid,b);return;
      }
    }
    const emit=p=>{positions.push(...p);uv.push((p[0]+p[2])/1.5,p[1]/1.5);};
    if(Math.abs(a[1]-d[1])>.001)[b,a,d].forEach(emit);
    if(Math.abs(b[1]-c[1])>.001)[b,d,c].forEach(emit);
  };
  for(const [a,b] of edges.values())close(a,b);
}

// The left collar remains the fallback. Add the filmed cafe side only when
// both registered buildings and the authoritative segments are present.
export function buildMitsuFrontageAprons(root,features,surfaces,materials,terrainPositions){
  const name='Mitsutsuji north frontage mineral seam R89',old=root.getObjectByName(name);
  if(old)return old.userData;
  const sections=(surfaces.segments??[]).filter(s=>mitsuApronSourceIds.includes(s.id));
  if(!sections.length)return {sourceIds:[],triangles:0,reason:'No authoritative emitted path surfaces'};
  const cuts=[];
  for(const f of [...(features.buildings??[]),...(features.water??[])]){
    if(!f.points.some(p=>p[0]>552&&p[0]<580&&p[2]>-342&&p[2]<-318))continue;
    const ring=f.points.slice(0,-1).map(p=>new THREE.Vector2(p[0],p[2]));
    for(const t of THREE.ShapeUtils.triangulateShape(ring,[]))cuts.push(t.map(i=>ring[i].toArray()));
  }
  for(const path of features.paths??[]){
    if(mitsuApronSourceIds.includes(path.id))continue;
    for(let i=1;i<path.points.length;i++){
      const a=path.points[i-1],b=path.points[i];if(Math.max(a[0],b[0])<552||Math.min(a[0],b[0])>580||Math.max(a[2],b[2])< -342||Math.min(a[2],b[2])> -318)continue;
      const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);if(len<.001)continue;
      const radius=pathWidth(path.tags??{})/2+.15,nx=-dz/len*radius,nz=dx/len*radius;
      cuts.push([[a[0]+nx,a[2]+nz],[b[0]+nx,b[2]+nz],[b[0]-nx,b[2]-nz],[a[0]-nx,a[2]-nz]]);
    }
  }
  const street=mitsutsujiFrontageSpecs.every(s=>features.buildings?.some(b=>b.id===s.id&&b.points.length===5));
  const sampleDEM=surfaces.renderedFloor??forestFloor(terrainPositions,null);
  const skin=(x,z)=>sampleDEM?.(x,z)??surfaces.terrainHeight(x,z)-.06;
  const positions=[],uv=[],records=[],terrainMasks=[],curbs=new Set();
  for(const s of sections){
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length=Math.hypot(dx,dz);if(length<.001)continue;
    const nx=dz/length,nz=-dx/length,half=s.width/2,inner=half+.13;
    const width=street&&!s.stair?.93:.42,rows=Math.max(1,Math.ceil(length/.45));
    terrainMasks.push([[s.a[0]+nx*inner,s.a[2]+nz*inner],[s.b[0]+nx*inner,s.b[2]+nz*inner],[s.b[0]-nx*inner,s.b[2]-nz*inner],[s.a[0]-nx*inner,s.a[2]-nz*inner]]);
    const vertex=(t,k,side)=>{
      const offset=side*(inner+k*width),x=s.a[0]+dx*t+nx*offset,z=s.a[2]+dz*t+nz*offset;
      // Keep the pedestrian strip almost level beside the shops. The
      // retained outer face steps down to the actual clipped ground.
      const edge=s.ya+(s.yb-s.ya)*t+(s.curbLip??.025)+.003;
      const diff=skin(x,z)-edge;
      const y=edge+(street?THREE.MathUtils.clamp(diff,-.055,.044):diff)*k;
      if(!k)curbs.add(x+','+z);
      if(![x,y,z].every(Number.isFinite))throw Error('Nonfinite Mitsutsuji apron height');return [x,y,z];
    };
    let emitted=0;
    for(const side of street?[1,-1]:[1])for(let row=0;row<rows;row++)for(let col=0;col<3;col++){
      const v=[vertex(row/rows,col/3,side),vertex((row+1)/rows,col/3,side),vertex((row+1)/rows,(col+1)/3,side),vertex(row/rows,(col+1)/3,side)];
      for(const order of [[0,1,2],[0,2,3]]){
        const tri=order.map(i=>v[i]),flat=tri.map(p=>[p[0],p[2]]);let pieces=[flat];
        for(const cut of cuts){
          if([0,1].some(axis=>cut.every(q=>flat.every(p=>p[axis]<q[axis]))||cut.every(q=>flat.every(p=>p[axis]>q[axis]))))continue;
          pieces=pieces.flatMap(p=>subtractConvex(p,cut));if(!pieces.length)break;
        }
        const [a,b,c]=tri,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
        if(Math.abs(den)<1e-12)continue;
        for(let p of pieces){
          if(polygonArea(p)>0)p=[...p].reverse();
          for(let i=1;i<p.length-1;i++){
            if(Math.abs(polygonArea([p[0],p[i],p[i+1]]))<1e-10)continue;
            for(const [x,z]of [p[0],p[i],p[i+1]]){
              const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,y=u*a[1]+w*b[1]+(1-u-w)*c[1];
              positions.push(x,y,z);uv.push(x/1.5,z/1.5);
            }
            emitted++;
          }
        }
      }
    }
    records.push({sourceId:s.id,a:s.a,b:s.b,ya:s.ya,yb:s.yb,stair:s.stair,width:s.width,collarWidth:width,offset:inner,triangles:emitted});
  }
  if(!positions.length)return {sourceIds:[],triangles:0,reason:'All seam surfaces excluded by mapped ownership'};
  const top=positions.length;
  if(street){
    closeApronEdges(positions,uv,skin,curbs);
    // At a branch the path builder intentionally omits overlapping curb
    // caps. Put a recessed stone bed under the curb footprint so no holes
    // show through the omitted sections. The tread remains the walk owner.
    for(const s of sections){
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);
      if(len<.001)continue;
      // The first stair beyond the shop street begins with a break in
      // the coping. Continue only the recessed bed under its first riser.
      const end=s===sections.at(-1);
      for(const side of [-1,1]){
        const point=(p,y,r,t=0)=>[p[0]+(side*dz*r+dx*t)/len,y-.015,p[2]+(dz*t-side*dx*r)/len];
        const inner=s.width/2-.012,outer=s.width/2+.142;
        const strips=[[point(s.a,s.ya,inner),point(s.b,s.yb,inner),point(s.b,s.yb,outer),point(s.a,s.ya,outer)]];
        if(end)strips.push([point(s.b,s.yb,inner),point(s.b,s.yb,inner,.68),point(s.b,s.yb,outer+.32,.68),point(s.b,s.yb,outer+.32)]);
        for(const strip of strips){
          if(side<0)strip.reverse();
          for(const i of [0,1,2,0,2,3]){const p=strip[i];positions.push(...p);uv.push(p[0]/1.5,p[2]/1.5);}
        }
      }
    }
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=(materials.entryStoneMat??materials.stoneMat).clone();material.color.set('#96978c');material.roughness=1;material.side=THREE.FrontSide;
  const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.receiveShadow=true;
  const previous=surfaces.height.bind(surfaces),sample=makeShoulderTriangleHeight(geometry.attributes.position.array.subarray(0,top));surfaces.height=(x,z)=>sample(x,z)??previous(x,z);
  const priorShoulderExclusion=surfaces.omitEarthShoulder;
  surfaces.omitEarthShoulder=(segment,side)=>(mitsuApronSourceIds.includes(segment.id)&&(street||side===-1))||Boolean(priorShoulderExclusion?.(segment,side));
  mesh.userData={sourceIds:[...new Set(records.filter(r=>r.triangles).map(r=>r.sourceId))],records,drawBatches:1,triangles:positions.length/9,collarWidth:street?.93:.42,side:street?'both shop margins':'north/left uphill only',walkingHeightRegistered:true,
    provenance:'R88 native review pinpointed coarse brown terrain wedges x561..564/z-333..-330; inspected IMG_6659_20210328 wide lane shows mineral margins. Narrow inferred collar outside actual emitted .13m curb, follows each authoritative tread/segment plane and raw terrain at outer edge. Exact source building/water/other-route cuts.',
    limits:'Outside existing curbs. Width inferred, .42 m beside steps and up to .93 m beside shops. No changes to tread count, entry barriers or centre grades.'};
  for(let i=0;i<top;i+=9)terrainMasks.push([[positions[i],positions[i+2]],[positions[i+3],positions[i+5]],[positions[i+6],positions[i+8]]]);
  mesh.userData.clipTerrain=input=>clipMitsuTerrain(input,terrainMasks);
  mesh.userData.clipTerrainAsync=(input,options)=>clipMitsuTerrainAsync(input,terrainMasks,options);
  root.add(mesh);return mesh.userData;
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
