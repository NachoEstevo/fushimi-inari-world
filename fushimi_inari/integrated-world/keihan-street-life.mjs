import {bindIdleHands} from './visitor-idle-hands.mjs';
import {teaSeller,visibleAtTeaCounter} from './visitor-hommachi.mjs';
import {fitCounterPose} from './visitor-counter.mjs';
import {visitorContacts} from './visitor-contacts.mjs';
import {inaSite} from './ina-matcha-counter.mjs';
import {yataiSite} from './keihan-yatai-grill.mjs';
import {presentServing,bindYataiCook} from './visitor-serving.mjs';
import {dressVisitor,visitorFiles,visitorTemplate} from './visitor-wardrobe.mjs';
import * as THREE from 'three';
import {createPersonInteraction,posePersonGreeting} from './person-interaction.mjs?v=living-20261105';
import {bindPersonPresence,observePasserby} from './person-presence.mjs';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {openVisitorModels} from './visitor-models.mjs';
import {visitorClearance,createVisitorState,moveVisitor,planViewStop} from './visitor-navigation.mjs';
import {bindVisitorRig,resetVisitorRig,captureVisitorPose,poseWalkingVisitor,setVisitorStride} from './visitor-rig.mjs';

export const STREET_PERSON_RADIUS=.36;
// Anchors select a short part of an existing mapped public street, not a new
// route across parcels. The railway crossing is deliberately not a patrol.
export const STREET_PATROLS=[
 ['west-food-street-1','way/946510942',-285,-111],
 ['west-food-street-2','way/946510942',-263,-102],
 ['west-food-street-3','way/946510942',-241,-94],
 ['east-food-street','way/79699849',-180,-85],
 ['hommachi-north','way/79699850',-157,-65],
 ['hommachi-middle','way/79699850',-157,-37],
 ['hommachi-south','way/79699850',-157,-10],
 ['omotesando-west','way/105449722',-133,10],
 ['omotesando-middle','way/105449722',-108,9],
 ['omotesando-torii','way/105449722',-94,8],
 ['urasando-street','way/297888106',-129,-85],
 // Additional walkers occupy separate clear eight-metre portions of the
 // existing streets; appended seeds preserve every earlier starting pose.
 ['west-food-street-arrival','way/946510942',-306,-119],
 ['hommachi-between','way/79699850',-157,-51],
 ['hommachi-south-rest','way/79699850',-157,-23]
];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);

export function streetPersonClearance(assembly){
 return visitorClearance(assembly,(x,z)=>x>=-345&&x<=5&&z>=-155&&z<=45||x>=-174&&x<=-141&&z>=-226&&z<=-196,STREET_PERSON_RADIUS);
}

export function planKeihanStreetLife(assembly,patrols=STREET_PATROLS,clear){
 const routes=[],vendors=[],omitted=[];
 if(typeof assembly?.walkHeight!=='function')return {routes,vendors,omitted:['walking surfaces unavailable']};
 clear??=streetPersonClearance(assembly);
 // Convert a nearby patrol into an attendant only when the real
 // opening, staff space and public approach are usable.
 const grill=yataiSite(assembly),ina=inaSite(assembly);
 const tea=patrols===STREET_PATROLS&&teaSeller(assembly,clear);
 if(tea)patrols=patrols.concat([['hommachi-neighbor','way/57832384',-154.9,-208.5]]);
 for(const [zone,id,cx,cz]of patrols){
  const stand=zone==='west-food-street-arrival'?grill:zone==='hommachi-south-rest'?ina:null;
  if(stand){
   const [x,y,z]=stand.vendorPosition,slot=STREET_PATROLS.findIndex(t=>t[0]===zone);
   vendors.push({id:stand.id,kind:stand.kind,x,y,z,slot,yaw:Math.atan2(stand.focus.nx,stand.focus.nz),radius:.20});
   continue;
  }
  const segments=(assembly.surfaces?.segments??[]).filter(s=>s.id===id&&!s.stair&&s.kind!=='restricted'&&s.width>=2.2).sort((a,b)=>a.distance-b.distance);
  let best=null;
  const outbound=zone==='west-food-street-1';
  const verge=zone==='hommachi-neighbor';
  const offsets=outbound?[-1.2,1.2,-.65,.65,0]:[1.2,-1.2,.65,-.65,0];
  for(const offset of verge?[2.37]:offsets){
   let run=[];
   const consider=()=>{
    // Each candidate is eight metres long and entirely sampled at <=20 cm.
    for(let i=0;i<run.length-1;i++){
     const points=[run[i]];let length=0,j=i;
     while(j+1<run.length&&length<8){length+=distance(run[j],run[j+1]);points.push(run[++j]);}
     if(length<7.5)break;
     const mid=points[Math.floor(points.length/2)],score=Math.hypot(mid[0]-cx,mid[2]-cz)+Math.abs(Math.abs(offset)-1.2)*2;
     if(score>6||routes.some(r=>distance(r.center,mid)<11&&r.points.some(a=>points.some(b=>distance(a,b)<1.4))))continue;
     if(!best||score<best.score)best={zone,id,points,score,offset,center:mid};
    }
    run=[];
   };
   for(const s of segments){
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length=Math.hypot(dx,dz);
    if(length<1e-6||Math.abs(offset)+STREET_PERSON_RADIUS>s.width/2-.08){consider();continue;}
    const steps=Math.ceil(length/.2),nx=-dz/length,nz=dx/length;
    for(let i=0;i<=steps;i++){
     const t=i/steps,x=s.a[0]+dx*t+nx*offset,z=s.a[2]+dz*t+nz*offset;
     if(Math.abs(x-cx)>11||Math.abs(z-cz)>11){consider();continue;}
     // Stay on the mapped grade at junctions, away from the JR tracks
     // and the canal bridge. A side street can cross at a different level.
     const y=assembly.walkHeight(x,z),grade=s.ya+(s.yb-s.ya)*t;
     if(Math.abs(y-grade)>.012&&assembly.surfaces.sample?.(x,z)?.segment?.id!==id){consider();continue;}
     if(x>-234&&x<-194||assembly.isWalkable&&!assembly.isWalkable(x,z)||!clear(x,z,STREET_PERSON_RADIUS,y)){consider();continue;}
     const p=[x,y,z],last=run.at(-1),gap=last?distance(last,p):Infinity;
     if(last&&(gap>.4||Math.abs(last[1]-y)>.12))consider();
     // Along a bend the offset paths can overlap at their shared node.
     // A backward seam of a few centimetres creates two artificial turns.
     if(last&&gap<.12&&(x-last[0])*dx+(z-last[2])*dz<0)continue;
     if(!run.length||gap>.01)run.push(p);
    }
   }
   consider();
   if(best)break;
  }
  if(best&&outbound)best.points.reverse();
  if(best&&verge){
   best.landmark=tea.awning;
   // The painted verge starts two metres from the centre line.
   const sample=assembly.surfaces.sample;
   if(sample)best.paving=(x,z)=>{
    const p=sample(x,z);
    if(p)return p.height+(p.distance<2 ? 0 : .012);
   };
  }
  if(best)routes.push(best);else omitted.push(zone);
 }
 for(const s of assembly.keihanFrontages?.storefronts??[]){
  if(!['senbei','soft-serve','grill'].includes(s.kind))continue;
  const a=s.points[s.edge],u=s.width/2,v=-1.12;
  const x=a[0]+s.t[0]*u+s.n[0]*v,z=a[2]+s.t[1]*u+s.n[1]*v;
  // The shop owner supplies this floor; public route sampling can deliberately
  // exclude the staff recess. Keep the narrow staff position behind the case.
  if(!clear(x,z,.20,s.floor)){omitted.push('vendor-'+s.id);continue;}
  vendors.push({id:s.id,kind:s.kind,x,y:s.floor,z,yaw:Math.atan2(s.n[0],s.n[1]),radius:.20});
 }
 if(tea)vendors.push({...tea,slot:routes.length+vendors.length});
 return {routes,vendors,omitted};
}

export function streetPersonVisible(wasVisible,distance,verticalDistance=0){
 return distance<(wasVisible?64:54)&&verticalDistance<(wasVisible?26:22);
}

const vendorWorkspaces=new WeakMap();
export function bindStreetPersonRig(model){
 const rig=bindPersonPresence(bindVisitorRig(model),model);
 vendorWorkspaces.set(rig,{lateral:new THREE.Vector3(),axis:new THREE.Vector3(),world:new THREE.Quaternion(),parent:new THREE.Quaternion(),rotation:new THREE.Quaternion()});
 return rig;
}

function poseVendorArm(bone,forearm,angle,workspace){
 const {lateral,axis,parent,rotation}=workspace;
 bone.parent.getWorldQuaternion(parent).invert();axis.copy(lateral).applyQuaternion(parent);
 bone.quaternion.premultiply(rotation.setFromAxisAngle(axis,angle));
 forearm.parent.getWorldQuaternion(parent).invert();axis.copy(lateral).applyQuaternion(parent);
 forearm.quaternion.premultiply(rotation.setFromAxisAngle(axis,.25));
}

export function poseStreetVendor(rig,root,time,phase=0){
 // The source shoulder axes are oblique. A small rotation in the person's
 // lateral frame keeps the arms relaxed behind the counter, with subtle work.
 const workspace=vendorWorkspaces.get(rig),{lateral,world}=workspace;
 root.getWorldQuaternion(world);lateral.set(1,0,0).applyQuaternion(world);
 poseVendorArm(rig['UpperArm.R'].bone,rig['LowerArm.R'].bone,-.25+Math.sin(time*1.1+phase)*.04,workspace);
 poseVendorArm(rig['UpperArm.L'].bone,rig['LowerArm.L'].bone,-.20+Math.sin(time*.8+phase)*.035,workspace);
}

// Match the actual counter displays and shop axes, including the grill on
// the opposite side of the street. A missing store leaves the route alone.
function streetViews(assembly){
 const views=new Map();
 for(const s of assembly.keihanFrontages?.storefronts??[]){
  const a=s.points?.[s.edge];
  if(!a)continue;
  const display=s.kind==='senbei'?[1,.69,1.32,-.246]:
   s.kind==='soft-serve'?[2,1.06,1.39,-.30]:s.kind==='grill'?[3,s.width*.32,1.15,-.40]:null;
  if(!display)continue;
  const [index,u,height,v]=display;
  const x=a[0]+s.t[0]*u+s.n[0]*v,z=a[2]+s.t[1]*u+s.n[1]*v;
  views.set('west-food-street-'+index,[x,s.floor+height,z]);
 }
 // The aligned Ichiban torii was already placed. Look up the far post,
 // using the actual position of the column after its width correction.
 const pillars=assembly.colliders?.filter(c=>c.args.at(-1)==='ichiban_torii');
 if(pillars?.length===2){
  const [x,z,,base]=pillars[pillars[0].args[1]>pillars[1].args[1]?0:1].args;
  views.set('omotesando-west',[x,base+4.62,z]);
 }
 const objects=assembly.legacy?.interactables;
 const pillar=objects?.find(o=>o.userData.interactable?.title?.startsWith('Shagōhyō'));
 const fox=objects?.find(o=>o.userData.foxStatue&&o.position.x<0);
 if(pillar)views.set('omotesando-middle',pillar.getWorldPosition(new THREE.Vector3()).toArray());
 if(fox)views.set('omotesando-torii',fox.getWorldPosition(new THREE.Vector3()).toArray());
 const drinks=assembly.colliders?.find(c=>c.args.at(-1)==='photo_mio_drinks_machine');
 if(drinks){
  const [x,z,,,,floor]=drinks.args;
  views.set('hommachi-south',[x,floor+1.3,z]);
 }
 return views;
}

export function installKeihanStreetLife(assembly,{loadAsset,plan,onStats}={}){
 plan??=planKeihanStreetLife(assembly);
 const owner=new THREE.Group();owner.name='Keihan street pedestrians and food attendants';assembly.root.add(owner);
 const views=streetViews(assembly);
 // Append the neighbor after the original market staff so everyone's
 // existing idle timing, starting point and first greeting stay the same.
 const walkers=plan.routes.length-Number(plan.routes.at(-1)?.zone==='hommachi-neighbor');
 const seats=plan.vendors.map((v,i)=>v.slot??walkers+i),slots=[...seats].sort((a,b)=>a-b);
 const people=plan.routes.map((route,slot)=>{
  let i=slot;
  for(const reserved of slots)if(i>=reserved)i++;
  const start=Math.min(route.points.length-2,Math.floor(route.points.length*((i%3)/3)));
  const state=createVisitorState(route,i,start);state.pause=.4+i*.21;
  const landmark=route.landmark??views.get(route.zone);
  return {state,vendor:false,index:i,paving:route.paving??assembly.surfaces?.height,landmark,stop:planViewStop(route,landmark)};
 });
 for(const [i,vendor] of plan.vendors.entries()){
  const index=Math.min(seats[i],people.length);
  people.splice(index,0,{state:{...vendor,travel:0,phase:0},vendor:true,index});
 }
 const teaVisit={replies:0};
 let eye=null;
 for(const p of people){
  const tea=p.state.kind==='otani';
  p.root=new THREE.Group();p.root.name=tea?'Tea shop · Ōtani':p.vendor?`Food attendant · ${p.state.id}`:`Street visitor · ${p.state.route.zone}`;
  const caseFloor=p.vendor&&p.state.slot==null ? .015 : 0;
  p.root.position.set(p.state.x,p.state.y+caseFloor,p.state.z);p.root.rotation.y=p.state.yaw;p.root.visible=false;
  p.interaction=createPersonInteraction({vendor:p.vendor,seed:p.index,zone:p.state.route?.zone,kind:p.state.kind,teaVisit});
  p.root.userData.interactable=p.interaction.data;
  if(tea)Object.assign(p.interaction.data,{focus:p.state.focus,isAvailable:()=>!!eye&&visibleAtTeaCounter(p.state,eye)});
  else if(p.vendor)p.root.userData.presentServing=(order,model,stock)=>{
   if(!p.root.visible||!p.bones)return false;
   p.serving=presentServing(p,order,model,stock);
   return !!p.serving;
  };
  assembly.legacy?.interactables?.push(p.root);
  p.root.matrixAutoUpdate=false;p.root.updateMatrix();owner.add(p.root);
 }
 for(const p of people)if(!p.vendor)p.blockers=people.filter(q=>q!==p).map(q=>q.state);
 const stats={pedestrians:plan.routes.length,attendants:plan.vendors.length,omitted:plan.omitted,active:0,animated:0,loadedModels:0,assetRequests:0,loadErrors:0,loading:false};
 const models=openVisitorModels(assembly.root,loadAsset),wardrobe=new Set();
 let loading=null,lastTime=null,lastReport=-Infinity,disposed=false,wasBlocked=false;
 function beginLoading(){
  if(loading||disposed)return loading;
  stats.loading=true;stats.assetRequests=visitorFiles.length;
  const templates=visitorFiles.map(file=>models.load(file).catch(error=>({error})));
  loading=Promise.all(people.map(async p=>{
   try{
    const source=await templates[visitorTemplate(p.vendor?p.state.kind:p.state.route.zone)];if(disposed||!source)return;if(source.error)throw source.error;
    // Fixed attendants retain their counter reach. Walkers use the
    // same shortened template as the visitors inside the shrine.
    const asset=models.fit(source,p.vendor?1:.85),model=clone(asset.scene),bounds=asset.bounds,height=bounds.max.y-bounds.min.y,scale=(p.vendor?1.65:p.index%2?1.64:1.76)/height;
    if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid street visitor dimensions');
    p.eyeHeight=height*scale*.874;model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;p.root.add(model);
    // All fitted pieces use the template's local frame. Keep one generous
    // rest-pose envelope for the entire outfit, including a raised arm.
    const hull=bounds.getBoundingSphere(new THREE.Sphere());
    model.traverse(o=>{
     if(!o.isMesh)return;
     o.castShadow=o.receiveShadow=true;
     if(o.isSkinnedMesh){o.boundingSphere=hull;o.frustumCulled=true;}
    });
    p.elder=dressVisitor(model,p.vendor?p.state.kind:p.state.route.zone,wardrobe);
    if(!p.vendor)setVisitorStride(p.state,model,p.elder);
    p.mixer=new THREE.AnimationMixer(model);
    const idle=asset.animations.find(a=>/idle/i.test(a.name))??asset.animations[0];
    if(idle){const action=p.mixer.clipAction(idle);action.play();action.time=p.index*.63%idle.duration;action.timeScale=.85+(p.index%3)*.05;}
    p.mixer.update(0);p.bones=bindStreetPersonRig(model);p.model=model;stats.loadedModels++;
    if(!p.vendor)p.restHands=bindIdleHands(p,model,height*scale);
    if(p.vendor)fitCounterPose(p,assembly.keihanStreetContext?.inaKiosk?.height);
    if(p.state.kind==='yatai')p.cook=bindYataiCook(p,assembly.root.getObjectByName('Yatai · turner'));
   }catch(error){stats.loadErrors++;p.root.visible=false;p.mixer=null;console.warn('Street visitor unavailable',error);}
  })).then(()=>{stats.loading=false;return stats;});
  return loading;
 }
 return {group:owner,groups:people.map(p=>p.root),people,plan,stats,get ready(){return loading??Promise.resolve(stats);},
  update(camera,time,options){
   if(disposed)return;
   const blocked=options?.blocked??false;
   const dt=lastTime===null||blocked||wasBlocked?0:Math.min(.05,Math.max(0,time-lastTime));lastTime=time;wasBlocked=blocked;
   for(const p of people)p.interaction.advance(dt,blocked,options?.light);
   if(blocked)return;
   eye=camera.position;
   stats.active=0;stats.animated=0;
   for(const p of people){
    const s=p.state,d=Math.hypot(s.x-eye.x,s.z-eye.z),dy=Math.abs(s.y+1.7-eye.y);
    if(d<72&&dy<26)beginLoading();
    p.root.visible=streetPersonVisible(p.root.visible,d,dy)&&!!p.bones;
    if(!p.root.visible){p.serving=null;if(p.cook)p.cook.tool.visible=false;continue;}stats.active++;
    const greeting=p.interaction.progress();
    if(!p.vendor){
     moveVisitor(p,eye,dt,greeting);
     p.root.position.set(s.x,s.y,s.z);p.root.rotation.y=s.yaw;p.root.updateMatrix();
    }
    // The animation clock advances only nearby. Far bodies update at 15 Hz,
    // faces at 30 Hz. Nearby feet must keep pace with the moving root.
    p.animationDebt=(p.animationDebt??0)+dt;
    if(p.animationDebt<=0||((p.vendor||d>=8)&&p.animationDebt<(d<20?1/30:1/15)))continue;
    const animationDt=Math.min(.1,p.animationDebt);p.animationDebt=0;p.animationTime=(p.animationTime??0)+animationDt;stats.animated++;
    resetVisitorRig(p.bones);p.mixer.update(animationDt);captureVisitorPose(p.bones);
    if(p.vendor)poseStreetVendor(p.bones,p.root,p.animationTime,p.index);
    else poseWalkingVisitor(p,animationDt,d);
    observePasserby(p,eye,animationDt,greeting);
    posePersonGreeting(p.bones,greeting,p.interaction.gesture);
    p.foldHands?.(d,animationDt,greeting);
    p.restHands?.(animationDt,greeting,d);
    if(p.serving&&!p.serving(animationDt))p.serving=null;
    p.restHand?.(d,animationDt,greeting);
    p.cook?.pose(animationDt,d,greeting);
   }
   visitorContacts(assembly.root)?.update(camera,time,people);
   if(time-lastReport>1){lastReport=time;onStats?.({...stats});}
  },dispose(){
   if(disposed)return;disposed=true;owner.removeFromParent();
   for(const p of people){const targets=assembly.legacy?.interactables,index=targets?.indexOf(p.root);if(index>=0)targets.splice(index,1);if(p.cook)p.cook.tool.visible=false;p.mixer?.stopAllAction();if(p.model)p.mixer?.uncacheRoot(p.model);
    const skeletons=new Set();p.root.traverse(o=>{if(o.isSkinnedMesh)skeletons.add(o.skeleton);});for(const skeleton of skeletons)skeleton.dispose();}
   for(const part of wardrobe)part.dispose();models.dispose();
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
