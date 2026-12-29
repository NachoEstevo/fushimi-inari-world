import {receptionSource} from './visitor-models.mjs';
import {createArmReach} from './visitor-arm-reach.mjs';
import {bindFace,animateFace,focusEyes} from './person-presence.mjs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

// The desk is at 1.2575 m. Lift the plate clear of the black mat before
// crossing to the page, press at the seal, then leave the impression visible.
function moveStamp(position,t){
  const ease=THREE.MathUtils.smoothstep;
  const lift=ease(t,.035,.25)*(1-ease(t,.78,.965));
  const abovePaper=ease(t,.14,.374)*(1-ease(t,.653,.884));
  const contact=ease(t,.332,.462)*(1-ease(t,.583,.737));
  position.x=2.478-.228*abovePaper;
  position.y=1.2575+.116*lift-.0915*contact;
  position.z=12.005+.035*abovePaper-.024*Math.sin(Math.PI*abovePaper);
}

// Reuse the accepted CC0 character, with a private wardrobe/material instance.
// Two-bone reach keeps the moving handle under the palm throughout the action.
export function upgradeReceptionAttendant(person,root=person){
  let animate=null;
  receptionSource(root).then(asset=>{
    const model=clone(asset.scene),bounds=new THREE.Box3().setFromObject(model);
    const scale=1.85/bounds.getSize(new THREE.Vector3()).y;
    model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;
    model.traverse(o=>{if(o.isMesh){
      // This figure stays in the building independently of the walkers.
      // Its tailored hem and ivory clothes must never affect their template.
      o.geometry=o.geometry.clone();
      o.material=o.material.clone();
      if(o.material.name==='Clothes'){
        o.material.color.set('#eee9df');
        // The walking kimono flares at the shin. Tuck the front hem back
        // on this attendant's private mesh, behind the new counter panel.
        const p=o.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          const fullness=THREE.MathUtils.smoothstep(p.getY(i),.65,1.12);
          if(p.getZ(i)>0)p.setZ(i,p.getZ(i)*(.6+.4*fullness));
        }
      }
      if(o.material.name==='Band')o.material.color.set('#a92d31');
      o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    }});
    const bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o;});
    const face=bindFace(model);
    if(bones.Frames)bones.Frames.scale.setScalar(.0001);
    bones.Pin?.scale.setScalar(.0001);
    if(bones.Locks){
      bones.Locks.scale.set(.9,.78,.91);
      bones.Locks.position.y-=.137;
    }
    const limbs=['L','R'].map(side=>['UpperArm','LowerArm','Fist'].map(name=>bones[`${name}${side}`]??bones[`${name}.${side}`]));
    if(limbs.some(l=>l.some(b=>!b)))throw Error('Reception character is missing arm joints');
    const mixer=new THREE.AnimationMixer(model),sourceIdle=asset.animations[0];
    const initial=mixer.clipAction(sourceIdle);initial.play();mixer.update(0);
    const armPose=limbs.flat().map(bone=>({bone,position:bone.position.clone(),quaternion:bone.quaternion.clone(),scale:bone.scale.clone()}));
    const headRest=bones.Head?.quaternion.clone();
    initial.stop();mixer.uncacheAction(sourceIdle);
    const controlled=new Set(armPose.map(p=>p.bone.name)),bodyIdle=sourceIdle.clone();
    bodyIdle.tracks=bodyIdle.tracks.filter(track=>!controlled.has(THREE.PropertyBinding.parseTrackName(track.name).nodeName));
    mixer.clipAction(bodyIdle).play();
    // Keep the registered interaction root, replacing only its visual children.
    const geometries=new Set(),materials=new Set();
    person.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
    for(const geometry of geometries)geometry.dispose();
    for(const material of materials)material.dispose();
    person.clear();person.add(model);person.position.z-=.38;person.name='Reception attendant · Quaternius';
    delete person.userData.attendantRig;
    let previous=null;
    const reach=createArmReach(),target=new THREE.Vector3(),right=new THREE.Vector3();
    const relative=new THREE.Quaternion(),parentRotation=new THREE.Quaternion();
    const handRotation=new THREE.Quaternion(),forward=new THREE.Quaternion();
    const palm=limbs.map((_,i)=>new THREE.Quaternion().setFromEuler(
      new THREE.Euler(i===0?.025:.23,i===0?-.06:.09,i===0?1.39:-1.38)
    ));
    animate=(now,t,stamp)=>{
      const press=Math.sin(Math.PI*t);
      moveStamp(stamp.position,t);
      // AnimationMixer skips unchanged track values. Never use last frame's IK
      // pose as input: that accumulates the wrist's quarter-turn every frame.
      // Arms belong exclusively to the reach solver; Idle owns the remaining rig.
      for(const pose of armPose){
        pose.bone.position.copy(pose.position);pose.bone.quaternion.copy(pose.quaternion);pose.bone.scale.copy(pose.scale);
      }
      mixer.update(previous===null?0:Math.min(.05,(now-previous)/1000));previous=now;
      animateFace(face,mixer.time,3,.28+press*.4);
      focusEyes(face,(stamp.position.x-2.2)*press*.22,press*.024);
      if(bones.Head){
        // Follow the stamp down, then look up as the hand lifts.
        bones.Head.quaternion.copy(headRest);
        bones.Head.rotateY((stamp.position.x-2.2)*press*.94);
        bones.Head.rotateX(.034+press*.31);
      }
      person.updateWorldMatrix(true,true);
      limbs.forEach(([upper,lower,hand],i)=>{
        hand.getWorldQuaternion(handRotation);
        person.getWorldQuaternion(parentRotation);right.set(1,0,0).applyQuaternion(parentRotation);
        forward.setFromAxisAngle(right,-Math.PI/2);handRotation.premultiply(forward);
        relative.copy(parentRotation).multiply(palm[i]).multiply(parentRotation.invert());
        handRotation.premultiply(relative);
        // The stamp and the page share the desk's coordinate frame. The
        // hands stay registered even when the attendant leans forwards.
        if(i===0)target.set(stamp.position.x+.013,stamp.position.y+.142,stamp.position.z-.071);
        else target.set(2.061,1.337,11.902);
        stamp.parent.localToWorld(target);
        reach(upper,lower,hand,target,right,i===0 ? .47 : -.6,handRotation);
        hand.scale.setScalar(.84);
      });
    };
    person.userData.importedAttendant=true;
  }).catch(error=>console.warn('Reception character unavailable; retaining existing attendant',error));
  return (now,t,stamp)=>{if(!animate)return false;animate(now,t,stamp);return true;};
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
