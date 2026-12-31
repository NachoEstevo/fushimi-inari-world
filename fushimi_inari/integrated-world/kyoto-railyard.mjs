import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {jrPlatforms,highSpeedDeck,wirework} from './kyoto-railyard-platforms.mjs';
import {rearElevation,southArcade} from './kyoto-railyard-edges.mjs';
import {mainLine,railTop,yardFactor} from './kyoto-railyard-survey.mjs';
import {carriage,cycle,trainCentre} from './kyoto-railyard-train.mjs';
export {drawCentralTrack,replacesYardShell} from './kyoto-railyard-survey.mjs';

// Use the individual line and destination labels from the existing
// departures board. The shared texture and material stay untouched.
function label(column,row){
 const [left,,,top]=cityUV.departures;
 const x=left+(50+172*column)/2048,y=top-(13+23*row)/1024;
 return [x,y-19/1024,x+109/2048,y];
}
const prints={...cityUV,kyotoLine:label(0,0),osaka:label(0,1),naraLine:label(1,0),nara:label(1,1)};

function mount(group,material,name,draw){
 const p=railParts(prints);
 draw(p);
 const mesh=p.flush(group,material,'Kyoto · '+name);
 mesh.castShadow=mesh.receiveShadow=false;
 mesh.matrixAutoUpdate=false;
 return mesh;
}

function service(group,material,rail,terrain){
 // The car body is rigid. Derive the centre and angle from the two
 // bogies instead of placing the cars on one long, straight chord.
 const track=mainLine(rail);
 if(!track)return;
 const cars=[];
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(let i=0;i<4;i++){
  cars.push(mount(group,material,'Tōkaidō · '+(i+1),
   p=>carriage(p,0,i===0?-1:i===3?1:0,false,i===1)));
 }
 let clock=16,last,previous;
 function level(x,z){
  const gain=1-yardFactor(x);
  return gain&&terrain?railTop+gain*(heightAt(terrain,x,z)+5.8-30):railTop;
 }
 return (time,active,blocked,reduce)=>{
  if(!active&&previous!==undefined){last=undefined;return;}
  if(reduce||motion?.matches)clock=32;
  else if(!blocked&&last!==undefined)clock=(clock+Math.max(0,Math.min(.2,time-last)))%cycle;
  last=blocked||!active?undefined:time;
  const centre=trainCentre(clock);
  if(centre===previous)return;
  previous=centre;
  for(let i=0;i<cars.length;i++){
   const mesh=cars[i],x=centre+(i-1.5)*20;
   const a=track(x-6.91),b=track(x+6.91);
   const y=level(x-6.91,a),v=level(x+6.91,b);
   mesh.position.set(x,(y+v)*.5,(a+b)*.5);
   mesh.rotation.set(0,Math.atan2(a-b,13.82),Math.atan2(v-y,13.82),'YXZ');
   mesh.updateMatrix();mesh.updateMatrixWorld(true);
  }
 };
}

// Build the public-facing side with the adjacent street. Only the hidden
// rail level needs the extra geometry. Stage its uploads as the visitor
// crosses the concourse, reusing the city atlas in every batch.
export function createRailyard(group,source,paint){
 const rail=source.rail??source,{material}=paint;
 const root=new THREE.Group(),yard=new THREE.Group();
 group.add(root);root.add(yard);
 mount(root,material,'Shinkansen deck',highSpeedDeck);
 let phase=0,move;
 function prepare(){
  if(phase===0)mount(yard,material,'JR island platforms',p=>jrPlatforms(p,rail));
  if(phase===1)mount(yard,material,'JR overhead line',p=>{
   wirework(p,rail,mainLine(rail));
   rearElevation(p);southArcade(p);
  });
  if(phase===2){
   const nara=mount(yard,material,'Nara local',p=>{
    for(let i=0;i<4;i++)carriage(p,(i-1.5)*20,i===0?-1:i===3?1:0,true,i===2);
   });
   nara.position.set(-1228,railTop,-1987.972);
   nara.rotation.y=.0147;nara.updateMatrix();nara.updateMatrixWorld(true);
  }
  if(phase===3)move=service(yard,material,rail,source.terrain);
  phase++;
 }
 return {
  update(camera,time,options={}){
   if(!root.parent)return;
   const {x,y,z}=camera.position;
   root.visible=z> -2094;
   yard.visible=root.visible&&x> -1390&&x< -1230&&z< -1941&&!(z< -2067&&y<35);
   if(yard.visible&&phase<4)prepare();
   move?.(time,yard.visible&&z> -2065&&z< -1963,options.blocked,options.reducedMotion);
  },
  dispose(){
   root.removeFromParent();
   root.traverse(o=>o.geometry?.dispose());
   yard.clear();root.clear();move=null;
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
