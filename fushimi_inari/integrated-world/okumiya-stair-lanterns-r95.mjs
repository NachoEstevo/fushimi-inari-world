import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {appendOkumiyaFoxCarving,carvedWoodMaterial} from './okumiya-fox-carving.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

export const okumiyaStairLanternIds=Object.freeze(['way/301527738','way/1051399549','way/1051399548']);
const NAME='Mapped Okumiya stair roofed lanterns R95';
// One repeating sheet per aperture, with eight hexagonal cells between the
// stiffening wires. Fade the sub-pixel pattern out in the last mip levels.
// Front faces suffice from outside, avoiding a second overlaid screen.
function wireMaterial(){
  const size=128,alpha=new Uint8Array(size*size*4).fill(255);
  const hex=(x,y)=>Math.max(x,.5*x+.866025*y);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=(i+.5)/size,v=(j+.5)/size;
    const a=Math.abs(u*8%1-.5),b=Math.abs(v*5%1-.5)*Math.sqrt(3);
    const dist=.5-Math.min(hex(a,b),hex(.5-a,.866025-b));
    const cell=THREE.MathUtils.clamp(.91-dist*16,0,.82);
    const support=THREE.MathUtils.clamp(1.5-size*Math.min(u,v,1-u,1-v),0,1);
    alpha[(j*size+i)*4+3]=Math.round(255*Math.max(cell,support));
  }
  const map=new THREE.DataTexture(alpha,size,size);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.mipmaps=[map.image];
  for(let n=size/2;n>=1;n/=2){
    const prev=map.mipmaps.at(-1).data,data=new Uint8Array(n*n*4).fill(255);
    const gain=n>=64?1:n===32 ? .76 : n===16 ? .37 : 0;
    for(let i=0;i<n*n;i++){
      const offset=8*(i+Math.floor(i/n)*n)+3,row=n*8;
      data[4*i+3]=Math.round(gain*(prev[offset]+prev[offset+4]+prev[offset+row]+prev[offset+row+4])/4);
    }
    map.mipmaps.push({data,width:n,height:n});
  }
  map.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,
    color:'#526662',roughness:.72,metalness:.15,opacity:.84});
  mat.name='Okumiya · fine hexagonal wire';
  return mat;
}

const ink='#262125',copper='#416360',gilt='#efbb64',lacquer='#ce4324';
function eaves(quad,p){
  const sweep=t=>.146*t**6;
  for(let j=-5;j<5;j++){
    const a=j/5,b=(j+1)/5;
    const e=(u,r,y,h=1)=>p(u*r,y+sweep(u)*h,r);
    const band=(r,y,l,z,color,h=1,k=1,rect)=>quad(e(a,r,y,h),e(b,r,y,h),e(b,l,z,k),e(a,l,z,k),color,rect);
    band(.73,3.963,1.22,3.951,'#fff4dc',0,1);
    band(1.22,3.951,1.227,3.975,ink);
    band(1.227,3.975,1.227,4.051,copper,1,1,[6+(j+5)*50,455,50,23]);
    band(1.227,4.051,1.236,4.066,'#1e3436');
    band(1.236,4.066,.725,4.191,'#54716b',1,0,[6+(j+5)*50,455,50,48]);
  }
  for(let j=-6;j<=6;j++){
    const x=j*.18,y=3.974+sweep(x/1.22),a=x-.029,b=x+.029,r=1.215;
    const base=t=>p(.60*t,3.894,.73);
    quad(base(a),base(b),p(b,y-.088,r),p(a,y-.088,r),lacquer);
    for(const t of [a,b]){
      quad(base(t),p(t,y-.088,r),p(t,y,r),p(.60*t,3.971,.73),'#a6361e');
    }
    quad(p(a,y-.088,r),p(b,y-.088,r),p(b,y,r),p(a,y,r),gilt);
  }
  quad(p(.625,3.846,.714),p(.714,3.846,.625),p(1.218,4.004,1.125),p(1.125,4.004,1.218),lacquer);
  quad(p(1.125,4.004,1.218),p(1.218,4.004,1.125),p(1.218,4.098,1.125),p(1.125,4.098,1.218),gilt);
  for(const [u,v,x,z] of [[.714,.625,1.218,1.125],[.625,.714,1.125,1.218]]){
    quad(p(u,3.846,v),p(u,3.965,v),p(x,4.098,z),p(x,4.004,z),'#a7371c');
  }
}

function gable(quad,p,strip){
  // The ridge bridges two recessed dark gables. Follow the roof slope
  // with the nested black and red bargeboards instead of separate blocks.
  const h=x=>4.7-.509*Math.abs(x/.725)**.74;
  for(let j=-6;j<6;j++){
    const a=j*.725/6,b=(j+1)*.725/6,ya=h(a),yb=h(b);
    quad(p(a,4.157,.664),p(b,4.157,.664),p(b,yb,.664),p(a,ya,.664),ink);
    quad(p(a,ya-.109,.718),p(b,yb-.109,.718),p(b,yb-.037,.718),p(a,ya-.037,.718),lacquer);
    quad(p(a,ya-.042,.769),p(b,yb-.042,.769),p(b,yb,.769),p(a,ya,.769),'#263536');
    quad(p(a,ya,0),p(a,ya,.769),p(b,yb,.769),p(b,yb,0),'#4c6864',[5,455+Math.abs(j+.5)*7,501,7]);
  }
  for(let j=-6;j<=6;j++){
    const x=j*.047;
    strip(x-.007,4.179,.014,h(x)-4.24,.674,'#544844');
  }
  // Projecting red hanging ornament, with a chased gold edge and boss.
  const edge=[[0,4.61],[.124,4.486],[.075,4.441],[.094,4.373],[.077,4.332],[.033,4.303],[0,4.299]];
  for(const s of [-1,1]){
    for(const [d,k,paint] of [[.73,1,gilt],[.736,.87,lacquer]]){
      const center=p(0,4.405,d);
      const at=([x,y])=>p(s*x*k,4.405+(y-4.405)*k,d);
      for(let n=0;n<6;n+=2)quad(center,at(edge[n]),at(edge[n+1]),at(edge[n+2]),paint);
    }
    const scroll=[[0,4.35],[.018,4.371],[.052,4.36],[.04,4.335],[.025,4.342]];
    for(let j=1;j<scroll.length;j++){
      const at=(i,k)=>p(scroll[i][0]*s,scroll[i][1]+k,.741);
      quad(at(j-1,0),at(j,0),at(j,.008),at(j-1,.008),gilt);
    }
  }
  for(const [r,d,color] of [[.06,.75,gilt],[.039,.761,'#b97621']]){
    const point=t=>p(r*Math.sin(t),4.434+r*Math.cos(t),d);
    for(let n=0;n<8;n+=2)quad(p(0,4.434,d+.016),point(n*Math.PI/4),point((n+1)*Math.PI/4),point((n+2)*Math.PI/4),color);
  }
}

function chamber(part,red,wood,wire,turn){
  const add=(geo,mat)=>part(geo.rotateY(turn),mat);
  const beam=(w,h,d,x,y,z)=>add(new THREE.BoxGeometry(w,h,d).translate(x,y,z),red);
  for(const x of [-.67,.67])for(const z of [-.67,.67])beam(.134,1.891,.134,x,3.016,z);
  beam(1.49,.092,1.49,0,2.123,0);
  for(const side of [-1,1]){
    beam(1.52,.077,.155,0,3.705,side*.68);
    beam(.155,.077,1.21,side*.68,3.705,0);
  }
  beam(1.54,.077,1.54,0,3.944,0);
  // Solid vermilion backboard behind the tail.
  beam(1.216,1.538,.07,0,2.923,-.68);

  const positions=[],colors=[],uv=[],indices=[],tone=new THREE.Color();
  function quad(a,b,c,d,paint,rect){
    const [u,v,w,h]=rect??[142,354,0,0];
    const left=u/512,right=(u+w)/512,top=1-v/512,bottom=1-(v+h)/512;
    const n=positions.length/3;
    positions.push(...a,...b,...c,...d);
    indices.push(n,n+1,n+2,n,n+2,n+3);
    uv.push(left,bottom,right,bottom,right,top,left,top);
    tone.set(paint);
    for(let k=0;k<4;k++)colors.push(tone.r,tone.g,tone.b);
  }
  // Irimoya over a four-sided sweep. Each face uses outward-positive depth.
  // iqK2tg-TxbY, 6:09 and 6:17 show the return eaves and gilded rafter ends.
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
    const p=(x,y,z)=>[x*c+z*s,y,z*c-x*s];
    const strip=(x,y,w,h,d,color,rect)=>quad(p(x,y,d),p(x+w,y,d),p(x+w,y+h,d),p(x,y+h,d),color,rect);
    if(i===2){
      for(const x of [-.204,.201]){
        strip(x,2.16,.003,1.505,.644,'#782614');
        strip(x,2.16,.003,1.505,.716,'#782614');
      }
    }else{
      for(const x of [-.606,.559])strip(x,2.155,.047,1.52,.68,ink);
      for(const y of [2.166,3.615])strip(-.56,y,1.12,.053,.68,ink);
      const screen=new THREE.PlaneGeometry(1.144,1.43),coords=screen.attributes.uv;
      for(let j=0;j<coords.count;j++)coords.setXY(j,coords.getX(j)*4+.5,coords.getY(j)*4.5+.25);
      add(screen.translate(0,2.917,.666).rotateY(angle),wire);
    }
    strip(-.611,3.74,1.222,.17,.715,'white',[4,385,504,62]);
    strip(-.61,2.18,1.22,.007,.582,'#613c23');
    eaves(quad,p);
    if(i%2===0)gable(quad,p,strip);
  }
  quad([-.641,3.891,.641],[.641,3.891,.641],[.641,3.891,-.641],[-.641,3.891,-.641],'white',[2,2,316,316]);
  quad([-.624,2.187,.624],[.624,2.187,.624],[.624,2.187,-.624],[-.624,2.187,-.624],'#503022',[324,4,181,369]);
  for(const [w,h,d,y,color] of [[.725,.049,1.094,2.2055,'#856039'],[.135,.157,1.64,4.72,'#344542'],[.153,.036,1.688,4.809,'#213739']]){
    const box=new THREE.BoxGeometry(w,h,d).translate(0,y,0);
    const rgb=[],coords=box.attributes.uv;tone.set(color);
    for(let n=0;n<coords.count;n++){rgb.push(tone.r,tone.g,tone.b);coords.setXY(n,142/512,1-354/512);}
    box.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));add(box,wood);
  }
  const trim=new THREE.BufferGeometry();
  trim.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  trim.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  trim.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  trim.setIndex(indices);trim.computeVertexNormals();add(trim,wood);
  appendOkumiyaFoxCarving(part,wood,turn);
}

export function buildOkumiyaStairLanternsR95(root,features,network,materials,colliders,options={}){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 if(!options.terrainPositions?.length)return {builtIds:[],reason:'Rendered terrain support required'};
 const stone=materials.entryStoneMat??materials.stoneMat,red=materials.vermilionMat,roofSource=materials.copperRoofMat??materials.roofMat,dark=materials.blackNemakiMat??materials.woodMat;
 if(!stone||!red||!roofSource||!dark)return {builtIds:[],reason:'Existing stone/vermilion/roof/dark materials required'};
 let wood,wire;
 const nearby=[];for(let i=0;i<options.terrainPositions.length;i+=9){const p=options.terrainPositions;if(Math.max(p[i],p[i+3],p[i+6])<110||Math.min(p[i],p[i+3],p[i+6])>122||Math.max(p[i+2],p[i+5],p[i+8])< -28||Math.min(p[i+2],p[i+5],p[i+8])> 5)continue;for(let j=0;j<9;j++)nearby.push(p[i+j]);}
 const sample=makeShoulderTriangleHeight(nearby),group=new THREE.Group();group.name=NAME;const records=[],builtIds=[],pending=[];
 for(const id of okumiyaStairLanternIds){
  let owner=false;root.traverse(o=>{if(o.userData.sourceFeature===id)owner=true;});if(owner){builtIds.push(id);continue;}
  const f=features.buildings.find(b=>b.id===id);if(!f)continue;const points=f.points.slice(0,-1),x=points.reduce((s,p)=>s+p[0]/points.length,0),z=points.reduce((s,p)=>s+p[2]/points.length,0),yaw=(id==='way/1051399548'?0:-Math.PI/2)+.06;
  const corners=[[-1.03,-1.03],[-1.03,1.03],[1.03,-1.03],[1.03,1.03]].map(([a,b])=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]),support=corners.map(p=>sample(...p));if(support.some(y=>!Number.isFinite(y)))continue;
  const bottom=Math.min(...support)-.08,datum=Math.max(...support),g=new THREE.Group();g.name='Source roofed stair lantern '+id;g.userData.sourceFeature=id;g.position.set(x,datum,z);g.rotation.y=yaw;
  wood??=carvedWoodMaterial();wire??=wireMaterial();
  const batches=new Map();
  const part=(geo,mat)=>{
    // Keep the large new carvings indexed. Existing sector batches for the
    // stone and vermilion structure use triangle lists.
    if(geo.index&&mat!==wood){const old=geo;geo=geo.toNonIndexed();old.dispose();}
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo);
  };
  const box=(w,h,d,x,y,z,mat)=>part(new THREE.BoxGeometry(w,h,d).translate(x,y,z),mat);
  // Large tapered stone base photographed in June 2012. Rings preserve its
  // battered sides rather than replacing the lantern with a solid tall block.
  const rings=[[bottom-datum,2.06],[.105,2.06],[.145,2.012],[1.513,1.452],[1.537,1.66],[1.792,1.66],[1.826,1.48],[2.02,1.48]];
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
  // Both stair guardians face inwards across the ascent. The third stands
  // to the south of the Kao gate and looks back towards the path.
  const turn=id==='way/1051399548'?Math.PI:id==='way/301527738'?-Math.PI/2:Math.PI/2;
  chamber(part,red,wood,wire,turn);
  let triangles=0;
  for(const [mat,parts]of batches){
    const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());geo.computeBoundingSphere();
    triangles+=(geo.index?.count??geo.attributes.position.count)/3;
    const mesh=new THREE.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=mat!==wire;
    g.add(mesh);
  }
  group.add(g);builtIds.push(id);
  pending.push({type:'box',args:[x,z,1.03,1.03,yaw,bottom,datum+2.10,'okumiya_stair_lantern_'+id]});records.push({id,batches:batches.size,center:[x,datum,z],support,bottom,height:4.827,triangles});
 }
 // The actual refined shrine may be occluded by viewer fallback 301527733.
 // Exclude only with positive evidence that its complete real owner exists.
 let shrineOwner=false;root.traverse(o=>{if(o.isGroup&&o.userData.zone==='okumiya'&&o.userData.okumiyaDetail)shrineOwner=true;});if(shrineOwner)builtIds.push('way/301527733');
 group.userData={builtIds,records,shrineOwner,drawBatches:records.reduce((n,r)=>n+r.batches,0),source:'Root fresh June2012 downhill/side/front StreetView captures R95; mapped stair pair and southern guardian at the Kao gate; Nippoh Goshuin 2023 photographs, JinjaFan 2601658_182 and iqK2tg-TxbY 6:09',limits:'Dimensions, relief, cloth and paint inferred from photographs. No lighting, legible inscriptions or exact carving claim. Okumiya orientation retained; fallback exclusion requires actual refined owner.'};
 root.add(group);colliders.push(...pending);return group.userData;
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
