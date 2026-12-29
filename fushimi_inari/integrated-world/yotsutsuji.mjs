import * as THREE from 'three';
import {pathSampler} from './spatial.mjs';
import {toriiMaterials} from './torii-materials.mjs';
import {westBankBuilding} from './yotsutsuji-west-bank.mjs';
import {yotsuForecourt} from './site-grading.mjs';
import {teaHouseGlazing,teaPanelUV} from './tea-house-glazing.mjs';
import {buildOkumuraTei} from './okumura-tei.mjs';
import {yotsutsujiRetainingPlan,buildYotsutsujiRetaining,retainingBuilding,retainingEdgeIndex} from './yotsutsuji-retaining.mjs';
import {buildYotsutsujiSupportsR95} from './yotsutsuji-support-r95.mjs?v=mountain-walk-1';
import {yotsutsujiWestStairCutout,yotsutsujiCourtPieces} from './yotsutsuji-court-clearance.mjs';

// Original and streamed albedos of these painted timbers are RGB. Their opaque
// shadow silhouette is identical to the black sleeves drawn throughout the
// mountain. Keep the original geometry and residency in both camera passes.
export function shareYotsutsujiGateShadows(meshes,sleeve){
  if(!sleeve||sleeve.map||sleeve.alphaMap||sleeve.displacementMap||sleeve.transparent)return 0;
  let casters=0;
  for(const owner of meshes){
    const paint=owner.material;
    if(!paint?.userData?.yotsutsujiGatePaint||!owner.castShadow||paint.transparent||paint.opacity!==1||
      paint.alphaTest||paint.alphaMap||paint.displacementMap||paint.positionNode||paint.maskNode||
      paint.castShadowNode||paint.castShadowPositionNode||paint.side!==sleeve.side||paint.shadowSide!==sleeve.shadowSide)continue;
    const shadow=new THREE.Mesh(owner.geometry,sleeve);
    shadow.name='Yotsutsuji gate silhouette';shadow.userData.shadowOnly=true;
    shadow.castShadow=true;shadow.layers.set(1);shadow.matrixAutoUpdate=false;
    owner.castShadow=false;owner.add(shadow);casters++;
  }
  return casters;
}

// Footprints are OSM; floor datums are tied to mapped approaches. Building
// heights, windows and roofs are reference-informed estimates, not a survey.
export const teaHouses=[
  // 2013 courtyard photograph: two-storey main frontage faces west into
  // the L-shaped court; its north wall follows the uphill branch stair.
  {id:'way/301527779',name:'Nishimura-tei',floor:164.35,height:5.7,front:'west'},
  {id:'way/626313775',name:'Nishimura-tei · annex',floor:163.45,height:5.4,front:'north'},
  {id:'way/626313685',name:'Okumura-tei',floor:171.7,height:3.2,front:'west'}
];
export function buildYotsutsuji(root,legacy,features,ground,colliders,surfaces,{glazing=teaHouseGlazing(),terrainPositions}={}){
  const group=new THREE.Group();group.name='Yotsutsuji mapped tea houses';root.add(group);
  const retainingPlan=yotsutsujiRetainingPlan(features,ground,teaHouses.find(b=>b.id===retainingBuilding).floor);
  let retainingEdge=null;
  const cedar=legacy.materials.architecturalSurfaceLibrary?.getMaps('timber');
  const wood=new THREE.MeshStandardMaterial({color:cedar?0xbda58f:0x59422f,...cedar,bumpScale:.002,roughness:.91});
  const glass=glazing.material;
  const box=(w,h,d,x,y,z,material,yaw=0)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    if(material===wood||material===legacy.materials.stoneMat){
      const {position,normal,uv}=mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const u=Math.abs(normal.getX(i))>.5?position.getZ(i):position.getX(i);
        const v=Math.abs(normal.getY(i))>.5?position.getZ(i):position.getY(i);
        uv.setXY(i,u+x*.29,v+z*.32);
      }
    }
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  };
  for(const spec of teaHouses){
    const footprint=features.buildings.find(b=>b.id===spec.id);
    if(!footprint)throw Error(`Missing tea-house footprint ${spec.id}`);
    const points=footprint.points.slice(0,-1),xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
    const minX=Math.min(...xs),minZ=Math.min(...zs),cx=(Math.min(...xs)+Math.max(...xs))/2;
    const vertices=[],uv=[];
    const tri=(a,b,c)=>{for(const p of [a,b,c]){vertices.push(...p);uv.push(p[0]/2,p[2]/2);}};
    const halfWidth=(Math.max(...xs)-minX)/2,wallTop=spec.floor+spec.height;
    const roofY=x=>wallTop+.18+(halfWidth-Math.abs(x-cx))*.28;
    // Split the footprint at the ridge: triangulating only perimeter vertices
    // had flattened the roof even when its height function described a gable.
    const clip=(polygon,side)=>{
      const out=[];
      polygon.forEach((a,i)=>{
        const b=polygon[(i+1)%polygon.length],ina=(a[0]-cx)*side>=0,inb=(b[0]-cx)*side>=0;
        if(ina)out.push(a);
        if(ina!==inb){const t=(cx-a[0])/(b[0]-a[0]);out.push([cx,0,a[2]+(b[2]-a[2])*t]);}
      });return out;
    };
    for(const face of THREE.ShapeUtils.triangulateShape(points.map(p=>new THREE.Vector2(p[0],p[2])),[])){
      for(const side of [-1,1]){
        const poly=clip(face.map(i=>points[i]),side);
        for(let i=1;i<poly.length-1;i++)tri(...[poly[0],poly[i],poly[i+1]].map(p=>[p[0],roofY(p[0]),p[2]]));
      }
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const roofMat=legacy.materials.roofMat.clone();roofMat.side=THREE.DoubleSide;
    const roof=new THREE.Mesh(geo,roofMat);roof.castShadow=true;roof.receiveShadow=true;group.add(roof);
    const okumura=spec.id==='way/626313685'&&points.length===8&&points[4][0]===minX&&points[5][2]<points[4][2]-5;
    if(okumura)buildOkumuraTei(root,group,points,spec);
    points.forEach((a,i)=>{
      const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
      const yaw=-Math.atan2(dz,dx),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
      const north=spec.front==='north'&&z<minZ+3&&Math.abs(dx)>Math.abs(dz);
      const front=north||(x<minX+1.5&&Math.abs(dz)>Math.abs(dx));
      const retained=spec.id===retainingBuilding&&i===retainingEdgeIndex&&retainingPlan;
      const bottom=retained?retainingPlan.bottom:Math.min(spec.floor-.3,ground(x,z)-.3);
      if(retained)retainingEdge=buildYotsutsujiRetaining(group,retainingPlan,legacy.materials.stoneMat);
      else box(len,spec.floor-bottom,.3,x,(bottom+spec.floor)/2,z,legacy.materials.stoneMat,yaw);
      if(!okumura||i!==4)box(len,spec.height,.22,x,spec.floor+spec.height/2,z,front?wood:legacy.materials.plasterMat,yaw);
      box(len+.25,.22,.5,x,spec.floor+spec.height,z,roofMat,yaw);
      // Close each gable to its actual roof profile.
      const edgePoints=[a,...((a[0]-cx)*(b[0]-cx)<0?[[cx,0,a[2]+dz*(cx-a[0])/dx]]:[]),b];
      const gable=[];
      for(let j=0;j<edgePoints.length-1;j++){
        const p=edgePoints[j],q=edgePoints[j+1];
        gable.push(p[0],wallTop,p[2],q[0],wallTop,q[2],q[0],roofY(q[0]),q[2],
          p[0],wallTop,p[2],q[0],roofY(q[0]),q[2],p[0],roofY(p[0]),p[2]);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gable,3));g.computeVertexNormals();
      const gm=wood.clone();gm.side=THREE.DoubleSide;
      g.setAttribute('uv',new THREE.Float32BufferAttribute(gable.flatMap((v,j)=>j%3===0?[v+gable[j+2],gable[j+1]]:[]),2));
      const infill=new THREE.Mesh(g,gm);infill.castShadow=true;group.add(infill);
      colliders.push({type:'box',args:[x,z,len/2,.18,yaw,bottom,spec.floor+spec.height,'tea_house_wall']});
      if(okumura||!front||len<2)return;
      const sign=north?Math.sign(dx):-Math.sign(dz),normal=[dz/len*sign,-dx/len*sign];
      const bays=Math.max(1,Math.floor(len/1.4));
      for(let j=0;j<=bays;j++){
        const px=a[0]+dx*j/bays+normal[0]*.18,pz=a[2]+dz*j/bays+normal[1]*.18;
        box(.095,spec.height,.095,px,spec.floor+spec.height/2,pz,wood,yaw);
        if(j===bays)continue;
        const wx=a[0]+dx*(j+.5)/bays+normal[0]*.15,wz=a[2]+dz*(j+.5)/bays+normal[1]*.15;
        const levels=spec.height>4?[1.55,4.15]:[1.6];
        for(const level of levels){
          const panel=box(len/bays-.16,1.35,.055,wx,spec.floor+level,wz,glass,yaw);
          teaPanelUV(panel.geometry,level>3?4+(j+i)%3:(j+i)%4);
          for(const offset of [-.68,.68])box(len/bays,.07,.10,wx,spec.floor+level+offset,wz,wood,yaw);
          const u=wx+normal[0]*.038,v=wz+normal[1]*.038;
          box(.042,1.35,.065,u,spec.floor+level,v,wood,yaw);
          box(len/bays-.10,.044,.064,u,spec.floor+level+.36,v,wood,yaw);
          if(level>3){
            // Timber balcony rail and spindles at the lower half of each pane.
            box(len/bays,.065,.06,wx+normal[0]*.16,spec.floor+level-.16,wz+normal[1]*.16,wood,yaw);
            for(let k=0;k<7;k++){
              const t=((k+.5)/7-.5)/bays;
              box(.023,.53,.028,wx+normal[0]*.16+dx*t,spec.floor+level-.43,wz+normal[1]*.16+dz*t,wood,yaw);
            }
          }
        }
        for(let k=0;k<6;k++){
          const t=((k+.5)/6-.5)/bays;
          box(.026,.69,.043,wx+dx*t,spec.floor+.40,wz+dz*t,wood,yaw);
        }
      }
      box(len,.10,1.05,x+normal[0]*.5,spec.floor+2.8,z+normal[1]*.5,roofMat,yaw);
      for(let j=0;j<=bays;j++)box(.055,.12,1.08,a[0]+dx*j/bays+normal[0]*.5,spec.floor+2.77,a[2]+dz*j/bays+normal[1]*.5,wood,yaw);
      box(len,.10,.10,x+normal[0]*.97,spec.floor+2.78,z+normal[1]*.97,roofMat,yaw);
      // Timber fascia, lower sill and rainwater downpipe. Positions/dimensions
      // are inferred fittings on the already mapped shell, not surveyed items.
      box(len,.14,.12,x+normal[0]*.94,spec.floor+2.70,z+normal[1]*.94,wood,yaw);
      // The refrigerator sits against the first-floor wall; the exposed
      // shelf stops either side of it instead of protruding through its case.
      const intervals=spec.id==='way/301527779'&&i===0?[[0,2.51],[3.69,len]]:[[0,len]];
      for(const [a0,b0]of intervals){
        const t=(b0+a0)/(2*len);
        box(b0-a0,.11,.34,a[0]+dx*t+normal[0]*.25,spec.floor+.82,a[2]+dz*t+normal[1]*.25,wood,yaw);
      }
      const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.55,8),roofMat);
      pipe.position.set(a[0]+dx*.035+normal[0]*.35,spec.floor+1.37,a[2]+dz*.035+normal[1]*.35);
      pipe.castShadow=true;group.add(pipe);
    });
  }
  // A bounded, sloped forecourt follows the existing junction instead of
  // the old 22 m square that covered the branches and their stairs.
  const polygon=yotsuForecourt,cutout=yotsutsujiWestStairCutout(surfaces);
  const positions=[],uv=[];
  for(const t of THREE.ShapeUtils.triangulateShape(polygon.map(p=>new THREE.Vector2(...p)),[])){
    const source=t.map(i=>polygon[i]),heights=source.map(([x,z])=>ground(x,z)+.10),[a,b,c]=source,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
    for(const piece of yotsutsujiCourtPieces(source,cutout))for(let j=1;j<piece.length-1;j++)for(const [x,z]of [piece[0],piece[j],piece[j+1]]){
      const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/den,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/den;
      positions.push(x,u*heights[0]+v*heights[1]+(1-u-v)*heights[2],z);uv.push(x/2,z/2);
    }
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mat=legacy.materials.flagstoneMat.clone();mat.side=THREE.DoubleSide;
  const plaza=new THREE.Mesh(geo,mat);plaza.name='Yotsutsuji forecourt outside west stair';plaza.receiveShadow=true;group.add(plaza);
  // Resting places stay inside the existing forecourt, clear of all three
  // stair mouths. Dimensions are inferred from viewpoint/tea-house references.
  for(const x of [797,803]){
    const z=-219.75,y=ground(x,z)+.10;
    box(2.5,.10,.52,x,y+.43,z,wood);
    for(const dx of [-.92,.92])box(.18,.40,.38,x+dx,y+.20,z,legacy.materials.stoneMat);
    colliders.push({type:'box',args:[x,z,1.25,.26,0,y,y+.55,'yotsu_rest_bench']});
  }
  // Additional west-facing rest seat on the planted margin, clear of stairs.
  // This furnishing is interpretive, not a surveyed historical bench.
  {
    const x=794.15,z=-219.85,y=ground(x,z)+.11;
    const turf=new THREE.MeshStandardMaterial({color:0x537d39,roughness:1});
    box(1.45,.045,1.55,x,y-.045,z,turf).userData.publicWalkSupport=true;
    for(const dz of [-.48,-.24,0,.24,.48])box(.55,.075,.20,x,y+.45,z+dz,wood);
    box(.08,.30,1.45,x+.28,y+.77,z,wood);
    for(const dz of [-.52,.52]){
      box(.36,.40,.12,x,y+.20,z+dz,legacy.materials.stoneMat);
      box(.07,.65,.07,x+.28,y+.46,z+dz,wood);
    }
    colliders.push({type:'box',args:[x,z,.32,.74,0,y,y+.95,'city_facing_bench']});
  }
  // Low stone edge frames the outlook; the southern descent remains open.
  const edgeX=792.2,edgeZ=-218.2,edgeY=ground(edgeX,edgeZ);
  const edge=box(.30,.55,3.7,edgeX,edgeY+.275,edgeZ,legacy.materials.entryStoneMat);
  const ep=edge.geometry.attributes.position,en=edge.geometry.attributes.normal,eu=edge.geometry.attributes.uv;
  for(let i=0;i<ep.count;i++)eu.setXY(i,(Math.abs(en.getX(i))>.5?ep.getZ(i):ep.getX(i))/1.5,(Math.abs(en.getY(i))>.5?ep.getZ(i):ep.getY(i))/1.5);
  colliders.push({type:'box',args:[edgeX,edgeZ,.15,1.85,0,edgeY,edgeY+.65,'yotsu_view_edge']});
  // Lateral ten-step approach and north branch are visible in panoramas.
  // Individual gate positions are inferred within these mapped ways.
  const finishes=toriiMaterials(legacy);
  for(const material of [finishes.fresh,finishes.weathered])material.userData.yotsutsujiGatePaint=true;
  let gateCount=0;
  for(const id of ['way/1052553392','way/1052553395']){
    const path=features.paths.find(p=>p.id===id),sampler=pathSampler(path.points);
    for(let d=.9;d<sampler.total-.6;d+=2.2){
      const {point,yaw}=sampler.at(d/sampler.total),[x,,z]=point,y=surfaces.height(x,z)-.025;
      const gate=new THREE.Group();gate.position.set(x,y,z);gate.rotation.y=yaw;
      gate.add(new THREE.Mesh(legacy.torii.geometry,gateCount%3?finishes.weathered:finishes.fresh),new THREE.Mesh(legacy.torii.blackGeometry,legacy.materials.blackNemakiMat));
      gate.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});root.add(gate);
      for(const side of [-1,1])colliders.push({type:'cylinder',args:[x+Math.cos(yaw)*side*1.24,z-Math.sin(yaw)*side*1.24,.144,y,y+3.4,'yotsu_torii']});
      gateCount++;
    }
  }
  const underside=buildYotsutsujiSupportsR95(group,surfaces,ground,legacy.materials.stoneMat);
  const westBuilding=westBankBuilding(group,features,ground,terrainPositions,legacy.materials,wood);
  return {westBuilding,buildings:teaHouses.length,gates:gateCount,footprints:teaHouses.map(s=>s.id),retainingEdge,underside,status:'OSM footprints; reference-informed facades; inferred heights'};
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
