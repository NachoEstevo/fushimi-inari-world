import {ladleInteraction} from './temizuya-ladle.mjs';
import {createStampHandleGeometry,createCommemorativeInkGeometry} from './reception-stamp-geometry.mjs';
import * as THREE from 'three';
import {installPrayerBells,installOkumiyaBells} from './prayer-bells.mjs';
import {createActivity} from './activity-state.mjs';
import {createKitsune,createAttendant} from './precinct-models.mjs?v=32';
import {upgradeReceptionAttendant} from './reception-attendant.mjs?v=34';

const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.87});
function mesh(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(g,w,h,d,m,x,y,z){return mesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);}
export function sculptEntranceFoxes(g){
  for(const old of [...g.children]){
    const p=old.geometry?.parameters;
    if(old.geometry?.type!=='ConeGeometry'||p.radius!==.42||p.height!==1.35)continue;
    const fox=createKitsune();fox.position.copy(old.position);fox.position.y-=.66;
    const previousBib=g.children.find(o=>o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop===.30&&Math.abs(o.position.x-old.position.x)<.01);
    previousBib?.removeFromParent();old.removeFromParent();g.add(fox);fox.userData.foxStatue=true;
  }
}

export function installPrecinctLife(root,legacy,callbacks,offeringGrille,shrineBells=[]){
  const updates=[],world=new THREE.Vector3();
  const register=(object,data)=>{object.userData.interactable={...data,language:'en',note:'Interpretive activity in a reconstructed shrine.'};legacy.interactables.push(object);};
  // Give the mapped wishing stones a short lift, a hold and a weighted
  // landing. The old trigger jumped to a fixed height and rang a bell.
  const stones=new Set();
  for(const stone of legacy.interactables){
    const data=stone.userData.interactable;
    if(!data?.title?.startsWith('Omokaru-ishi'))continue;
    const base=stone.position.y,activity=createActivity(850);
    const move=now=>{
      const t=activity.progress(now),u=Math.min(1,t/.325,(1-t)/.34);
      stone.position.y=base+.21*u*u*(3-2*u);
      if(t===1)stones.delete(move);
    };
    data.cue='stone';
    data.onTrigger=()=>{
      if(!activity.start(performance.now()))return;
      stones.add(move);callbacks.effect?.('stone');
    };
  }
  const foxes=[];root.traverse(o=>{if(o.userData.foxStatue)foxes.push(o);});
  for(const fox of foxes)register(fox,{title:'Kitsune · fox messenger',description:'These fox figures represent messengers associated with Inari. The seated silhouette and orange bib follow the walking-video reference; this placement retains the earlier scene layout.'});
  const reception=root.getObjectByName('Mapped shrine reception');
  if(reception){
    const person=createAttendant();person.position.set(2.2,.12,11.83);reception.add(person);
    const animateImported=upgradeReceptionAttendant(person,root);
    const paper=box(reception,.36,.012,.25,mat('#eee5d2'),2.2,1.275,12.03);
    const stamp=mesh(reception,createStampHandleGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}),2.25,1.30,12.04);
    const seal=mesh(reception,createCommemorativeInkGeometry(),mat('#b53c32'),2.25,1.282,12.04);seal.visible=false;
    const activity=createActivity(1800);let stamped=false,contact=false;
    const action={label:'Request a commemorative stamp',run(){
      if(!activity.start(performance.now()))return 'The ink is still wet. Please wait a moment.';
      stamped=true;contact=false;seal.visible=false;return 'Here’s your commemorative stamp. Give the ink a moment to dry.';
    }};
    const data={title:'Shrine reception',speaker:()=>person,cue:'seal',description:'A commemorative stamp demonstration. This is a virtual souvenir, not an official goshuin.',actions:[action]};
    register(person,data);register(paper,data);register(stamp,data);register(seal,data);
    updates.push({object:person,run:()=>{
      const now=performance.now(),t=activity.progress(now),press=Math.sin(Math.PI*t),rig=person.userData.attendantRig;
      person.rotation.x=.025*press;
      if(!animateImported(now,t,stamp)){
        stamp.position.y=1.30-.018*press;
        rig.head.rotation.y=.055*Math.sin(now*.00045);rig.head.rotation.x=.07*press;
        rig.arms[0].rotation.x=.012*Math.sin(now*.0017);rig.arms[1].rotation.x=-.12*press+.009*Math.sin(now*.0017+1);
      }
      if(stamped&&!contact&&t>=.46){
        contact=true;if(t<.8)callbacks.effect?.('seal');
      }
      if(stamped&&t>.6)seal.visible=true;
    }});
  }
  const ladles=[];root.traverse(o=>{if(o.userData.ladle)ladles.push(o);});
  const pouring=new Set();
  for(const ladle of ladles){
    const data=ladleInteraction(ladle,pouring,callbacks);
    register(ladle,data);
    // Share the left cup’s aim point with the broad basin. Otherwise
    // its closer stone edge can override the cup under the reticle.
    for(const target of legacy.interactables){
      if(target.parent===ladle.parent&&target.userData.interactable?.title.startsWith('Temizuya'))
        target.userData.interactable={...data,language:'en',note:'Interpretive activity in a reconstructed shrine.'};
    }
  }
  // Existing summit bell/rope meshes already belong to the original pavilions.
  const bells=[];root.traverse(o=>{if(o.geometry?.type==='SphereGeometry'&&o.geometry.parameters.radius===.22&&o.parent.children.some(c=>c.geometry?.parameters?.radiusTop===.055))bells.push(o);});
  for(const bell of bells){
    const activity=createActivity(1800);
    const data={title:'Suzu · shrine bell',cue:'bell',description:'A gentle ring at the prayer front.',actions:[{label:'Ring the bell',run(){if(!activity.start(performance.now()))return 'The bell is still ringing.';callbacks.bell?.();return 'The bell rings gently.';}}]};
    register(bell,data);
    const rope=bell.parent.children.find(c=>c.geometry?.parameters?.radiusTop===.055),x=rope.position.x;
    register(rope,data);
    updates.push({object:bell,run:()=>{const t=activity.progress(performance.now()),sway=.14*Math.sin(t*Math.PI*8)*(1-t);bell.rotation.z=sway;rope.rotation.z=sway;rope.position.x=x+sway*.6;}});
  }
  if(offeringGrille)updates.push(installPrayerBells(offeringGrille));
  const okumiya=legacy.interactables.find(o=>o.parent?.userData?.okumiyaDetail);
  const extra=[...shrineBells,installOkumiyaBells(okumiya?.parent)].filter(Boolean);
  updates.push(...extra);
  return {update(camera){
    if(stones.size){const now=performance.now();for(const move of stones)move(now);}
    // Finish an active pour even after a jump to another part of the shrine.
    if(pouring.size){
      const now=performance.now();
      for(const update of pouring)update(now,camera);
    }
    for(const update of updates){update.object.getWorldPosition(world);if(camera.position.distanceToSquared(world)<4900)update.run(camera);}},stats:{foxes:foxes.length,attendants:reception?1:0,ladles:ladles.length,bells:bells.length+(offeringGrille?9:0)+extra.reduce((sum,b)=>sum+(b.bellCount??1),0)}};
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
