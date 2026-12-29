import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AnimationMixer,Group,Ray,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepareVisitorTemplate} from './visitor-appearance.mjs';
import {dressVisitor,visitorFiles,visitorAssetURL} from './visitor-wardrobe.mjs';
import {bindFace,animateFace,bindPersonPresence,directGlance,observePasserby} from './person-presence.mjs';
import {bindVisitorRig,resetVisitorRig,captureVisitorPose} from './visitor-rig.mjs';
import {animateAki} from './zen-story-people-motion.mjs';

async function portrait(name,armFactor=.85){
 const url=new URL(visitorAssetURL(name),import.meta.url);
 const b=readFileSync(url);
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 assert.equal(source.animations[0].tracks.length,69);
 return prepareVisitorTemplate(source,{armFactor});
}

for(const name of visitorFiles)test(name+' lids cover the catchlights without squeezing the iris',async()=>{
 const asset=await portrait(name),model=asset.scene,face=bindFace(model);
 assert.equal(face.pupils.parent,face.eyes.parent);
 let skin;
 model.traverse(o=>{if(o.material?.name==='Skin')skin=o;});
 const {skinIndex,color}=skin.geometry.attributes,idx=skin.geometry.index;
 const iris=skin.skeleton.bones.indexOf(face.pupils),blink=skin.skeleton.bones.indexOf(face.eyes);
 const lids=[],glints=[];
 for(let i=0;i<color.count;i++)if(skinIndex.getX(i)===iris&&color.getX(i)>.98)glints.push(i);
 for(let i=0;i<idx.count;i+=3){
  const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];
  if(tri.some(v=>skinIndex.getX(v)===blink||skinIndex.getY(v)===blink))lids.push(tri);
 }
 assert.ok(glints.length>20&&lids.length>50);
 const ray=new Ray(new Vector3(),new Vector3(0,0,1)),point=new Vector3();
 function sample(){
  model.updateMatrixWorld(true);skin.skeleton.update();
  const at=i=>skin.getVertexPosition(i,new Vector3());
  const faces=lids.map(f=>f.map(at));
  return glints.map(i=>{
   const p=at(i);ray.origin.copy(p);
   return {p,covered:faces.some(([a,b,c])=>ray.intersectTriangle(a,b,c,false,point))};
  });
 }
 animateFace(face,0,0);
 const open=sample();
 assert.ok(open.every(v=>!v.covered));
 for(let i=0;i<360&&face.eyes.scale.y>.005;i++)animateFace(face,i/60,0);
 assert.ok(face.eyes.scale.y<.005);
 const closed=sample();
 assert.ok(closed.every((v,i)=>v.covered&&v.p.distanceTo(open[i].p)<1e-5));
 asset.dispose();
});

test('a turn carries the fringe without accumulating on top of its individual sweep',async()=>{
 const asset=await portrait('Casual_Female'),model=asset.scene,owned=new Set();
 dressVisitor(model,'ina',owned);
 const rig=bindPersonPresence(bindVisitorRig(model),model),fringe=model.getObjectByName('Fringe');
 const rest=fringe.rotation.z;
 for(let frame=0;frame<120;frame++)directGlance(rig,.22,.02);
 assert.ok(fringe.rotation.z>rest+.04&&fringe.rotation.z<rest+.06);
 directGlance(rig,0,0);
 assert.equal(fringe.rotation.z,rest);
 for(const part of owned)part.dispose();
 asset.dispose();
});

test('a close conversation keeps the gaze on a listener at different heights and beside the food window',async()=>{
 for(const site of ['aki','romon','yatai']){
  const vendor=site==='yatai',height=site==='aki'?1.76:1.65;
  const asset=await portrait('Casual_Male',vendor?1:.85),model=asset.scene,root=new Group(),materials=new Set();
  const scale=height/(asset.bounds.max.y-asset.bounds.min.y);
  model.scale.setScalar(scale);model.position.y=-asset.bounds.min.y*scale;root.add(model);
  const elder=dressVisitor(model,site,materials),face=bindFace(model);
  let motion,mixer,rig;
  if(site==='aki')motion=animateAki(root,model,asset.animations[0]);
  else{
   mixer=new AnimationMixer(model);mixer.clipAction(asset.animations[0]).play();mixer.update(0);
   rig=bindPersonPresence(bindVisitorRig(model),model);
  }
  const speaker={bones:rig,state:{x:0,y:0,z:0,yaw:0},elder,vendor,index:3,eyeHeight:height*.874};
  const camera={position:new Vector3()};
  const gaze=new Vector3(),eyes=new Vector3(),toward=new Vector3();
  for(const level of [1.53,1.71]){
   const yaw=motion?-2.06:vendor?-.51:0,d=vendor?1.65:1.08;
   camera.position.set(d*Math.sin(yaw),level,d*Math.cos(yaw));
   for(let i=0;i<360;i++){
    if(motion)motion.update(1/60,camera,'station',true);
    else{
     resetVisitorRig(rig);mixer.update(1/60);captureVisitorPose(rig);
     speaker.animationTime=mixer.time;
     observePasserby(speaker,camera.position,1/60,.5);
    }
    if(i<65)continue;
    face.pupils.getWorldDirection(gaze);face.eyes.getWorldPosition(eyes);
    toward.copy(camera.position).sub(eyes).normalize();
    const angle=toward.angleTo(gaze);
    assert.ok(angle<.16,site+' gaze deviation '+angle);
   }
  }
  motion?.dispose();mixer?.stopAllAction();mixer?.uncacheRoot(model);
  for(const m of materials)m.dispose();asset.dispose();
 }
});

test('the three rigs carry warm shade under the fringe, jaw and sleeves in their original color slots',async()=>{
 for(const name of visitorFiles){
  const asset=await portrait(name,1),surfaces={};
  asset.scene.traverse(o=>{if(o.isMesh)surfaces[o.material.name]=o;});
  const sample=(mesh,y,x=0)=>{
   const {position:p,color}=mesh.geometry.attributes;
   assert.ok(color.normalized&&color.array instanceof Uint8Array);
   for(let i=0;i<p.count;i++){
    if(Math.abs(p.getY(i)-y)<.001&&Math.abs(p.getX(i)-x)<.004&&p.getZ(i)>0){
     assert.equal(color.getW(i),1);return color.getY(i);
    }
   }
   assert.fail('missing profile sample at '+x+', '+y);
  };
  const skin=surfaces.Skin,top=surfaces.Shirt??surfaces.Clothes;
  const cheek=sample(skin,2.247),forehead=sample(skin,2.422),neck=sample(skin,2.024);
  for(const shade of [forehead,neck])assert.ok(shade>cheek*.25&&shade<cheek*.72);
  assert.ok(sample(top,1.69,.315)<sample(top,1.69)*.62);
  assert.equal(skin.material.map,null);
  asset.dispose();
 }
});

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
