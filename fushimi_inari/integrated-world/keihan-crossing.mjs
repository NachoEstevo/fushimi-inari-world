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
