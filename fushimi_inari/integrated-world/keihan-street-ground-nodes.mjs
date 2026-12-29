import {apronGrid} from './kyoto-aprons.mjs';
import {roadField} from './street-finish.mjs';
import {Fn,If,texture,vec2,vec3,float,mix,smoothstep,max,dot,floor,materialColor,materialNormal,normalView} from 'three/tsl';
import {makeKeihanStreetGroundMask,finishCrossingShoulders} from './keihan-street-ground.mjs';
import {terrainXZ,groundHash} from './courtyard-ground-nodes.mjs';
export {makeKeihanStreetGroundMask} from './keihan-street-ground.mjs';

// A real shader branch matches the legacy mask's early bounds return. A select
// or a zero multiplier would still evaluate all 43 distances outside the street.
export function keihanStreetWeight(layout,coordinates=terrainXZ){
 return Fn(()=>{
  const weight=float(0).toVar();
  const [xmin,xmax,zmin,zmax]=layout.bounds;
  const inside=coordinates.x.greaterThanEqual(xmin).and(coordinates.x.lessThanEqual(xmax))
   .and(coordinates.y.greaterThanEqual(zmin)).and(coordinates.y.lessThanEqual(zmax));
  If(inside,()=>{
   for(const segment of layout.segments){
    const a=vec2(...segment.a),direction=vec2(segment.b[0]-segment.a[0],segment.b[1]-segment.a[1]);
    const offset=coordinates.sub(a),along=dot(offset,direction).div(dot(direction,direction)).clamp(0,1);
    const distance=offset.sub(direction.mul(along)).length();
    weight.assign(max(weight,float(1).sub(smoothstep(segment.radius-.5,segment.radius+.5,distance))));
   }
  });
  return weight;
 })();
}

// The blue channel holds the same radius/fade union at 25 cm intervals.
// An explicit LOD lets us skip the texture lookup outside the approach on
// both backends without taking derivatives in non-uniform control flow.
export function sampleStreetField(field,coordinates=terrainXZ){
 const {x,z,width,depth}=roadField;
 return Fn(()=>{
  const record=vec3(1,1,0).toVar();
  const pair=coordinates.sub(vec2(x,z)).div(vec2(width,depth)).toVar();
  const inside=pair.x.greaterThan(0).and(pair.x.lessThan(1))
   .and(pair.y.greaterThan(0)).and(pair.y.lessThan(1));
  If(inside,()=>{record.assign(texture(field,pair).level(0).rgb);});
  return record;
 })();
}

export function sampleKyotoApron(map,coordinates=terrainXZ){
 const {x,z,width,depth}=apronGrid;
 return Fn(()=>{
  const value=float(0).toVar();
  const p=coordinates.sub(vec2(x,z)).div(vec2(width,depth)).toVar();
  If(p.x.greaterThan(0).and(p.x.lessThan(1)).and(p.y.greaterThan(0)).and(p.y.lessThan(1)),()=>{
   value.assign(texture(map,p).level(0).r);
  });
  return value;
 })();
}

export function blendKeihanStreetGround(geometry,material,features,maps,aprons=null){
 const layout=makeKeihanStreetGroundMask(features);
 if(!layout||!geometry.attributes?.position)return {built:false,reason:'Keihan street trace unavailable or changed'};
 finishCrossingShoulders(geometry,features);
 const sample=maps?.field?sampleStreetField(maps.field):null;
 const weight=sample?sample.b:keihanStreetWeight(layout);
 const base=(material.colorNode??materialColor).rgb;
 const grain=groundHash(floor(terrainXZ.mul(30)));
 const luma=dot(base,vec3(.299,.587,.114));
 const mineral=vec3(.26,.275,.26).add(vec3(grain.sub(.5).mul(.026).add(luma.sub(.5).mul(.015))));
 const paving=sample?mineral.mul(sample.r.mul(.73).add(.27)):mineral;
 let soil=base,flat=weight;
 if(aprons){
  const contact=sampleKyotoApron(aprons);
  const strength=smoothstep(0,.49,contact);
  const wallShade=smoothstep(.502,.933,contact);
  const apron=mineral.mul(vec3(.824,.743,.685)).mul(wallShade.mul(-.73).add(1));
  soil=mix(base,apron,strength);flat=max(weight,strength);
 }
 material.colorNode=mix(soil,paving,weight);
 material.normalNode=mix(material.normalNode??materialNormal,normalView,flat).normalize();
 material.needsUpdate=true;
 return {built:true,segments:layout.segments.length,bounds:layout.bounds,sourceIds:layout.sourceIds,inferredShoulder:layout.shoulder,fade:layout.fade,geometryUnchanged:true};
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
