import {isMountainPathSegment,mountainKerbWidth} from './mountain-path-layout.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs?v=99-release';
import {pathFootprint} from './path-frame.mjs?v=10';

// In the 1 m trail grid, the triangles meet along integer x, z and x+z.
// A tread can intersect a bank even when every grid point inside it clears.
// Check each change of plane on its rim, and the grid points enclosed by it.
function visitRim(a,b,visit){
  visit(...a);
  for(let j=0;j<3;j++){
    const x=j<2?a[j]:a[0]+a[1],y=j<2?b[j]:b[0]+b[1];
    for(let n=Math.floor(Math.min(x,y))+1;n<Math.max(x,y);n++){
      const t=(n-x)/(y-x);
      visit(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]));
    }
  }
}

// On these three narrow turns the uphill bank crosses the outer lip.
// Keep the rest of the mountain soil and its planting sites untouched.
function clearOuterKerb(s){
  return s.id==='way/127324643'&&s.distance<21  // Kandakara approach
    ||s.id==='way/626313702'&&s.distance<76     // Kiyohashi fork
    ||s.id==='way/1148288542'&&s.a[2]<-580;    // north bend
}

// A bounded mitre scales both offsets. Use the same cross-section as
// path-meshes and leave 25 mm of stone showing above the forest floor.
function outerRim(p,q,ratio){
  return [p[0]+(p[0]-q[0])*ratio,p[1]+(p[1]-q[1])*ratio,p[2]+.025];
}

function clearInterior(a,b,c,clear){
  const bx=b[0]-a[0],bz=b[1]-a[1],cx=c[0]-a[0],cz=c[1]-a[1];
  const cross=bx*cz-bz*cx;
  if(Math.abs(cross)<1e-9)return;
  const left=Math.ceil(Math.min(a[0],b[0],c[0])),right=Math.max(a[0],b[0],c[0]);
  const north=Math.ceil(Math.min(a[1],b[1],c[1])),south=Math.max(a[1],b[1],c[1]);
  for(let x=left;x<=right;x++)for(let z=north;z<=south;z++){
    const u=((x-a[0])*cz-(z-a[1])*cx)/cross,v=((z-a[1])*bx-(x-a[0])*bz)/cross;
    if(u>=0&&v>=0&&u+v<=1)clear(x,z,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
}

export function mountainPathBed(network,apron=null){
  const {terrainHeight,segments}=network,changed=new Map(),heights=new Map();
  // Only the local mountain bounds enter the key. No centimetre rounding.
  const key=(x,z)=>x*4096+z;
  function at(x,z){
    const k=key(x,z);
    if(!heights.has(k))heights.set(k,{k,y:terrainHeight(x,z)-terrainSkinDepth});
    return heights.get(k);
  }
  let steps=0,slopes=0,affected=0;
  function clear(x,z,top){
    const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,lower=u+v<=1;
    const p=lower?at(a,b):at(a+1,b+1),q=at(a+1,b),r=at(a,b+1);
    const i=lower?1-u-v:u+v-1,j=lower?u:1-v,k=lower?v:1-u;
    const error=i*p.y+j*q.y+k*r.y-top;
    if(error<=1e-6)return;
    // Lower only protruding supports, never the already recessed low bank.
    const high=t=>Math.max(0,t.y-top);
    const scale=Math.min(1,error/(i*high(p)+j*high(q)+k*high(r)));
    for(const [vertex,w] of [[p,i],[q,j],[r,k]])if(w>0&&vertex.y>top){
      vertex.y-=high(vertex)*scale;
      changed.set(vertex.k,vertex.y+terrainSkinDepth);
    }
    affected++;
  }
  for(let index=0;index<segments.length;index++){
    const s=segments[index];if(!isMountainPathSegment(s))continue;
    const rim=pathFootprint(segments,index);
    for(let i=0;i<4;i++)rim[i].push((i===0||i===3?s.ya:s.yb)-.025);
    if(s.stair)steps++;else slopes++;
    for(let i=0;i<4;i++)visitRim(rim[i],rim[(i+1)%4],clear);
    // Sloping pavers change planes along 0→2 (the fan in pathMeshWork).
    // At a bend the two halves have different crossfalls. Audit that
    // diagonal as well as the actual terrain vertices inside each half.
    if(s.ya!==s.yb)visitRim(rim[0],rim[2],clear);
    clearInterior(rim[0],rim[1],rim[2],clear);
    clearInterior(rim[0],rim[2],rim[3],clear);
    if(!clearOuterKerb(s))continue;
    const ratio=mountainKerbWidth/s.width;
    for(const [i,j] of [[0,1],[3,2]]){
      const a=outerRim(rim[i],rim[3-i],ratio),b=outerRim(rim[j],rim[3-j],ratio);
      visitRim(a,b,clear);clear(...b);
    }
  }
  // The three-way curb and the gravel stair returns are also on the
  // 1 m grid. Clip their real facets, including the non-horizontal mitres.
  // Terrain beside an outside edge can otherwise come up through a step.
  if(apron){
    const clearFaces=p=>{
      for(let j=0;j<p.length;j+=9){
        const v=k=>[p[k],p[k+2],p[k+1]-.025];
        const a=v(j),b=v(j+3),c=v(j+6);
        visitRim(a,b,clear);visitRim(b,c,clear);visitRim(c,a,clear);
        clearInterior(a,b,c,clear);
      }
    };
    clearFaces(apron.stone);clearFaces(apron.gravel);
    for(const s of segments)if(s.accessJunction==='tamayamaPorch'||s.accessJunction==='okumiyaFoot'||s.accessJunction==='okumiya')
      clearFaces(s.accessJunctionTriangles);
  }
  heights.clear();
  return {steps,slopes,affected,vertices:changed.size,
    height:(x,z)=>((x>=250&&x<=1455&&z>=-630&&z<=365)||
      (apron&&((x>=89&&x<=105&&z>=-40&&z<=-7)||(x>=114&&x<=127&&z>=-22&&z<=-4))))&&Number.isInteger(x)&&Number.isInteger(z)?
      changed.get(key(x,z))??terrainHeight(x,z):terrainHeight(x,z)};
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
