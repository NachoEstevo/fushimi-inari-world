import * as THREE from 'three';
import {finishRoadSurface} from './street-finish.mjs';
import {pathFootprint} from './path-frame.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {clipConvex,subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';

export const entranceParkingIds=Object.freeze(['way/1325613474','way/626313864','way/264074614']);
const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))];
const overlaps=(a,b)=>a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2];
function triangles(points){
  const ring=points.filter((p,i)=>i===0||p[0]!==points[i-1][0]||p[1]!==points[i-1][1]);
  if(ring.length>2&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1])ring.pop();
  return THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]).map(t=>t.map(i=>ring[i]));
}
// Mapped vehicle and bicycle parking footprints only. Ground remains unchanged: the thin paved
// surface follows it; buildings and all existing path corridors have precedence.
export function buildEntranceAreaSurfaces(root,data,features,ground,streetFinish,network){
  const ways=(Array.isArray(data)?data:data.ways??[]).filter(w=>entranceParkingIds.includes(w.id));
  if(!ways.length)return null;
  const exclusions=[];
  const exclude=p=>exclusions.push({points:p,bounds:bounds(p)});
  for(const building of features.buildings)for(const triangle of triangles(building.points.map(p=>[p[0],p[2]])))exclude(triangle);
  // Remove precisely the same mitres that the street renderer emits.
  // Otherwise a 13 cm stripe of excavated ground shows along every aisle.
  const aisles=new Set(features.paths.filter(p=>p.tags.service==='parking_aisle').map(p=>p.id));
  for(const [i,s]of (network?.segments??[]).entries()){
    if(aisles.has(s.id))exclude(pathFootprint(network.segments,i));
  }
  for(const path of features.paths){
    if(network?.segments&&aisles.has(path.id))continue;
    const radius=pathWidth(path.tags)/2+.13;
    for(let i=1;i<path.points.length;i++){
      const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<.01)continue;
      const nx=-dz/length*radius,nz=dx/length*radius;
      exclude([[a[0]+nx,a[2]+nz],[b[0]+nx,b[2]+nz],[b[0]-nx,b[2]-nz],[a[0]-nx,a[2]-nz]]);
    }
  }
  const positions=[],reports=[],grid=2,offset=.025;
  for(const way of ways){
    const source=triangles(way.points),wayBounds=bounds(way.points),cuts=exclusions.filter(e=>overlaps(wayBounds,e.bounds));
    let area=0,triangleCount=0;
    for(const triangle of source){
      const b=bounds(triangle);
      for(let x=Math.floor(b[0]/grid)*grid;x<b[1];x+=grid)for(let z=Math.floor(b[2]/grid)*grid;z<b[3];z+=grid){
        const clipped=clipConvex(triangle,[[x,z],[x+grid,z],[x+grid,z+grid],[x,z+grid]]);if(!clipped.length)continue;
        const cellBounds=[x,x+grid,z,z+grid];let pieces=[clipped];
        for(const cut of cuts){
          if(!overlaps(cellBounds,cut.bounds))continue;
          pieces=pieces.flatMap(p=>subtractConvex(p,cut.points));if(!pieces.length)break;
        }
        for(let piece of pieces){
          if(polygonArea(piece)<0)piece=[...piece].reverse();
          area+=Math.abs(polygonArea(piece));
          for(let i=1;i<piece.length-1;i++){
            const a=piece[0],b=piece[i],c=piece[i+1];
            if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-5)continue;
            // Counterclockwise x/z order faces down in Three's y-up coordinates.
            for(const p of [piece[0],piece[i+1],piece[i]]){
              // End at the existing road lip. The DEM roadbed is cut
              // lower than its visible ribbon, even just outside it.
              const edge=network?.sample(p[0],p[1]);
              const y=edge&&aisles.has(edge.segment.id)?edge.height:ground(p[0],p[1])+offset;
              if(!Number.isFinite(y))throw Error('Nonfinite mapped parking surface elevation');
              positions.push(p[0],y,p[1]);
            }
            triangleCount++;
          }
        }
      }
    }
    reports.push({id:way.id,area,triangles:triangleCount,materialSource:way.id==='way/264074614'?'2021 photograph IMG_7698_20210405 shows dark asphalt inside bicycle entrance; extending finish across mapped recess is inferred':way.tags.surface==='asphalt'?'OSM surface tag':'inferred asphalt from four mapped asphalt parking aisles'});
  }
  if(!positions.length)return null;
  // Reuse the same mineral grain as the access lane, continuous in metres.
  // A neutral average keeps the paved recess legible if its map is absent.
  const material=new THREE.MeshStandardMaterial({
    color:'#626665',roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.computeVertexNormals();geometry.computeBoundingSphere();
  finishRoadSurface(geometry,material,streetFinish);
  if(streetFinish?.aggregate)material.color.set('#c9cfcb');
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Mapped entrance parking terrain-conforming asphalt';
  mesh.receiveShadow=true;
  mesh.userData={ways:reports,grid,offset,precedence:'Existing paths and building footprints subtracted exactly; parking sits 0.025m above unchanged ground except where it joins a service-aisle edge',provenance:'entrance-surfaces-r54.json OSM parking polygons; NPC asphalt explicit, south parking material inferred from mapped asphalt aisles. No terrain flattening or new grass.'};root.add(mesh);return mesh;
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
