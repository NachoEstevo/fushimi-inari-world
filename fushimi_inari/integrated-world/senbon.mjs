import {buildToriiInscriptions,initialToriiInscriptionProfile} from './torii-inscriptions.mjs?v=mountain-walk-3';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {routeSpec} from './route-spec.mjs';
import {toriiVariation} from './torii-variation.mjs';
import {headerTrim} from './senbon-join.mjs';
import {senbonScree} from './senbon-scree.mjs';
import {senbonLanterns} from './senbon-lanterns.mjs';
import {senbonLayout} from './senbon-layout.mjs';
import {toriiMaterials} from './torii-materials.mjs?v=29';
import {toriiCrossbeamGeometry,toriiNukiWedges,sleevedToriiPost} from './torii-crossbeam-geometry.mjs';

// Each gate shares one 32 × 28 texel tile. Two wrapped 16 × 24 strips for
// the posts, then four 32-texel profiles for the nuki. Pixel-space origins
// follow the gate through the fresh and weathered instance cohorts.
export const TIMBER_ATLAS=Object.freeze({width:1024,height:448,tileWidth:32,tileHeight:28});
export function timberOrigin(gate,side=0){
  const {width,tileWidth,tileHeight}=TIMBER_ATLAS,cols=width/tileWidth;
  return [(gate%cols)*tileWidth+(side>0?16:0),Math.floor(gate/cols)*tileHeight];
}

// Refines the original Inari-torii construction at its actual small-gate scale.
// Materials are inherited; architecture elsewhere is left intact.
export function buildSenbon(root,legacy,spatial,surfaceHeight,colliders,emitters=[],light=null){
  const s=routeSpec.senbon,black=[],beams=[],finishes=toriiMaterials(legacy,{separateInk:true,smallGate:true,light});
  const hangLamp=senbonLanterns(root,legacy,emitters,light?.washi);
  function box(w,h,d,x,y,z,collection){
    const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);collection.push(g);
  }
  // One post per instance lets the entrance be heavier without stretching the
  // opening or upper beams. Both cohorts still share their original materials.
  const redGeo=sleevedToriiPost(s.pillarDiameter*.48,s.pillarDiameter*.5,s.height-.16,12);
  redGeo.translate(0,(s.height-.16)/2,0);
  const baseGeo=sleevedToriiPost(.079,.083,s.blackBaseHeight,12);
  baseGeo.translate(0,s.blackBaseHeight/2,0);
  box(2.55,.14,.13,0,s.crossbarUnderside+.07,0,beams);
  beams.push(toriiNukiWedges({halfSpan:s.pillarCenters/2,reach:.195,height:.065,depth:.098,seatY:s.crossbarUnderside+.137}));
  beams.push(toriiCrossbeamGeometry({width:2.78,height:.13,depth:.18,centerY:s.height-.161,segments:4,endRise:.075,curveWidth:s.beamWidth}));
  box(.14,.25,.12,0,s.height-.34,0,beams);
  black.push(toriiCrossbeamGeometry({width:s.beamWidth,height:.10,depth:.22,centerY:s.height-.05,segments:4,endRise:.075}));
  const blackGeo=mergeGeometries(black),beamGeo=mergeGeometries(beams);
  // Metric coordinates keep the same surface grain on the short ends,
  // broad face and underside. Run the grain along the lintel on every face.
  const beamUV=beamGeo.attributes.uv;
  const {position,normal}=beamGeo.attributes;
  for(let i=0;i<beamUV.count;i++){
    const a=Math.abs(normal.getY(i))>.5?position.getZ(i):position.getY(i);
    const b=Math.abs(normal.getX(i))>.5?position.getZ(i):position.getX(i);
    beamUV.setXY(i,a/.52,b/1.21);
  }
  beams.forEach(g=>g.dispose());
  black.forEach(g=>g.dispose());
  // Original column maps stay on columns; beam UVs use a separate wood finish.
  const mats=[],fresh=[],weathered=[],ink=[];
  let minimumClearWidth=Infinity;
  const layouts=senbonLayout(spatial.twins,s.spacing),verges=[[],[]];
  spatial.twins.forEach((path,index)=>{
    const source=s.paths[index];
    const {stations,poses,exitYaw}=layouts[index];
    stations.forEach((distance,i)=>{
      const {point}=poses[i],[x,,z]=point;
      const variation=toriiVariation(133742+index*509,i,index===0?.34:.46);
      const yaw=i===stations.length-1?exitYaw:poses[i].yaw+variation.yaw;
      const large=index===1&&i<source.largeCount;
      const scale=large?1.12:1;
      const sx=scale*variation.width;
      // Seat both posts into sloping ground. Sampling only the path centre can
      // leave the uphill post visibly floating above the edge of the paving.
      const halfSpan=s.pillarCenters*.5*sx,cos=Math.cos(yaw),sin=Math.sin(yaw);
      const groundCenter=surfaceHeight(x,z),groundLeft=surfaceHeight(x-halfSpan*cos,z+halfSpan*sin),groundRight=surfaceHeight(x+halfSpan*cos,z-halfSpan*sin);
      const y=Math.min(groundCenter,groundLeft,groundRight)-.015;
      // On cross-slopes, preserve clearance over the higher edge of the path
      // while keeping the low post seated. Most gates retain their catalog scale.
      const sy=Math.max(scale*(1+(variation.height-1)*.62),(Math.max(groundCenter,groundLeft,groundRight)-y+1.9)/s.crossbarUnderside);
      const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(sx,sy,variation.depth));
      const trim=headerTrim(poses[i],yaw,sx,s.beamWidth/2);
      const gate=mats.length;
      mats.push({m,trim});
      const thickness=(s.entrancePillarDiameters[i]??s.pillarDiameter)/s.pillarDiameter;
      verges[index].push({m,thickness,groundLeft,groundRight,distance,shift:poses[i].shift});
      // The fork photo shows 奉 and 納 on the three heavier entrance
      // pairs. Keep the tall inscriptions on their backs and in the tunnel.
      ink.push({m,thickness,...initialToriiInscriptionProfile(mats.length-1),portal:i<s.entrancePillarDiameters.length});
      const footRadius=.083*thickness*Math.max(sx,variation.depth);
      minimumClearWidth=Math.min(minimumClearWidth,s.pillarCenters*sx-2*footRadius);
      if([.115,.35,.59,.84].some(t=>i===Math.round((stations.length-1)*t))){
        hangLamp(m,index,s.pillarCenters/2,s.crossbarUnderside);
      }
      (variation.weathered?weathered:fresh).push({m,variation,thickness,trim,gate});
      for(const side of [-1,1]){
        const offset=side*s.pillarCenters*.5*sx;
        colliders.push({type:'cylinder',args:[x+Math.cos(yaw)*offset,z-Math.sin(yaw)*offset,footRadius,y,y+s.height*sy,'senbon_torii']});
      }
    });
  });
  const posts=list=>list.flatMap(({m,variation,thickness,gate})=>[-1,1].map(side=>({
    m:m.clone().multiply(new THREE.Matrix4().makeTranslation(side*s.pillarCenters/2,0,0)).scale(new THREE.Vector3(thickness,1,thickness)),variation,gate,side
  })));
  const freshPosts=posts(fresh),weatheredPosts=posts(weathered);
  const lacquer=legacy.materials.blackNemakiMat;
  const batches=[
    [redGeo,finishes.fresh,freshPosts],[redGeo.clone(),finishes.weathered,weatheredPosts],
    [beamGeo,finishes.beam,[...fresh,...weathered]],[blackGeo,finishes.cap??lacquer,mats],
    [baseGeo,finishes.sleeve??lacquer,[...freshPosts,...weatheredPosts].map(({m,gate,side})=>({m,gate,side}))]
  ];
  for(const [geometry,material,list] of batches){
    if(geometry===beamGeo||geometry===blackGeo){
      const trims=new Float32Array(list.flatMap(({trim})=>trim));
      geometry.setAttribute('headerTrim',new THREE.InstancedBufferAttribute(trims,3));
    }
    if(geometry!==blackGeo){
      const origins=list.flatMap(({gate,side})=>timberOrigin(gate,side));
      geometry.setAttribute('timberOrigin',new THREE.InstancedBufferAttribute(new Float32Array(origins),2));
    }
    const mesh=new THREE.InstancedMesh(geometry,material,list.length);
    list.forEach(({m,variation},i)=>{
      mesh.setMatrixAt(i,m);
      if(!variation)return;
      // Replacements vary from cinnabar red to a sun-faded persimmon. The
      // matching pillars and upper joinery keep the same paint mixture.
      const {tint,pigment}=variation,value=1+(tint-.932)*2.15;
      mesh.setColorAt(i,new THREE.Color().setRGB(value,value*(.76+.59*pigment),value*(.76+.42*pigment)));
    });
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
  const scree=senbonScree(verges,s.pillarCenters/2);
  if(scree)root.add(scree);
  buildToriiInscriptions(root,ink,{halfSpan:s.pillarCenters/2,bottomRadius:s.pillarDiameter*.5,topRadius:s.pillarDiameter*.48,bottomY:0,topY:s.height-.16,small:true});
  return {lanterns:emitters.length,entrancePillarDiameters:s.entrancePillarDiameters,entranceSource:s.entranceSource,minimumClearWidth,gates:mats.length,fresh:fresh.length,weathered:weathered.length,spacing:s.spacing,pillarDiameter:s.pillarDiameter,clearWidth:s.pillarCenters-s.pillarDiameter,height:s.height,countSource:s.countSource,dimensionsStatus:s.otherDimensions};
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
