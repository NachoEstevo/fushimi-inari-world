import {releaseGeometry} from './kyoto-site-stages.mjs';
import * as THREE from 'three';
import {avenuePaint} from './kyoto-avenue-prints.mjs';
import {cityPaint,cityUV} from './kyoto-central-prints.mjs';
import {trafficLights} from './kyoto-traffic-lights.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {drawCentralTrack} from './kyoto-railyard-survey.mjs';
import {buildSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createSectorStream,westGrid} from './kyoto-sector-stream.mjs';

export const yieldFrame=()=>new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)));

// A westbound walker sees both districts at once. Retain just one copy of
// the city and storefront sheets during the handoff, including cancellation.
function finishes(owner,assembly){
 if(!owner.paint){
  owner.paint=cityPaint();owner.paint.signals=trafficLights();
  owner.shops=avenuePaint();
  owner.road=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:assembly.streetFinish?.aggregate??null});
  owner.users=0;
 }
 owner.users++;
 return owner;
}

function rails(cell,props,surface,paint){
 if(!cell.tracks.length)return;
 const p=railParts(cityUV),counts={metres:0,tracks:0,piers:0};
 const clear=surface.clearPier??((x,z)=>!surface.contains(x,z));
 for(const {tags,x,z,u,v}of cell.tracks){
  drawCentralTrack(p,{tags,points:[[x,0,z],[u,0,v]]},surface.ground,counts,clear);
 }
 const mesh=p.flush(props,paint.material,'Kyoto · railway viaducts');
 if(mesh)mesh.castShadow=false;
}

const footprint=({p},tags={})=>({tags,points:p.map(([x,z])=>[x,0,z])});

export function streetBlocks(context,surface,grid,{pave,useShell,fitShell,temple,dress,links}){
 const {source,assembly,scene,buildingGroup,pathGroup,wallMaterial,load,report,styles={}}=context;
 const {ground}=surface;
 const {paint,road,shops}=finishes(styles,assembly);
 const map=context.mapKey??(grid===westGrid?'kyotoWestSurvey':'kyotoCentralSurvey'),layers=new Map();
 let live=true;
 function refresh(){
  assembly[map]={...source,links,buildings:Array.from(layers.values()).flat()};
 }
 async function construct(raw,name,k){
  const cell=surface.cells[k],street=pave(k,cell,ground,road,surface.underground);
  // Avoid preparing a dense block and its street mesh in one frame.
  if(street.geometry.index.count>26000||raw.length>225)await yieldFrame();
  if(!live){street.geometry.dispose();return {dispose(){}};}
  const shells=raw.filter(useShell);
  const buildings=buildSectorBuildings(fitShell?shells.map(fitShell):shells,{ground,paths:[...cell.paths],clearancePaths:surface.paths,wallMaterial});
  const {records,stats}=buildings,props=new THREE.Group(),solids=[];
  const blocks=records.map(b=>footprint(b));
  if(temple)for(const b of raw)if(temple(b.x,b.z))blocks.push(footprint(b,{building:'temple'}));
  let plants,clear;
  function dispose(){
   clear?.();
   if(layers.delete(name))refresh();
   buildings.group.removeFromParent();buildings.dispose();
   street.removeFromParent();street.geometry.dispose();plants?.dispose();releaseGeometry(props);
  }
  try{
   rails(cell,props,surface,paint);
   plants=dress(props,k,paint,shops,solids,records);
   clear=surface.addWalls(solids.length?records.concat(solids):records);
   pathGroup.add(street);buildingGroup.add(buildings.group);scene.add(props);
   layers.set(name,blocks);refresh();
   return {records,stats,dispose};
  }catch(error){dispose();throw error;}
 }
 const stream=createSectorStream({grid,load,construct,yieldFrame,report});
 return {
  paint,shops,ready:stream.ready,update:stream.update,height:surface.height,
  supports:(x,z,eye)=>stream.ready(x,z)&&surface.contains(x,z,eye),
  setLight(value){paint.setLight(value);shops.setLight(value);},
  dispose(){
   if(!live)return;
   live=false;stream.dispose();
   if(--styles.users===0){
    shops.dispose();paint.dispose();road.dispose();
    styles.paint=styles.shops=styles.road=null;
   }
  }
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
