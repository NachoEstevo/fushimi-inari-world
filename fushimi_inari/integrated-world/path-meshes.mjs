import {partitionWalkingTopsR96} from './path-top-ownership-r96.mjs';
import {telemetry} from './telemetry.mjs';
import {partitionStationStreetTops} from './station-street-path-ownership.mjs';
import * as THREE from 'three';
import {omotesandoContextSpecR95} from './omotesando-context-r95.mjs';
import {spatialMeshWork} from './spatial-mesh.mjs';
import {pathOffset} from './path-frame.mjs?v=10';
import {fineGranite,senbonPaving} from './surface-materials.mjs';
import {senbonFork,senbonRibbon} from './senbon-fork.mjs';
import {senbonGravel,senbonDrain} from './senbon-aggregate.mjs';
import {omotesandoPaving} from './omotesando-paving.mjs';
import {outsideArrival} from './okusha-arrival.mjs';
import {isMountainPathSegment,mountainShoulder,mountainPathUV,mountainTreadUV} from './mountain-path-layout.mjs';
import {mountainPathMaterials} from './mountain-path-materials.mjs';
import {partitionOkushaPathTrianglesR95} from './okusha-path-junction-r95.mjs';
import {subtractConvex} from './entrance-area-surfaces-layout.mjs';

// Only the Omotesando ribbon yields to its mapped Hommachi road. Preserve
// vertex height and UV interpolation; walking remains owned by the network.
export function clipOmotesandoRoadRibbon(quad,segments){
  return clipOmotesandoRibbon(quad,omotesandoRoadCuts(segments));
}
function omotesandoRoadCuts(segments){
  const roads=segments.filter(s=>s.id==='way/79699850'&&!s.stair);
  return roads.map((s,i)=>{
    const prev=roads[i-1],next=roads[i+1];
    const connected=(other,end,p)=>other&&Math.hypot(other[end][0]-p[0],other[end][2]-p[2])<.001?other:null;
    const na=pathOffset(s.a,s.b,connected(prev,'b',s.a)),nb=pathOffset(s.a,s.b,connected(next,'a',s.b),true);
    const at=(p,n,side)=>[p[0]+n[0]*side*s.width/2,p[2]+n[1]*side*s.width/2];
    return [at(s.a,na,-1),at(s.b,nb,-1),at(s.b,nb,1),at(s.a,na,1)];
  });
}
function clipOmotesandoRibbon(quad,masks){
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

export function buildPathMeshes(network,legacy,ground){
  const work=pathMeshWork(network,legacy,ground);let next=work.next();
  while(!next.done)next=work.next();return next.value;
}
export async function buildPathMeshesAsync(network,legacy,ground,{yieldWork,now=()=>performance.now(),budgetMs=32,onStage=()=>{}}={}){
  if(typeof yieldWork!=='function')throw new TypeError('Path preparation requires yieldWork');
  if(!(budgetMs>0&&budgetMs<=32))throw new RangeError('Path preparation budget must be between 0 and 32 ms');
  const work=pathMeshWork(network,legacy,ground);let start=now(),next=work.next();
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
function* pathMeshWork(network,legacy,sourceGround){
  const ground=recentGround(sourceGround);
  yield 'path ribbons and curbs';
  const group=new THREE.Group(),buckets={stone:[],earth:[],street:[],restricted:[],edge:[],rail:[],senbon:[],senbonGravel:[],senbonDrain:[],precinct:[],omotesando:[],mountainPaving:[],mountainTread:[],mountainRiser:[],mountainRetaining:[]};
  const uvBuckets={stone:[],precinct:[],senbon:[],senbonGravel:[],senbonDrain:[],omotesando:[],mountainPaving:[],mountainTread:[],mountainRetaining:[]};
  const uvByVertices=new Map(Object.entries(uvBuckets).map(([key,uv])=>[buckets[key],uv]));
  const detail={segments:0,treads:0,groundedShoulders:0,retainingFaces:0,scope:'Mountain stone paths east of x=255 m; entrance and Senbon unchanged'};
  let roadCuts=null;
  const quad=(out,...corners)=>{
    const uv=uvByVertices.get(out);
    for(const polygon of outsideArrival(corners))for(let i=1;i<polygon.length-1;i++)for(const p of [polygon[0],polygon[i+1],polygon[i]]){
      out.push(p[0],p[1],p[2]);if(uv)uv.push(p[3]??p[0]/2,p[4]??p[2]/2);
    }
  };
  const fork=senbonFork(network.segments);
  fork?.landing(buckets,quad);
  for(const [index,s] of network.segments.entries()){
    yield;
    if(s.romonPodium)continue;
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz);
    const adjacent=(candidate,end)=>candidate?.id===s.id&&Math.hypot(candidate[end][0]-(end==='b'?s.a:s.b)[0],candidate[end][2]-(end==='b'?s.a:s.b)[2])<.001?candidate:null;
    const startNormal=pathOffset(s.a,s.b,adjacent(network.segments[index-1],'b'));
    const endNormal=pathOffset(s.a,s.b,adjacent(network.segments[index+1],'a'),true);
    const point=(p,y,offset)=>{const n=p===s.a?startNormal:endNormal;return [p[0]+n[0]*offset,y,p[2]+n[1]*offset];};
    const senbon=['way/260121328','way/377968455'].includes(s.id);
    const mountain=isMountainPathSegment(s);
    if(mountain){detail.segments++;if(s.stair)detail.treads++;}
    if(s.accessJunctionTriangles){
      // The two near-precinct junction patches remove overlapping ribbons.
      // Walking reads these same triangles; keep the existing material/cell
      // batches instead of layering a second decal or an extra draw object.
      const bucket=s.kind==='stone'&&s.ya<55&&s.a[0]>-140&&s.a[0]<120&&Math.abs(s.a[2])<85?'precinct':s.kind;
      buckets[bucket].push(...s.accessJunctionTriangles);
      if(uvBuckets[bucket])for(let i=0;i<s.accessJunctionTriangles.length;i+=3)uvBuckets[bucket].push(s.accessJunctionTriangles[i]/2,s.accessJunctionTriangles[i+2]/2);
    }else if(senbon){
      senbonRibbon(s,point,fork,buckets,quad);
    }else if(s.id==='way/105449722'&&!s.stair){
      const visualWidth=Math.min(s.width,omotesandoContextSpecR95.centralSlabWidth),u=visualWidth/1.6,va=s.distance/3.2,vb=(s.distance+len)/3.2;
      // Source width8m describes the public corridor. Only its middle4.8m
      // uses long slabs; the shoulder owner fills2.4..4m with fine cobbles.
      const ribbon=[[...point(s.a,s.ya,-visualWidth/2),0,va],[...point(s.b,s.yb,-visualWidth/2),0,vb],[...point(s.b,s.yb,visualWidth/2),u,vb],[...point(s.a,s.ya,visualWidth/2),u,va]];
      roadCuts??=omotesandoRoadCuts(network.segments);
      for(const triangle of clipOmotesandoRibbon(ribbon,roadCuts))quad(buckets.omotesando,...triangle);
    }else if(['way/297888106','way/105449676'].includes(s.id)&&!s.stair){
      // One paving pattern follows the mapped corridor, including its bends.
      // Retain the existing material, full width, grade and mitered corners.
      const bucket=s.kind==='stone'&&s.ya<55&&s.a[0]>-140&&s.a[0]<120&&Math.abs(s.a[2])<85?'precinct':s.kind;
      const va=s.distance/2,vb=(s.distance+len)/2,u=s.width/2;
      quad(buckets[bucket],[...point(s.a,s.ya,-s.width/2),0,va],[...point(s.b,s.yb,-s.width/2),0,vb],[...point(s.b,s.yb,s.width/2),u,vb],[...point(s.a,s.ya,s.width/2),u,va]);
    }else if(mountain){
      const uv=s.stair?mountainTreadUV(s):mountainPathUV(s,len);
      const corners=[point(s.a,s.ya,-s.width/2),point(s.b,s.yb,-s.width/2),point(s.b,s.yb,s.width/2),point(s.a,s.ya,s.width/2)];
      quad(buckets[s.stair?'mountainTread':'mountainPaving'],...corners.map((p,i)=>[...p,...uv[i]]));
    }else quad(buckets[s.stair&&s.kind==='stone'?'edge':s.kind==='stone'&&s.ya<55&&s.a[0]>-140&&s.a[0]<120&&Math.abs(s.a[2])<85?'precinct':s.kind],point(s.a,s.ya,-s.width/2),point(s.b,s.yb,-s.width/2),point(s.b,s.yb,s.width/2),point(s.a,s.ya,s.width/2));
    if(s.stair){
      const p=s.riserAt==='b'?s.b:s.a,y=s.riserAt==='b'?s.yb:s.ya;
      quad(buckets[mountain?'mountainRiser':'edge'],point(p,y-s.rise,-s.width/2),point(p,y,-s.width/2),point(p,y,s.width/2),point(p,y-s.rise,s.width/2));
    }
    if(s.kind==='stone'){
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
      const foot=p=>[p[0],Math.min(p[1]-.30,ground(p[0],p[2])-.20),p[2]];
      for(const side of [-1,1]){
        const inner=side*s.width/2,outer=inner+side*.13;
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
          const cap=[up(a,lip),up(b,lip),up(ob,lip),up(oa,lip)];
          if(mountain&&side<0)cap.reverse();
          curbQuad(...cap);
          if(mountain){
            const ua=(s.distance+len*part/cuts)/1.4,ub=(s.distance+len*(part+1)/cuts)/1.4;
            const wall=[foot(oa),foot(ob),up(ob,lip),up(oa,lip)].map((p,i)=>[...p,i===0||i===3?ua:ub,p[1]/1.4]);
            if(side>0)wall.reverse();
            quad(buckets.mountainRetaining,...wall);detail.retainingFaces++;
          }else curbQuad(foot(oa),foot(ob),up(ob,lip),up(oa,lip));
          // Narrow, uneven earth shoulder on mountain paths, below the curb.
          if(s.ya>55&&!senbon&&!network.omitEarthShoulder?.(s,side)){
            const spread=.28+.10*Math.sin(s.distance*1.73+side);
            if(mountain){
              const na=lerp(startNormal,endNormal,part/cuts),nb=lerp(startNormal,endNormal,(part+1)/cuts);
              const shoulder=mountainShoulder(oa,ob,na,nb,side,ground,(x,z)=>Boolean(network.sample(x,z)),spread);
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
          const prev=adjacent(network.segments[index-1],'b');
          const next=adjacent(network.segments[index+1],'a');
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
  // Fine granite without paving joints continuing vertically across risers.
  const stairFace=fineGranite();
  const materials={omotesando:omotesandoPaving(),precinct:legacy.materials.precinctPaving,stone:legacy.materials.flagstoneMat,edge:stairFace,earth,
    senbon:senbonPaving(),senbonGravel:fork&&senbonGravel(),senbonDrain:fork&&senbonDrain(),
    street:new THREE.MeshStandardMaterial({color:0x636862,roughness:1}),
    restricted:new THREE.MeshStandardMaterial({color:0x766e5e,roughness:1}),
    rail:new THREE.MeshStandardMaterial({color:0x5b6667,metalness:.7,roughness:.4}),...mountainPathMaterials(legacy)};
  // Junction curb caps can overlap each other at their common +.025 lip too.
  // Their metric UVs/colors are generated below after this bounded partition.
  yield 'Okusha curb ownership';buckets.edge=partitionOkushaPathTrianglesR95(buckets.edge);
  yield 'Okusha shoulder ownership';buckets.earth=partitionOkushaPathTrianglesR95(buckets.earth);
  const aggregate=partitionOkushaPathTrianglesR95(buckets.senbonGravel,uvBuckets.senbonGravel);
  buckets.senbonGravel=aggregate.vertices;uvBuckets.senbonGravel=aggregate.uv;
  yield 'station street ownership';group.userData.stationStreetTopOwnership=partitionStationStreetTops(buckets,uvBuckets);
  yield 'walking top ownership';group.userData.walkingTopOwnershipR96=partitionWalkingTopsR96(buckets,uvBuckets);
  const riserTint=new THREE.Color('#b9b8af').toArray();
  for(const [key,bucket] of Object.entries(buckets)){
    yield 'path geometry '+key;
    if(key==='mountainPaving'||key==='mountainRiser')continue;
    // Share the existing material/cell batches. UVs retain the mountain
    // alignment, and a vertex tint darkens only the new mountain risers.
    // White colors leave all original entrance/precinct granite unchanged.
    const sourceKeys=key==='stone'?['stone','mountainPaving']:key==='edge'?['edge','mountainRiser']:[key];
    const vertices=sourceKeys.length===1?bucket:buckets[sourceKeys[0]].concat(buckets[sourceKeys[1]]);
    if(!vertices.length)continue;
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const uv=[],colors=key==='edge'?[]:null;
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
      if(colors){const tint=source==='mountainRiser'?riserTint:[1,1,1];for(let i=offset;i<end;i+=3){if(i%768===0)yield;colors.push(tint[0],tint[1],tint[2]);}}
      offset=end;
    }
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const material=materials[key].clone();material.side=THREE.DoubleSide;
    if(colors){geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));material.vertexColors=true;}
    const cells=yield* spatialMeshWork(geo,material);if(key==='omotesando'){cells.name='Omotesando central slab ribbon';cells.userData={sourcePath:omotesandoContextSpecR95.path,visualWidth:omotesandoContextSpecR95.centralSlabWidth,publicWidth:omotesandoContextSpecR95.totalMappedWidth};}group.add(cells);geo.dispose();
  }
  group.userData.mountainPaths=detail;
  if(network.accessJunctions)group.userData.accessJunctions=network.accessJunctions;
  telemetry.report('mountainPaths',detail);
  return group;
}
