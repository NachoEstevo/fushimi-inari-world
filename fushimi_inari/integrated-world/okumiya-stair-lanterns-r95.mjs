import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {appendOkumiyaFoxCarving} from './okumiya-fox-carving.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

export const okumiyaStairLanternIds=Object.freeze(['way/301527738','way/1051399549','way/1051399548']);
const NAME='Mapped Okumiya stair roofed lanterns R95';
export function buildOkumiyaStairLanternsR95(root,features,network,materials,colliders,options={}){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 if(!options.terrainPositions?.length)return {builtIds:[],reason:'Rendered terrain support required'};
 const stone=materials.entryStoneMat??materials.stoneMat,red=materials.vermilionMat,roofSource=materials.copperRoofMat??materials.roofMat,dark=materials.blackNemakiMat??materials.woodMat;
 if(!stone||!red||!roofSource||!dark)return {builtIds:[],reason:'Existing stone/vermilion/roof/dark materials required'};
 const roof=roofSource.clone();roof.side=THREE.DoubleSide;roof.color.set('#46534a');roof.roughness=.92;
 const nearby=[];for(let i=0;i<options.terrainPositions.length;i+=9){const p=options.terrainPositions;if(Math.max(p[i],p[i+3],p[i+6])<110||Math.min(p[i],p[i+3],p[i+6])>122||Math.max(p[i+2],p[i+5],p[i+8])< -28||Math.min(p[i+2],p[i+5],p[i+8])> 5)continue;for(let j=0;j<9;j++)nearby.push(p[i+j]);}
 const sample=makeShoulderTriangleHeight(nearby),group=new THREE.Group();group.name=NAME;const records=[],builtIds=[],pending=[];
 for(const id of okumiyaStairLanternIds){
  let owner=false;root.traverse(o=>{if(o.userData.sourceFeature===id)owner=true;});if(owner){builtIds.push(id);continue;}
  const f=features.buildings.find(b=>b.id===id);if(!f)continue;const points=f.points.slice(0,-1),x=points.reduce((s,p)=>s+p[0]/points.length,0),z=points.reduce((s,p)=>s+p[2]/points.length,0),yaw=(id==='way/1051399548'?0:-Math.PI/2)+.06;
  const corners=[[-1.03,-1.03],[-1.03,1.03],[1.03,-1.03],[1.03,1.03]].map(([a,b])=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]),support=corners.map(p=>sample(...p));if(support.some(y=>!Number.isFinite(y)))continue;
  const bottom=Math.min(...support)-.08,datum=Math.max(...support),g=new THREE.Group();g.name='Source roofed stair lantern '+id;g.userData.sourceFeature=id;g.position.set(x,datum,z);g.rotation.y=yaw;
  const batches=new Map(),part=(geo,mat)=>{if(geo.index){const old=geo;geo=geo.toNonIndexed();old.dispose();}if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(geo);};
  const box=(w,h,d,x,y,z,mat)=>part(new THREE.BoxGeometry(w,h,d).translate(x,y,z),mat);
  // Large tapered stone base photographed in June 2012. Rings preserve its
  // battered sides rather than replacing the lantern with a solid tall block.
  const rings=[[bottom-datum,2.06],[.12,2.06],[.28,1.80],[1.72,1.30],[1.86,1.48],[2.02,1.48]];
  const vertices=[],stoneUv=[];
  for(let j=1;j<rings.length;j++){
    const [y0,w0]=rings[j-1],[y1,w1]=rings[j];
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+Math.PI/4,b=a+Math.PI/2;
      const corner=(angle,w,y)=>[Math.cos(angle)*w/Math.SQRT2,y,Math.sin(angle)*w/Math.SQRT2];
      const p=corner(a,w0,y0),q=corner(b,w0,y0),r=corner(a,w1,y1),s=corner(b,w1,y1);
      vertices.push(...p,...r,...q,...q,...r,...s);
      // Use distance along each face. Projecting every wall onto local XY
      // collapsed the east and west stone courses to a single texel column.
      const u0=-w0/2,u1=w0/2,v0=-w1/2,v1=w1/2;
      stoneUv.push(u0,y0,v0,y1,u1,y0,u1,y0,v0,y1,v1,y1);
    }
  }
  const base=new THREE.BufferGeometry();
  base.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  base.setAttribute('uv',new THREE.Float32BufferAttribute(stoneUv,2));
  base.computeVertexNormals();part(base,stone);box(1.48,.06,1.48,0,2.05,0,stone);
  // Four open red corner posts, black inner lattice and red lintels/sill.
  for(const px of [-.67,.67])for(const pz of [-.67,.67])box(.13,1.95,.13,px,3.025,pz,red);
  for(const y of [2.13,3.91]){box(1.48,.13,1.48,0,y,0,red);box(1.21,.11,1.21,0,y+(y<3?.08:-.08),0,dark);}
  // Recessed black gauze/lattice panels leave the vermilion structure legible.
  for(const side of [-1,1])for(let j=-5;j<=5;j++){box(.023,1.55,.024,j*.106,3.03,side*.57,dark);box(.024,1.55,.023,side*.57,3.03,j*.106,dark);}
  for(const y of [2.40,2.72,3.04,3.36,3.68])for(const side of [-1,1]){box(1.15,.022,.024,0,y,side*.57,dark);box(.024,.022,1.15,side*.57,y,0,dark);}
  // The third surveyed footprint is the matching cage on the south side of
  // the Kao gate (https://www.nippoh-goshuin.net/wp-content/uploads/2023/07/torii.jpg).
  const turn=id==='way/1051399548'?Math.PI:id==='way/301527738'?Math.PI/2:-Math.PI/2;
  appendOkumiyaFoxCarving(part,materials.architecturalSurfaceLibrary?.get('timber')??materials.woodMat??dark,turn);
  // Gabled hipped-looking swept eaves: front/back gable and continuous roof
  // planes, not a flat slab. Width/depth/rise are photographic estimates.
  const roofY=(x,z)=>4.00+.76*(1-Math.pow(Math.abs(x)/1.26,.70))+.13*Math.pow(Math.abs(x)/1.26,8)+.08*Math.pow(Math.abs(z)/1.10,6),rv=[];
  for(let i=0;i<24;i++)for(let j=0;j<6;j++){const a=-1.26+i*2.52/24,b=-1.26+(i+1)*2.52/24,c=-1.10+j*2.20/6,d=-1.10+(j+1)*2.20/6;for(const [px,pz]of [[a,c],[a,d],[b,c],[b,c],[a,d],[b,d]])rv.push(px,roofY(px,pz),pz);}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(rv.flatMap((v,i)=>i%3===0?[v,rv[i+2]]:[]),2));rg.computeVertexNormals();part(rg,roof);
  // The wide returns are visible from below on the south path. Join the
  // chamber's top plate to both swept eaves and carry the exposed rafter tails.
  box(1.62,.08,2.18,0,4.01,0,red);
  const returns=[],returnUv=[];
  function underside(a,b,c,d){
    for(const q of [a,b,d,b,c,d]){returns.push(...q);returnUv.push(q[0],q[2]);}
  }
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const a=-1.10+j*2.20/6,b=-1.10+(j+1)*2.20/6;
      const hi=roofY(1.26,a),hj=roofY(1.26,b),edge=side*1.26;
      const insideA=[side*.77,4.0,a],insideB=[side*.77,4.0,b];
      const outerA=[edge,hi-.10,a],outerB=[edge,hj-.10,b];
      const lower=[insideA,outerA,outerB,insideB];
      const fascia=[[edge,hi,a],[edge,hj,b],outerB,outerA];
      underside(...(side>0?lower:lower.reverse()));
      underside(...(side>0?fascia:fascia.reverse()));
    }
    for(let j=0;j<9;j++){
      const z=-.98+j*.245,dx=.49,dy=roofY(1.26,z)-.10-4.0;
      const rafter=new THREE.BoxGeometry(Math.hypot(dx,dy),.072,.060);
      part(rafter.rotateZ(side*Math.atan2(dy,dx)).translate(side*1.015,3.978+dy/2,z),red);
    }
  }
  const soffit=new THREE.BufferGeometry();
  soffit.setAttribute('position',new THREE.Float32BufferAttribute(returns,3));
  soffit.setAttribute('uv',new THREE.Float32BufferAttribute(returnUv,2));soffit.computeVertexNormals();
  part(soffit,red);
  // Vermilion bargeboards frame an inset timber pediment under each end.
  for(const side of [-1,1]){
    const gable=new THREE.Shape();
    gable.moveTo(-.97,4.02);gable.lineTo(.97,4.02);
    for(let i=0;i<=16;i++){
      const px=.97-i*1.94/16;
      gable.lineTo(px,roofY(px,side)-.10);
    }
    gable.closePath();
    const face=new THREE.ShapeGeometry(gable);
    if(side<0)face.rotateY(Math.PI);
    part(face.translate(0,0,side),dark);
    box(1.96,.07,.065,0,4.06,side*1.025,red);
    part(new THREE.CylinderGeometry(.086,.086,.026,8).rotateX(Math.PI/2).translate(0,4.36,side*1.025),materials.woodMat??stone);
  }
  for(const side of [-1,1])for(let i=0;i<24;i++){
    const x=-1.26+i*2.52/24,xx=-1.26+(i+1)*2.52/24,z=side*1.1;
    const y=roofY(x,z),yy=roofY(xx,z);
    const fascia=new THREE.BoxGeometry(Math.hypot(xx-x,yy-y)+.003,.12,.10);
    part(fascia.rotateZ(Math.atan2(yy-y,xx-x)).translate((x+xx)/2,(y+yy)/2-.06,z),red);
  }
  box(.13,.12,2.30,0,4.81,0,dark);box(1.60,.10,1.55,0,3.99,0,red);
  let triangles=0;for(const [mat,parts]of batches){const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());geo.computeBoundingSphere();triangles+=geo.attributes.position.count/3;const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);}group.add(g);builtIds.push(id);
  pending.push({type:'box',args:[x,z,1.03,1.03,yaw,bottom,datum+2.10,'okumiya_stair_lantern_'+id]});records.push({id,batches:batches.size,center:[x,datum,z],support,bottom,height:4.87,triangles});
 }
 // The actual refined shrine may be occluded by viewer fallback 301527733.
 // Exclude only with positive evidence that its complete real owner exists.
 let shrineOwner=false;root.traverse(o=>{if(o.isGroup&&o.userData.zone==='okumiya'&&o.userData.okumiyaDetail)shrineOwner=true;});if(shrineOwner)builtIds.push('way/301527733');
 group.userData={builtIds,records,shrineOwner,drawBatches:records.reduce((n,r)=>n+r.batches,0),source:'Root fresh June2012 downhill/side/front StreetView captures R95; mapped stair pair and southern guardian at the Kao gate; Nippoh Goshuin 2023 photographs',limits:'Stone taper/chamber/roof proportions inferred. No lighting, legible inscriptions or exact carving claim. Okumiya orientation retained; fallback exclusion requires actual refined owner.'};
 root.add(group);colliders.push(...pending);return group.userData;
}
