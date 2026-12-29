// Stitch adaptive DEM cells: a coarse cell must share every edge vertex with
// its finely subdivided neighbour, especially beside flattened terraces.
// One viewer/gate-seating contract: keep detail selection and the rendered
// terrain offset together instead of sampling a different height function.
export const terrainSkinDepth=.06;
export function integratedTerrainTriangles(terrain,anchors,pathDistance,terrainHeight,{detailBounds=[]}={}){
  return terrainTriangles(terrain,integratedDetail(terrain,anchors,pathDistance,detailBounds),(x,z)=>terrainHeight(x,z)-terrainSkinDepth);
}
export async function integratedTerrainTrianglesAsync(terrain,anchors,pathDistance,terrainHeight,{detailBounds=[],...pacing}={}){
  return terrainTrianglesAsync(terrain,integratedDetail(terrain,anchors,pathDistance,detailBounds),(x,z)=>terrainHeight(x,z)-terrainSkinDepth,pacing);
}
function integratedDetail(terrain,anchors,pathDistance,detailBounds){
  if(!detailBounds.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[1]&&b[2]<b[3]))throw new TypeError('Terrain detail bounds must be finite [minX,maxX,minZ,maxZ] rectangles');
  return (c,r)=>{
    const x=terrain.xmin+c*terrain.step,z=terrain.zmin+r*terrain.step;
    const nearby=anchors.some(a=>a.radius&&Math.hypot(x+5-a.target[0],z+5-a.target[2])<a.radius*1.5+10);
    // Include the outermost walking routes, one kerb beyond the mountain
    // paving bounds. Their rendered bed uses the same 1 m triangulation.
    const inRange=x>110&&x<1430&&z>-580&&z<330||x>=250&&x<1460&&z>=-630&&z<370;
    const corridor=inRange&&(pathDistance(x+5,z+5)?.distance??100)<8;
    // Architecture may register a real court crossing a coarse cell edge.
    // Own resolution only: keep the sampler/offset and neighbor stitching.
    const registered=detailBounds.some(b=>x<b[1]&&x+terrain.step>b[0]&&z<b[3]&&z+terrain.step>b[2]);
    return nearby||corridor||registered;
  };
}
export function terrainTriangles(terrain,isDetailed,height){
  const work=terrainTriangleWork(terrain,isDetailed,height);let next=work.next();
  while(!next.done)next=work.next();return next.value;
}
export async function terrainTrianglesAsync(terrain,isDetailed,height,{yieldWork,now=()=>performance.now(),budgetMs=32,cacheHeights=false}={}){
  if(typeof yieldWork!=='function')throw new TypeError('Terrain preparation requires yieldWork');
  if(!(budgetMs>0&&budgetMs<=32))throw new RangeError('Terrain preparation budget must be between 0 and 32 ms');
  const work=terrainTriangleWork(terrain,isDetailed,height,cacheHeights);let start=now(),next=work.next();
  while(!next.done){
    if(now()-start>=budgetMs){await yieldWork();start=now();}
    next=work.next();
  }
  return next.value;
}
// Both callers drain the same ordered geometry work. Default sampling retains
// every invocation; only the async caller inserts real task boundaries.
function* terrainTriangleWork(terrain,isDetailed,height,cacheHeights=false){
  const cols=terrain.cols-1,rows=terrain.rows-1,n=10,vertices=[];
  const detail=[];
  for(let r=0;r<rows;r++){
    const row=[];detail.push(row);
    for(let c=0;c<cols;c++){row.push(isDetailed(c,r));yield;}
  }
  const fine=(c,r)=>detail[r]?.[c]??false;
  // Opt in only for a pure, immutable sampler during this generation. Exact
  // numeric keys retain distinct floating-point coordinates; discard each
  // coarse row so the cache never grows with the full terrain height.
  const heights=cacheHeights?new Map():null;
  function sample(x,z){
    if(!heights)return height(x,z);
    let column=heights.get(x);
    if(!column){column=new Map();heights.set(x,column);}
    if(!column.has(z))column.set(z,height(x,z));
    return column.get(z);
  }
  const point=(x,z)=>[x,sample(x,z),z];
  const emit=(a,b,c)=>vertices.push(...point(...a),...point(...b),...point(...c));
  for(let r=0;r<rows;r++){
    heights?.clear();
    for(let c=0;c<cols;c++){
      const x=terrain.xmin+c*terrain.step,z=terrain.zmin+r*terrain.step,s=terrain.step;
      if(fine(c,r)){
        for(let iz=0;iz<n;iz++){
          for(let ix=0;ix<n;ix++){
            const a=[x+ix*s/n,z+iz*s/n],b=[a[0],z+(iz+1)*s/n],d=[x+(ix+1)*s/n,a[1]],e=[d[0],b[1]];
            emit(a,b,d);emit(d,b,e);
          }
          yield;
        }
      }else if([fine(c-1,r),fine(c+1,r),fine(c,r-1),fine(c,r+1)].some(Boolean)){
        const ring=[],edges=[[[x,z],[x,z+s],fine(c-1,r)],[[x,z+s],[x+s,z+s],fine(c,r+1)],[[x+s,z+s],[x+s,z],fine(c+1,r)],[[x+s,z],[x,z],fine(c,r-1)]];
        for(const [a,b,detailed] of edges){const count=detailed?n:1;for(let i=0;i<count;i++)ring.push([a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count]);}
        for(let i=0;i<ring.length;i++)emit([x+s/2,z+s/2],ring[i],ring[(i+1)%ring.length]);
      }else{emit([x,z],[x,z+s],[x+s,z]);emit([x+s,z],[x,z+s],[x+s,z+s]);}
      yield;
    }
  }
  return vertices;
}

// Used only while cutting the terrain at startup. Preserve Array.every's
// handling of missing entries except for owners that require a dense list.
export function finiteTerrainTriangles(values,requireDense=false){
  if(values.length%9)return false;
  for(let i=0;i<values.length;i++){
    if(!Number.isFinite(values[i])&&(requireDense||i in values))return false;
  }
  return true;
}

// Seven successive local cuts keep nearly all input triangles. Reserve a
// numeric Array with room for the split edges, avoiding repeated full-map
// reallocations. It can grow normally for more complex or smaller fixtures.
export function terrainCutOutput(input){
  // Seed double storage in V8. finish() never returns the placeholder.
  const vertices=[NaN];
  vertices.length=input.length+Math.ceil(input.length/1024);
  let cursor=0;
  return {
    copy(i){
      const end=Math.min(i+9,input.length);
      while(i<end)vertices[cursor++]=input[i++];
    },
    point(x,y,z){vertices[cursor++]=x;vertices[cursor++]=y;vertices[cursor++]=z;},
    finish(){vertices.length=cursor;return vertices;}
  };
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
