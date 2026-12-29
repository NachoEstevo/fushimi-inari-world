import {partitionWalkingTopsR96} from './path-top-ownership-r96.mjs';
import {telemetry} from './telemetry.mjs';
import {partitionStationStreetTops} from './station-street-path-ownership.mjs';
import * as THREE from 'three';
import {omotesandoContextSpecR95} from './omotesando-context-r95.mjs';
import {spatialMeshWork} from './spatial-mesh.mjs';
import {cornerGrade,driveGrade} from './hommachi-junction.mjs';
import {finishRoadSurface} from './street-finish.mjs';
import {pathFrame,pathFootprint} from './path-frame.mjs?v=10';
import {fineGranite,senbonPaving} from './surface-materials.mjs';
import {myobuStones,myobuWay} from './myobu-stones.mjs';
import {senbonFork,senbonRibbon,senbonLightUV} from './senbon-fork.mjs';
import {senbonGravel,senbonDrain} from './senbon-aggregate.mjs';
import {omotesandoPaving} from './omotesando-paving.mjs';
import {outsideArrival} from './okusha-arrival.mjs';
import {mountainStep,stairCoping} from './mountain-steps.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs?v=99-release';
import {isMountainPathSegment,mountainKerbWidth,mountainShoulder,mountainPathUV} from './mountain-path-layout.mjs';
import {mountainPathMaterials,stainMountainSteps} from './mountain-path-materials.mjs';
import {partitionOkushaPathTrianglesR95} from './okusha-path-junction-r95.mjs';
import {subtractConvex} from './entrance-area-surfaces-layout.mjs';

// Only the Omotesando ribbon yields to its mapped Hommachi road. Preserve
// vertex height and UV interpolation; walking remains owned by the network.
export function clipOmotesandoRoadRibbon(quad,segments){
  return clipPathRibbon(quad,omotesandoRoadCuts(segments));
}
function omotesandoRoadCuts(segments){
  const roads=segments.filter(s=>s.id==='way/79699850'&&!s.stair);
  return roads.map((_,i)=>pathFootprint(roads,i));
}
function clipPathRibbon(quad,masks){
  let pieces=[[quad[0],quad[1],quad[2]],[quad[0],quad[2],quad[3]]];
  for(const mask of masks){
    if(!pieces.length)break;
    pieces=pieces.flatMap(tri=>{
      if(Math.min(...tri.map(p=>p[0]))>=Math.max(...mask.map(p=>p[0]))||Math.max(...tri.map(p=>p[0]))<=Math.min(...mask.map(p=>p[0]))||Math.min(...tri.map(p=>p[2]))>=Math.max(...mask.map(p=>p[1]))||Math.max(...tri.map(p=>p[2]))<=Math.min(...mask.map(p=>p[1])))return [tri];
      const [a,b,c]=tri,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
      return subtractConvex(tri.map(p=>[p[0],p[2]]),mask).flatMap(poly=>{
        const points=poly.map(([x,z])=>{
          const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;
          return a.map((value,k)=>k===0?x:k===2?z:u*value+v*b[k]+(1-u-v)*c[k]);
        });
        return points.slice(2).map((p,j)=>[points[0],points[j+1],p]);
      });
    });
  }
  return pieces;
}

export function buildPathMeshes(network,legacy,ground,streetFinish){
  const work=pathMeshWork(network,legacy,ground,streetFinish);let next=work.next();
  while(!next.done)next=work.next();return next.value;
}
export async function buildPathMeshesAsync(network,legacy,ground,{streetFinish,deriveNormals=false,yieldWork,now=()=>performance.now(),budgetMs=32,onStage=()=>{}}={}){
  if(typeof yieldWork!=='function')throw new TypeError('Path preparation requires yieldWork');
  if(!(budgetMs>0&&budgetMs<=32))throw new RangeError('Path preparation budget must be between 0 and 32 ms');
  const work=pathMeshWork(network,legacy,ground,streetFinish,deriveNormals);let start=now(),next=work.next();
  while(!next.done){
    if(next.value)onStage(next.value);
    if(now()-start>=budgetMs){await yieldWork();start=now();}
    next=work.next();
  }
  return next.value;
}
// Neighbouring curb strips and mountain shoulders sample identical points.
// A small exact-coordinate memo returns the same heights without resampling.
export function recentGround(ground,size=8){
  const xs=new Float64Array(size).fill(NaN),zs=new Float64Array(size).fill(NaN),heights=new Array(size);let next=0;
  return (x,z)=>{
    // Signed zero stays uncached so a sign-sensitive sampler sees each call.
    if(x!==0&&z!==0)for(let i=0;i<size;i++)if(xs[i]===x&&zs[i]===z)return heights[i];
    const height=ground(x,z);
    if(x!==0&&z!==0){xs[next]=x;zs[next]=z;heights[next]=height;next=(next+1)%size;}
    return height;
  };
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const up=(p,h)=>[p[0],p[1]+h,p[2]];
// Keep material ownership, interpolation and sampling identical. The async
// caller yields between strips and the existing atomic partition stages.
function* pathMeshWork(network,legacy,sourceGround,streetFinish,deriveNormals=false){
  const ground=recentGround(sourceGround);
  const trailSoil=network.renderedFloor?(x,z)=>{
    const height=network.renderedFloor(x,z);
    return height==null?ground(x,z):height+terrainSkinDepth;
  }:ground;
  yield 'path ribbons and curbs';
  const group=new THREE.Group(),buckets={stone:[],earth:[],kandakaraGravel:[],street:[],restricted:[],edge:[],rail:[],senbon:[],senbonGravel:[],senbonDrain:[],precinct:[],omotesando:[],mountainPaving:[],mountainTread:[],mountainRiser:[],mountainRetaining:[]};
  const uvBuckets={mountainRiser:[],stone:[],precinct:[],senbon:[],senbonGravel:[],senbonDrain:[],omotesando:[],mountainPaving:[],mountainTread:[],mountainRetaining:[]};
  const uvByVertices=new Map(Object.entries(uvBuckets).map(([key,uv])=>[buckets[key],uv]));
  const detail={segments:0,treads:0,groundedShoulders:0,retainingFaces:0,scope:'Mountain stone paths east of x=255 m and the resolved Okumiya flight'};
  let roadCuts=null,myobu=null,courtCuts;
  const quad=(out,...corners)=>{
    const uv=uvByVertices.get(out);
    for(const polygon of outsideArrival(corners))for(let i=1;i<polygon.length-1;i++)for(const p of [polygon[0],polygon[i+1],polygon[i]]){
      out.push(p[0],p[1],p[2]);if(uv)uv.push(p[3]??p[0]/2,p[4]??p[2]/2);
    }
  };
  const paving=s=>s.kind==='stone'&&s.ya<55&&s.a[0]>-140&&Math.abs(s.a[2])<85&&
    (s.a[0]<120||s.id==='way/1385048220'||s.id==='way/105449724')?'precinct':s.kind;
  const fork=senbonFork(network.segments);
  fork?.landing(buckets,quad);
  network.myobuTurn?.emit(buckets,quad,fork);
  if(network.senbonCrossing){
    const {tops,walls}=network.senbonCrossing;
    buckets.precinct.push(...tops);buckets.edge.push(...walls);
    for(let i=0;i<tops.length;i+=3)uvBuckets.precinct.push(tops[i]/2,tops[i+2]/2);
  }
  for(const [index,s] of network.segments.entries()){
    yield;
    if(s.romonPodium||s.crossing)continue;
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);
    const {prev,next,startNormal,endNormal}=pathFrame(network.segments,index);
    const point=(p,y,offset)=>{
      const n=p===s.a?startNormal:endNormal,x=p[0]+n[0]*offset,z=p[2]+n[1]*offset;
      if(s.hommachiBank)y=driveGrade(x,z,y,s.hommachiBank);
      return [x,s.hommachiLevel!=null?cornerGrade(x,z,y,s.hommachiLevel):y,z];
    };
    const senbon=['way/260121328','way/377968455'].includes(s.id);
    const mountain=isMountainPathSegment(s)||(s.squareEnds&&s.stair);
    if(mountain){detail.segments++;if(s.stair)detail.treads++;}
    if(s.accessJunctionTriangles){
      // The two near-precinct junction patches remove overlapping ribbons.
      // Walking reads these same triangles; keep the existing material/cell
      // batches instead of layering a second decal or an extra draw object.
      const bucket=paving(s);
      buckets[bucket].push(...s.accessJunctionTriangles);
      if(uvBuckets[bucket])for(let i=0;i<s.accessJunctionTriangles.length;i+=3)uvBuckets[bucket].push(s.accessJunctionTriangles[i]/2,s.accessJunctionTriangles[i+2]/2);
    }else if(senbon){
      senbonRibbon(s,point,fork,buckets,quad);
    }else if(s.id===myobuWay&&fork){
      myobu??=myobuStones(network,clipPathRibbon);
      myobu.emit(s,point,len,buckets,quad);
    }else if(s.id==='way/105449722'&&!s.stair){
      const visualWidth=Math.min(s.width,omotesandoContextSpecR95.centralSlabWidth),u=visualWidth/1.6,va=s.distance/3.2,vb=(s.distance+len)/3.2;
      // Source width8m describes the public corridor. Only its middle4.8m
      // uses long slabs; the shoulder owner fills2.4..4m with fine cobbles.
      const ribbon=[[...point(s.a,s.ya,-visualWidth/2),0,va],[...point(s.b,s.yb,-visualWidth/2),0,vb],[...point(s.b,s.yb,visualWidth/2),u,vb],[...point(s.a,s.ya,visualWidth/2),u,va]];
      roadCuts??=omotesandoRoadCuts(network.segments);
      for(const triangle of clipPathRibbon(ribbon,roadCuts))quad(buckets.omotesando,...triangle);
    }else if(['way/297888106','way/105449676'].includes(s.id)&&!s.stair){
      // One paving pattern follows the mapped corridor, including its bends.
      // Retain the existing material, full width, grade and mitered corners.
      const bucket=paving(s);
      const va=s.distance/2,vb=(s.distance+len)/2,u=s.width/2;
      quad(buckets[bucket],[...point(s.a,s.ya,-s.width/2),0,va],[...point(s.b,s.yb,-s.width/2),0,vb],[...point(s.b,s.yb,s.width/2),u,vb],[...point(s.a,s.ya,s.width/2),u,va]);
    }else if(s.id==='way/1268326288'&&s.kind==='earth'&&!s.stair){
      // At Kandakara the diagonal spur used to cross the approach stones
      // and float over the bank. The two mapped stone paths own the joins.
      courtCuts??=network.segments.flatMap((q,i)=>q.id==='way/1268326291'||q.id==='way/127324643'?[pathFootprint(network.segments,i)]:[]);
      const fill=corners=>{
        for(const tri of clipPathRibbon(corners,courtCuts))quad(buckets.kandakaraGravel,...tri);
      };
      const left=s.width/2;
      const a=point(s.a,s.ya,-left),b=point(s.b,s.yb,-left);
      const c=point(s.b,s.yb,left),d=point(s.a,s.ya,left);
      const foot=(p,v)=>{
        const [x,,z]=point(p,0,v);
        return [x,trailSoil(x,z)-terrainSkinDepth-.03,z];
      };
      fill([a,b,c,d]);
      fill([foot(s.a,-left-.28),foot(s.b,-left-.28),b,a]);
      fill([d,c,foot(s.b,left+.28),foot(s.a,left+.28)]);
    }else if(mountain){
      const corners=[point(s.a,s.ya,-s.width/2),point(s.b,s.yb,-s.width/2),point(s.b,s.yb,s.width/2),point(s.a,s.ya,s.width/2)];
      if(s.stair)mountainStep(s,corners,len,buckets,quad);
      else{
        const uv=mountainPathUV(s,len);
        quad(buckets.mountainPaving,...corners.map((p,i)=>[...p,...uv[i]]));
      }
    }else quad(buckets[s.stair&&s.kind==='stone'?'edge':paving(s)],point(s.a,s.ya,-s.width/2),point(s.b,s.yb,-s.width/2),point(s.b,s.yb,s.width/2),point(s.a,s.ya,s.width/2));
    if(s.stair&&!mountain){
      const p=s.riserAt==='b'?s.b:s.a,y=s.riserAt==='b'?s.yb:s.ya;
      quad(buckets.edge,point(p,y-s.rise,-s.width/2),point(p,y,-s.width/2),point(p,y,s.width/2),point(p,y-s.rise,s.width/2));
    }
    if(s.kind==='stone'&&!s.flushApron){
      // Open only mapped, connected junction mouths; never infer a junction
      // from a projected crossing or a neighbouring parallel trail.
      const cuts=Math.max(1,Math.ceil(len/(mountain ? .9 : .45)));
      const lip=s.curbLip??.025;
      // Only source-qualified nonstair curb faces enter this optional
      // apron reconciliation. Stair tops/risers and other buckets bypass it.
      const curbQuad=(...corners)=>{
        if(mountain||s.stair||!network.partitionApronEdgesR100){quad(buckets.edge,...corners);return;}
        const vertices=[];quad(vertices,...corners);
        buckets.edge.push(...network.partitionApronEdgesR100(vertices,s));
      };
      const bank=mountain?trailSoil:ground;
      // Allow for the dip at a terrain diagonal between two foot samples.
      const renderedBank=mountain&&!s.squareEnds&&!!network.renderedFloor;
      const depth=renderedBank ? terrainSkinDepth+.26 : .20;
      const foot=p=>[p[0],Math.min(p[1]-.30,bank(p[0],p[2])-depth),p[2]];
      for(const side of [-1,1]){
        if(s.openSouthEdge&&side<0)continue;
        const inner=side*s.width/2,outer=inner+side*mountainKerbWidth;
        const innerA=point(s.a,s.ya,inner),innerB=point(s.b,s.yb,inner),outerA=point(s.a,s.ya,outer),outerB=point(s.b,s.yb,outer);
        for(let part=0;part<cuts;part++){
          yield;
          if(senbon&&fork&&side===-1&&Math.min(fork.distance(s,part/cuts),fork.distance(s,(part+1)/cuts))<fork.end)continue;
          const a=lerp(innerA,innerB,part/cuts);
          const b=lerp(innerA,innerB,(part+1)/cuts);
          const oa=lerp(outerA,outerB,part/cuts);
          const ob=lerp(outerA,outerB,(part+1)/cuts);
          if(s.accessJunction){
            a[1]=network.accessJunctionEdgeHeight(s,a[0],a[2],a[1]);
            b[1]=network.accessJunctionEdgeHeight(s,b[0],b[2],b[1]);
            oa[1]=a[1];ob[1]=b[1];
          }
          const m=lerp(a,b,.5);
          if(network.edgeCovered(m[0],m[2],m[1],s.id))continue;
          // The longer mountain strips must never span a junction mouth when
          // only their centre falls outside the connected branch. Trim the
          // whole strip conservatively if either end meets that branch.
          if((mountain||s.accessJunction)&&[a,b].some(p=>network.edgeCovered(p[0],p[2],p[1],s.id)))continue;
          let cap;
          if(mountain&&s.stair)cap=stairCoping({s,prev:s.startCap?null:prev,next,a,b,oa,ob,side,part,cuts,len,lip},buckets,quad);
          else{
            const top=[up(a,lip),up(b,lip),up(ob,lip),up(oa,lip)];
            cap=[top[3],top[2]];
            if(mountain&&side<0)top.reverse();
            curbQuad(...top);
          }
          if(mountain){
            const ua=(s.distance+len*part/cuts)/1.4,ub=(s.distance+len*(part+1)/cuts)/1.4;
            const wall=[foot(oa),foot(ob),cap[1],cap[0]].map((p,i)=>[...p,i===0||i===3?ua:ub,p[1]/1.4]);
            if(side>0)wall.reverse();
            quad(buckets.mountainRetaining,...wall);detail.retainingFaces++;
          }else curbQuad(foot(oa),foot(ob),up(ob,lip),up(oa,lip));
          // The rendered forest floor already reaches the stone face.
          // A separate gravel ribbon would cut through every change of slope.
          if(!renderedBank&&s.ya>55&&!senbon&&s.id!==myobuWay&&!network.omitEarthShoulder?.(s,side)){
            const spread=.28+.10*Math.sin(s.distance*1.73+side);
            if(mountain){
              const na=lerp(startNormal,endNormal,part/cuts),nb=lerp(startNormal,endNormal,(part+1)/cuts);
              const shoulder=mountainShoulder(oa,ob,na,nb,side,bank,(x,z)=>Boolean(network.sample(x,z)),spread);
              if(shoulder){quad(buckets.earth,...shoulder);detail.groundedShoulders++;}
            }else{
              const ea=[oa[0]+side*startNormal[0]*spread,oa[1]-.12,oa[2]+side*startNormal[1]*spread];
              const eb=[ob[0]+side*endNormal[0]*spread,ob[1]-.12,ob[2]+side*endNormal[1]*spread];
              if(!network.sample(ea[0],ea[2])&&!network.sample(eb[0],eb[2]))quad(buckets.earth,up(oa,-.08),up(ob,-.08),eb,ea);
            }
          }
        }
        if(s.handrail){
          // Average neighbouring tread elevations at each joint so the rail
          // is continuous rather than a row of disconnected horizontal strips.
          const a=point(s.a,(s.ya+(prev?.yb??s.ya))/2+.84,outer);
          const b=point(s.b,(s.yb+(next?.ya??s.yb))/2+.84,outer);
          const tube=(p,q)=>{
            const nx=startNormal[0]*.025,nz=startNormal[1]*.025;
            const ring=v=>[[v[0]-nx,v[1]-.025,v[2]-nz],[v[0]+nx,v[1]-.025,v[2]+nz],[v[0]+nx,v[1]+.025,v[2]+nz],[v[0]-nx,v[1]+.025,v[2]-nz]];
            const r=ring(p),t=ring(q);
            for(let j=0;j<4;j++)quad(buckets.rail,r[j],t[j],t[(j+1)%4],r[(j+1)%4]);
            quad(buckets.rail,...r);quad(buckets.rail,...t);
          };
          tube(a,b);
          for(const t of [0,1]){
            if(t===0&&prev||t===1&&next&&Math.floor(s.distance/1.8)===Math.floor((s.distance+len)/1.8))continue;
            const p=t?b:a;
            // Two perpendicular faces form a visible support from all views.
            const y=(t?s.yb:s.ya)-.05;
            for(const axis of [0,2]){
              const l=[...p],r=[...p];l[axis]-=.035;r[axis]+=.035;
              quad(buckets.rail,[l[0],y,l[2]],[r[0],y,r[2]],r,l);
            }
          }
        }
      }
    }
  }
  yield 'path materials';
  const earth=legacy.materials.gravelMat.clone();earth.color.set('#71644d');
  const kandakaraGravel=legacy.materials.gravelMat.clone();
  kandakaraGravel.color.set('#eedec4');
  // Fine granite without paving joints continuing vertically across risers.
  const stairFace=fineGranite();
  const materials={omotesando:omotesandoPaving(),precinct:legacy.materials.precinctPaving,stone:legacy.materials.flagstoneMat,edge:stairFace,earth,kandakaraGravel,
    senbon:senbonPaving(),senbonGravel:fork&&senbonGravel(),senbonDrain:fork&&senbonDrain(),
    street:new THREE.MeshStandardMaterial({color:0x636862,roughness:1}),
    restricted:new THREE.MeshStandardMaterial({color:0x766e5e,roughness:1}),
    rail:new THREE.MeshStandardMaterial({color:0x5b6667,metalness:.7,roughness:.4}),...mountainPathMaterials(legacy)};
  // Junction curb caps can overlap each other at their common +.025 lip too.
  // Their metric UVs are generated below after this bounded partition.
  yield 'Okusha curb ownership';buckets.edge=partitionOkushaPathTrianglesR95(buckets.edge);
  yield 'Okusha shoulder ownership';buckets.earth=partitionOkushaPathTrianglesR95(buckets.earth);
  const aggregate=partitionOkushaPathTrianglesR95(buckets.senbonGravel,uvBuckets.senbonGravel);
  buckets.senbonGravel=aggregate.vertices;uvBuckets.senbonGravel=aggregate.uv;
  yield 'station street ownership';group.userData.stationStreetTopOwnership=partitionStationStreetTops(buckets,uvBuckets);
  yield 'walking top ownership';group.userData.walkingTopOwnershipR96=partitionWalkingTopsR96(buckets,uvBuckets);
  for(const [key,bucket] of Object.entries(buckets)){
    yield 'path geometry '+key;
    if(key==='mountainPaving'||key==='mountainRiser')continue;
    // Risers use the same tile as treads after the top ownership pass.
    // No colour stream is needed on the much larger citywide curb mesh.
    const sourceKeys=key==='stone'?['stone','mountainPaving']:key==='mountainTread'?['mountainTread','mountainRiser']:[key];
    const vertices=sourceKeys.length===1?bucket:buckets[sourceKeys[0]].concat(buckets[sourceKeys[1]]);
    if(!vertices.length)continue;
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    // Already-mapped ribbons can skip the normal buffer entirely. For
    // curbs and risers without UVs, retain it only through projection.
    if(!deriveNormals||sourceKeys.some(source=>!uvBuckets[source]))geo.computeVertexNormals();
    const uv=[];
    let offset=0;
    for(const source of sourceKeys){
      const end=offset+buckets[source].length;
      if(uvBuckets[source])for(const value of uvBuckets[source])uv.push(value);
      else for(let i=offset;i<end;i+=3){
        if(i%768===0)yield;
        const n=i/3,normal=geo.attributes.normal;
        if(Math.abs(normal.getY(n))>.5)uv.push(vertices[i]/2,vertices[i+2]/2);
        else uv.push((Math.abs(normal.getX(n))>.5?vertices[i+2]:vertices[i])/2,vertices[i+1]/2);
      }
      offset=end;
    }
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const material=materials[key].clone();material.side=THREE.DoubleSide;
    // Derivatives recover the same face normal as the unindexed triangle
    // list. The renderer can share a corner across slopes and hard edges.
    if(deriveNormals){material.flatShading=true;geo.deleteAttribute('normal');}
    if(key==='mountainTread')stainMountainSteps(geo);
    if(key==='street')finishRoadSurface(geo,material,streetFinish);
    if(['street','omotesando','precinct','stone','mountainTread'].includes(key))material.userData.exposedPaving=true;
    if(fork&&(key==='senbon'||key==='senbonGravel')){
      const light=new Float32Array(uv.length);
      for(let i=0;i<uv.length;i+=2)light.set(senbonLightUV(uv[i],uv[i+1],key==='senbonGravel'),i);
      geo.setAttribute('uv1',new THREE.BufferAttribute(light,2));
      material.userData.senbonFloor=key;
    }
    if(key==='senbonGravel'&&myobu){myobu.shade(geo);material.vertexColors=true;}
    const cells=yield* spatialMeshWork(geo,material);if(key==='omotesando'){cells.name='Omotesando central slab ribbon';cells.userData={sourcePath:omotesandoContextSpecR95.path,visualWidth:omotesandoContextSpecR95.centralSlabWidth,publicWidth:omotesandoContextSpecR95.totalMappedWidth};}group.add(cells);geo.dispose();
  }
  group.userData.mountainPaths=detail;
  if(network.accessJunctions)group.userData.accessJunctions=network.accessJunctions;
  telemetry.report('mountainPaths',detail);
  return group;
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
