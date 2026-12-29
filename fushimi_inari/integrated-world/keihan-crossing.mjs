import * as THREE from 'three';
import {keihanTracks} from './keihan-rail-traces.mjs';
import {railMaterial} from './keihan-rail-prints.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {crossingRoad,layCrossing} from './keihan-crossing-deck.mjs';
import {layKeihanRails} from './keihan-running-rails.mjs';
import {porchPaving} from './keihan-porch-paving.mjs';
import {finishEastGate} from './keihan-east-gate.mjs';
import {buildWestGate} from './keihan-west-gate.mjs';
import {crossingFurniture} from './keihan-crossing-fittings.mjs';

const name='Keihan · south crossing and west gate';
export function buildKeihanCrossing(root,spec,features,surfaces,colliders){
 const previous=root.getObjectByName(name);
 if(previous)return previous.userData;
 const ground=surfaces?.terrainHeight;
 if(!spec?.track?.local||!ground||!surfaces.segments)return {built:false};
 const roads=['way/946510942','way/118026958'].map(id=>crossingRoad(surfaces.segments,id));
 if(roads.some(r=>!r))return {built:false};
 const tracks=keihanTracks(spec);
 const group=new THREE.Group();group.name=name;
 const material=railMaterial(),shoulders=railParts(),deck=railParts(),out=railParts();
 for(const road of roads)layCrossing(deck,shoulders,road,tracks,spec.track.gauge);
 layKeihanRails(out,spec,tracks,roads,ground);
 crossingFurniture(out,roads,ground);
 porchPaving(deck,shoulders,roads[0],surfaces);
 const pending=[],surfaceHeight=buildWestGate(out,spec,features,surfaces,pending);
 finishEastGate(out,spec,pending,surfaces);
 out.flush(group,material,'Keihan · tracks and crossings');
 deck.flush(group,material,'Keihan · embedded rails').castShadow=false;
 shoulders.flush(group,material,'Keihan · pedestrian strips',true);
 const triangles=group.children.reduce((n,m)=>n+m.geometry.index.count/3,0);
 group.userData={built:true,triangles,meshes:group.children.length,westGate:!!surfaceHeight,colliders:pending.length};
 // Feed the existing three-light pool. At most three lanterns, station
 // fittings or storefronts can shade the camera at one time.
 const y=spec.platformFloor;
 const emitters=[[-302.61,y+1.83,-152.64],[-303.72,y+1.54,-141.831],[-303.614,y+1.49,-132.9]];
 if(surfaceHeight)emitters.push([-321.1,y+.824,-140.384],[-321.125,y+1.64,-149.872]);
 function setMode(mode){
  if(material.emissiveMap)material.emissiveIntensity=mode==='night'?1.53:mode==='gold'?.88:.24;
 }
 Object.defineProperties(group.userData,{surfaceHeight:{value:surfaceHeight},emitters:{value:emitters},setMode:{value:setMode}});
 colliders.push(...pending);
 root.add(group);return group.userData;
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
