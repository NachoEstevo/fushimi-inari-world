import {visitorContacts} from './visitor-contacts.mjs';
import * as THREE from 'three';
import {loadCompressedGLB} from './compressed-glb.mjs';
import {withinZenInteractionReach} from './zen-interaction-reach.mjs';

const CAT_URL=new URL('../assets/models/cat/Mugi.glb?v=cat-tabby-1',import.meta.url).href;
// One seated anatomical skin, with all paw IK baked offline.
// Runtime blends authored clips; it never deforms vertices or solves IK on CPU.
export function createZenCat({assembly,camera,journey,onAction=()=>{},loadAsset=()=>loadCompressedGLB(CAT_URL)}){
 const group=new THREE.Group();group.name='Mugi · station cat';group.userData.zenMoment='cat';
 const floor=assembly.keihanStation?.spec?.platformFloor,roots=[],materials=new Set(),geometries=new Set(),textures=new Set(),skeletons=new Set();
 let disposed=false,blocked=false,phase='watching',started=-Infinity,recorded=false,familiar=false,head=null,loaded=false;
 let modelRoot=null,mixer=null,actions=null,current=null,activeTime=0,poseSince=0,nextStretch=11.5;
 let gazeYaw=0,gazePitch=0,earTilt=0;
 const stats={cats:0,loadedModels:0,batches:0,triangles:0,materials:0,lights:0,textures:0,bones:0,clips:0,pose:'idle',loadError:null,get familiar(){return familiar;}};
 if(!Number.isFinite(floor))return {group,interactionRoots:roots,stats,ready:Promise.resolve(),update(){},dispose(){}};
 group.visible=false;
 const unwatch=visitorContacts(assembly.root)?.watch({root:group,cat:true});
 const recognize=state=>{if(state?.moments?.cat){familiar=true;recorded=true;}};recognize(journey?.snapshot?.());const unsubscribe=journey?.subscribe?.(recognize);
 // The molded seat's back is +Z; its open front and Mugi both face -Z.
 // Leave room for the animated tail in front of the backrest's inset ribs.
 group.position.set(-300.4,floor+.54,-184.975);group.rotation.y=0;roots.push(group);
 function pose(name){
  const next=actions?.[name];if(!next||current===next)return;
  current?.fadeOut(.3);next.reset().setLoop(name==='greet'||name==='groom'?THREE.LoopOnce:THREE.LoopRepeat,name==='greet'||name==='groom'?1:Infinity);
  next.clampWhenFinished=true;if(current)next.fadeIn(.3);else next.setEffectiveWeight(1);
  next.play();current=next;stats.pose=name;poseSince=activeTime;
 }
 const interaction={language:'en',title:'Mugi · station cat',proximity:true,reach:2.5,cooldownMs:700,
  // Sight the cat at head height just beyond the shared seat collider.
  focus:{x:group.position.x,y:group.position.y+.24,z:group.position.z-.29,halfWidth:.19,halfHeight:.27},
  get prompt(){return phase==='watching'?(familiar?'Say hello again to Mugi':'Offer your hand to Mugi'):phase==='greeting'?(familiar?'Gently stroke your familiar friend':'Gently stroke Mugi'):'Say hello to Mugi';},
  directAction(){
   if(disposed||!loaded||blocked||!withinZenInteractionReach(camera,group))return 'Mugi watches the platform.';
   if(phase==='watching'){phase='greeting';started=activeTime;pose('greet');nextStretch=activeTime+20;return familiar?'Mugi remembers your hand and leans close for another quiet hello.':'You offer your hand. Mugi leans forward to sniff.';}
   if(phase==='greeting'&&activeTime-started<.8)return 'Let Mugi come to you.';
   if(phase==='purring'&&activeTime-started<.8)return 'Mugi is still enjoying that gentle stroke.';
   const recognized=familiar;phase='purring';started=activeTime;pose('pet');nextStretch=activeTime+22;if(!recorded){recorded=true;onAction({type:'cat',site:'station',completed:true});}familiar=true;
   onAction({type:'cat.pet',site:'station',completed:true});
   return recognized?'A familiar stroke. Mugi settles beside you and purrs.':'A gentle stroke. Mugi relaxes and purrs.';
  }};
 function releaseModel(){
  mixer?.stopAllAction();if(modelRoot)mixer?.uncacheRoot(modelRoot);mixer=null;actions=null;current=null;
  for(const s of skeletons)s.dispose();for(const t of textures)t.dispose();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
  skeletons.clear();textures.clear();geometries.clear();materials.clear();
 }
 const ready=(async()=>{
  const asset=await loadAsset();
  const model=asset?.scene;if(!model)throw new Error('Cat asset has no scene');
  model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;geometries.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);const list=Array.isArray(o.material)?o.material:[o.material];for(const material of list){if(!material)continue;materials.add(material);for(const value of Object.values(material))if(value?.isTexture)textures.add(value);}stats.batches++;stats.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  if(disposed){releaseModel();return;}
  head=model.getObjectByName('Mugi_head_gaze');const body=model.getObjectByName('Mugi_body');
  const clips=['idle','groom','greet','pet'].map(name=>asset.animations?.find(clip=>clip.name===`Mugi_${name}`));
  if(!head?.isBone||!body?.isSkinnedMesh||clips.some(clip=>!clip))throw new Error('Cat asset is missing its authored rig or clips');
  modelRoot=model;mixer=new THREE.AnimationMixer(model);actions=Object.fromEntries(clips.map(clip=>[clip.name.slice(5),mixer.clipAction(clip)]));pose('idle');mixer.update(0);model.updateMatrixWorld(true);
  body.computeBoundingSphere();body.boundingSphere.radius+=.045;
  group.add(model);group.userData.interactable=interaction;assembly.root.add(group);assembly.legacy.interactables.push(group);group.updateMatrixWorld(true);loaded=true;
  stats.cats=1;stats.loadedModels=1;stats.materials=materials.size;stats.textures=textures.size;stats.bones=body.skeleton.bones.length;stats.clips=clips.length;
 })().catch(error=>{releaseModel();stats.loadError=error?.message??String(error);});
 return {group,interactionRoots:roots,stats,ready,update(dt,_now,{blocked:hold=false}={}){
  if(disposed)return;blocked=hold;if(!loaded)return;
  const distance=camera.position.distanceToSquared(group.position);group.visible=distance<3600;if(!group.visible||hold)return;
  const step=Number.isFinite(dt)?Math.min(Math.max(dt,0),.1):0;activeTime+=step;
  if(phase==='greeting'&&activeTime-started>15)phase='watching';
  if(phase==='purring'&&activeTime-started>=6){phase='watching';pose('idle');}
  if((stats.pose==='groom'||stats.pose==='greet')&&activeTime-poseSince>=current.getClip().duration-.3){pose('idle');nextStretch=activeTime+25;}
  if(phase==='watching'&&stats.pose==='idle'&&activeTime>=nextStretch)pose('groom');
  mixer.update(step);
  // The visitor looks down from standing height. Aim from the neck
  // joint, not the seat origin, without disturbing the authored paw reach.
  const dx=group.position.x-camera.position.x,dz=group.position.z-.129-camera.position.z;
  const dy=camera.position.y-group.position.y-.238;
  const front=dz>0&&Math.abs(dy)<1.78&&distance<(familiar?16:8.4);
  const awake=front&&stats.pose!=='groom',age=activeTime-started;
  const yaw=awake?THREE.MathUtils.clamp(Math.atan2(dx,dz),-.18,.18):0;
  const target=awake?THREE.MathUtils.clamp(Math.atan2(dy,Math.hypot(dx,dz)),0,.73):0;
  const greeting=phase==='greeting',relaxed=phase==='purring';
  const attention=greeting?1:relaxed?.71:familiar?.79:.62;
  // A brief cock of the head as the visitor offers a hand, then the
  // original sniff. Petting settles the chin and softens the head tilt.
  const curiosity=awake&&greeting?Math.sin(Math.PI*Math.min(1,age/2.35))**2:0;
  const tilt=(dx<0?-1:1)*curiosity*.14;
  gazeYaw=THREE.MathUtils.damp(gazeYaw,yaw,3.7,step);
  gazePitch=THREE.MathUtils.damp(gazePitch,target*attention,4.7,step);
  earTilt=THREE.MathUtils.damp(earTilt,tilt,7,step);
  head.rotation.set(gazePitch,gazeYaw,earTilt,'YXZ');
 },dispose(){if(disposed)return;disposed=true;unwatch?.();unsubscribe?.();loaded=false;const index=assembly.legacy.interactables.indexOf(group);if(index>=0)assembly.legacy.interactables.splice(index,1);delete group.userData.interactable;group.removeFromParent();releaseModel();}};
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
