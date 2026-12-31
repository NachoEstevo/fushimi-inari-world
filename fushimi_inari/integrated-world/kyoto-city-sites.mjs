import * as THREE from 'three';
import {releaseGeometry} from './kyoto-site-stages.mjs';
import {yieldFrame} from './kyoto-street-blocks.mjs';
import {installCityVisitors} from './kyoto-central-visitors.mjs';

// A traveler can stand on the seam of two districts or cancel a trip
// between them. Keep both lists until their own roofs have unloaded.
// A new reference tells the weather system to rebuild its spatial index.
const districts=new WeakMap();
function publishRoofs(assembly,active){
 let roofs=districts.get(assembly);
 if(!roofs)districts.set(assembly,roofs=new Map());
 const list=Object.values(active).flatMap(site=>site?.cover??[]);
 if(list.length)roofs.set(active,list);else roofs.delete(active);
 assembly.streamedShelters=roofs.size?Array.from(roofs.values()).flat():undefined;
}

export function citySites({sites,assembly,scene,surface,build}){
 const active={},crowds=new Set(),activities=new Set();
 let destination,lamps=0,rain=0;
 function attach(id){
  const group=new THREE.Group(),walls=[],cover=[];
  function block(x,z,w,l){
   walls.push({p:[[x-w/2,z-l/2],[x-w/2,z+l/2],[x+w/2,z+l/2],[x+w/2,z-l/2]]});
  }
  const details=build(id,group,block,cover);
  const clear=surface.addWalls(walls);
  scene.add(group);
  const site={...details,group,cover,clear};
  if(site.activity){
   site.activity.setLight?.(lamps,rain);
   activities.add(site.activity);
  }
  return site;
 }
 function drop(id){
  const site=active[id];
  if(!site)return;
  active[id]=null;
  activities.delete(site.activity);crowds.delete(site);
  site.visitors?.dispose();site.clear();
  site.activity?.dispose();site.dispose?.();releaseGeometry(site.group);
 }
 // The live camera stays at the origin during a trip. Build the arrival
 // view one stage per frame without interrupting any interaction there.
 async function prepare(site,view){
  do{
   site.activity.update(view,0,{reducedMotion:true});
   if(!site.activity.remaining)return;
   await yieldFrame();
  }while(destination===view);
 }
 return {
  active,
  update(x,z,high,retain,eye){
   destination=retain?{position:{x,y:eye,z}}:null;
   let roofsChanged=false;
   const stages=retain?[]:null;
   for(const [id,x0,x1,z0,z1,normal,full] of sites){
    const distance=Math.hypot(Math.max(0,x0-x,x-x1),Math.max(0,z0-z,z-z1));
    const radius=high?full:normal;
    if(!active[id]&&distance<radius){
     active[id]=attach(id);
     if(active[id].cover.length)roofsChanged=true;
    }
    const site=active[id];
    if(!site)continue;
    if(retain&&distance<radius&&site.activity?.remaining!==undefined)stages.push(prepare(site,destination));
    // Only clone walkers when approaching their part of town.
    if(distance<109&&!('visitors' in site)){
     site.visitors=installCityVisitors(assembly,site.group,id,surface.height);
     if(site.visitors)crowds.add(site);
    }
    if(!retain&&distance>radius+62){
     if(site.cover.length)roofsChanged=true;
     drop(id);
    }
   }
   if(roofsChanged)publishRoofs(assembly,active);
   if(stages?.length)return Promise.all(stages);
  },
  animate(camera,time,options){
   for(const site of crowds)if(site.group.visible)site.visitors.update(camera,time,options);
   for(const activity of activities)activity.update(camera,time,options);
  },
  setLight(value,wet){
   lamps=value;rain=wet;
   for(const activity of activities)activity.setLight?.(value,wet);
  },
  dispose(){
   destination=null;
   for(const id of Object.keys(active))drop(id);
   publishRoofs(assembly,active);
  }
 };
}

export function cityWorld(blocks,details,traffic){
 let high=false;
 return {
  update(x,z,quality,retain,eye){
   high=quality;
   const preparation=details.update(x,z,high,retain,eye);
   const streets=blocks.update(x,z,high,retain);
   return preparation?Promise.all([preparation,streets]):streets;
  },
  animate(camera,time,options){
   details.animate(camera,time,options);
   traffic?.update(camera,time,options,high);
  },
  supports:blocks.supports,height:blocks.height,
  setLight(value,rain){blocks.setLight(value);details.setLight(value,rain);traffic?.setLight(value,rain);},
  dispose(){traffic?.dispose();details.dispose();blocks.dispose();}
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
