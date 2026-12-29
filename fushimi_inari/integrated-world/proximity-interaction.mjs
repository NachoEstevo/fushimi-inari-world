import {Vector3,Box3,Matrix4,Frustum} from 'three';

export function interactionInputBlocked({active,paused,flying,body,document,target}){
 return !active||paused||flying||body.classList.contains('photo-mode')||body.classList.contains('welcome-open')||
  !!document.querySelector('dialog[open]')||!!target?.closest?.('input,select,textarea,button,a,[contenteditable]:not([contenteditable="false"])');
}

// Original shrine builders store only a title and a trigger. Keep their
// existing actions and caption audio-only feedback for muted visits.
const map={prompt:'Open shrine map',message:''};
const stone={prompt:'Lift the wishing stone',message:'How heavy did the stone feel?'};
const bell={prompt:'Ring the bell',message:'The bell rings gently.'};
function legacyAction(data){
 if(!data.onTrigger||data.directAction||data.actions?.length)return;
 const title=data.title??'';
 if(title.startsWith('Trail sign ·')||title.startsWith('Mapa Oficial'))return map;
 if(title.startsWith('Omokaru-ishi'))return stone;
 if(/^(Kumataka-sha|Sannomine|Ninomine|Mitsurugi-sha|Cumbre Suprema)/.test(title))return bell;
}

export function interactionPrompt(data){
 return data.prompt??data.actions?.[0]?.label??legacyAction(data)?.prompt??data.title??'Take a closer look';
}

function isVisible(object){
 for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;
 return true;
}

function inFrontOfCounter(eye,focus){
 const x=eye.x-focus.x,z=eye.z-focus.z;
 const depth=x*focus.nx+z*focus.nz;
 return depth>0&&Math.abs(x*focus.nz-z*focus.nx)<=focus.halfWidth+1.6*depth;
}

// One cache entry also covers the attendant and serving at the same counter.
// Always recheck on input, or after either end of the segment moves.
function createVisibilityCheck(obstacles,now){
 const cache=new WeakMap();
 return (data,eye,aim,fresh)=>{
  let check=cache.get(data);
  if(!check){
   check={at:-Infinity,from:new Vector3(),to:new Vector3()};
   cache.set(data,check);
  }
  const time=now();
  if(fresh||time-check.at>=130||eye.distanceToSquared(check.from)>.025||aim.distanceToSquared(check.to)>.025){
   check.at=time;check.from.copy(eye);check.to.copy(aim);
   check.blocked=obstacles.blocksSight(eye,aim,!data.focus&&!data.visibleVisitor);
  }
  return !check.blocked;
 };
}

export function createProximityInteractions({targets,camera,obstacles,now=()=>performance.now()}){
 const point=new Vector3(),forward=new Vector3(),offset=new Vector3(),bounds=new WeakMap(),lastRun=new WeakMap();
 const clip=new Matrix4(),frustum=new Frustum();
 const clear=obstacles&&createVisibilityCheck(obstacles,now);

 // The static bounds cover the full frontage of broad altars. Dynamic
 // targets use their actual point of contact, separate from walking reach.
 function find(fresh=false){
  let best=null,distance=Infinity,alignment=Infinity,facingReady=false,frustumReady=false;
  let edgeTarget=null,edgeDistance=Infinity;
  for(const object of targets){
   const data=object.userData.interactable;
   if(!data||!(data.directAction||data.actions?.length||data.onTrigger))continue;
   if(!isVisible(object))continue;
   let box;
   if(data.proximity){object.getWorldPosition(point);point.y+=1.1;}else{
    box=bounds.get(object);if(!box){box=new Box3().setFromObject(object);bounds.set(object,box);}
    if(box.isEmpty()){object.getWorldPosition(point);box=null;}else box.clampPoint(camera.position,point);
   }
   const eye=camera.position,d=point.distanceTo(eye);
   if(d>=(data.reach??2.8))continue;
   const focus=data.focus,other=best?.userData.interactable.focus;
   if(d>=distance&&(!focus||!other||focus===other))continue;
   if(data.isAvailable&&!data.isAvailable())continue;
   let aim=Infinity;
   if(data.requiresFacing!==false){
    if(focus?.nx!=null&&!inFrontOfCounter(eye,focus))continue;
    if(focus)point.copy(focus);
    if(!facingReady){camera.getWorldDirection(forward);facingReady=true;}
    let atEdge=false;
    if(camera.isPerspectiveCamera&&box&&!focus){
     if(!frustumReady){
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth);
      frustumReady=true;
     }
     if(!frustum.intersectsBox(box))continue;
    }else{
     offset.subVectors(point,eye);
     const depth=offset.dot(forward);
     if(depth<=0)continue;
     if(camera.isPerspectiveCamera){
      // Camera direction above also refreshed these axes. Allow a small
      // turn margin, but give an in-frame action priority over a sliver.
      const e=camera.matrixWorld.elements,p=camera.projectionMatrix.elements;
      const side=Math.abs(e[0]*offset.x+e[1]*offset.y+e[2]*offset.z);
      const up=Math.abs(e[4]*offset.x+e[5]*offset.y+e[6]*offset.z);
      const edge=depth/p[0];
      if(side>edge+(focus?.halfWidth??.17)+.075*depth||up>depth/p[5]+(focus?.halfHeight??.67)+.05*depth)continue;
      if(focus){
       // Adjacent vending machines and the two papers on the same seat:
       // prefer the one under the reticle, using distance to break ties.
       aim=(side*side+up*up)/(depth*depth);
       if(other&&(aim>alignment+.006||(d>=distance&&aim>=alignment-.006)))continue;
      }
      atEdge=side>edge+.14;
      if(atEdge&&d>=edgeDistance)continue;
     }
    }
    // The torso's center is used for framing, eye contact passes above
    // low barriers and counter edges.
    if(data.visibleVisitor&&!focus)point.y+=.33;
    if(clear&&!clear(data,eye,point,fresh))continue;
    // A summit's original audio trigger surrounds its animated bell.
    // Keep it reachable where the bell itself is out of range.
    if(atEdge||legacyAction(data)===bell){
     if(d<edgeDistance){edgeTarget=object;edgeDistance=d;}
     continue;
    }
   }
   best=object;distance=d;alignment=aim;
  }
  return best??edgeTarget;
 }

 function inspect(){
  return targets.filter(object=>object.userData.interactable?.proximity).map(object=>{
   object.getWorldPosition(point);point.y+=1.1;
   const distance=point.distanceTo(camera.position);camera.getWorldDirection(forward);point.sub(camera.position).normalize();
   return {name:object.name,distance,visible:isVisible(object),facing:point.dot(forward),position:object.position.toArray()};
  }).sort((a,b)=>a.distance-b.distance).slice(0,4);
 }

 function run(){
  const object=find(true);if(!object)return null;
  const data=object.userData.interactable,time=now();
  if(data.preparing)return null;
  if(time-(lastRun.get(data)??-Infinity)<(data.cooldownMs??1800))return null;
  lastRun.set(data,time);
  const action=data.directAction??data.actions?.[0]?.run??data.onTrigger;
  const value=action.call(data);
  if(typeof value?.message==='string'){
   return {object,message:value.message,...(typeof value.event?.type==='string'?{event:value.event}:{})};
  }
  const message=typeof value==='string'?value:legacyAction(data)?.message??interactionPrompt(data);
  return {object,message};
 }
 return {find,inspect,run};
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
