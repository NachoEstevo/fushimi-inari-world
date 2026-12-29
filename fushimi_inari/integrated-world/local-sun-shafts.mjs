import * as THREE from 'three/webgpu';
import {uv,float,uniform,exp,sin,smoothstep,positionWorld,cameraPosition,normalWorldGeometry,instancedBufferAttribute,varying} from 'three/tsl';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createShaftVolumeNodes} from './sun-shaft-volume-nodes.mjs';
import {SUN_DIRECTIONS} from './atmosphere-profile.mjs';

// Art-directed local haze, not raymarched volumetric light. Known roof boxes
// reject whole ribbons; normal depth testing lets solid torii occlude the rest.
export function chooseShaftSites({routes=[],canopies=[],ground,maxSites=64}={}){
 const sites=[],limit=Math.min(64,Math.max(0,Math.floor(maxSites))),pools=[];
 const [sx,sy,sz]=SUN_DIRECTIONS.day;
 for(const route of routes){
  const candidates=[];
  let spacing=20;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],p=route[i],dx=p[0]-a[0],dz=p[2]-a[2],step=Math.hypot(dx,dz);
   spacing+=step;if(spacing<12||step<1e-6)continue;
   const x=p[0]-dz/step*1.2,z=p[2]+dx/step*1.2,y=ground(x,z);
   if(!Number.isFinite(y)||Math.abs(y-p[1])>3)continue;
   // Aim at a trail-side landing, then locate its source inside an actual
   // up-sun crown. A vertical source above the path misses it by 10–15 metres.
   const crown=canopies.find(b=>{
    const top=Math.min(y+18,b.max.y),rise=top-y-.15,px=x+sx/sy*rise,pz=z+sz/sy*rise;
    return top>y+5&&top>=b.min.y&&px>b.min.x&&px<b.max.x&&pz>b.min.z&&pz<b.max.z;
   });
   if(!crown)continue;
   const topY=Math.min(y+18,crown.max.y),rise=topY-y-.15;
   candidates.push({point:[x,y+.15,z],source:[x+sx/sy*rise,topY,z+sz/sy*rise],topY,width:2.5+(candidates.length%3)*.4});spacing=0;
  }
  if(candidates.length)pools.push(candidates);
 }
 // Reserve coverage along every route before filling spare slots. The old
 // first-N policy exhausted the budget before the upper mountain was visited.
 const add=site=>{if(sites.length<limit&&!sites.some(s=>Math.hypot(s.point[0]-site.point[0],s.point[2]-site.point[2])<12))sites.push(site);};
 const quota=Math.floor(limit/Math.max(1,pools.length));
 for(const pool of pools)for(let i=0,n=Math.min(quota,pool.length);i<n;i++)add(pool[Math.floor((i+.5)*pool.length/n)]);
 for(let i=0;i<Math.max(0,...pools.map(p=>p.length))&&sites.length<limit;i++)for(const pool of pools)if(pool[i])add(pool[i]);
 return sites;
}

export function createLocalSunShafts({scene,sites=[],roofs=[],maxActive=8,audit=false,depthTexture,groundOpening=true}={}){
 const cap=Math.min(8,Math.max(1,Math.floor(maxActive)||8));
 const ribbon=new THREE.PlaneGeometry(1,1),positions=ribbon.attributes.position;
 // A slight widening away from the canopy is less rigid than a flat rectangle.
 for(let i=0;i<positions.count;i++)if(positions.getY(i)>0)positions.setX(i,positions.getX(i)*.45);
 positions.needsUpdate=true;
 const crossed=ribbon.clone().rotateY(Math.PI/2),geometry=depthTexture?new THREE.CylinderGeometry(.5,.5,1,12,1,false):mergeGeometries([ribbon,crossed]);
 ribbon.dispose();crossed.dispose();geometry.computeBoundingSphere();
 const phases=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);phases.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('shaftPhase',phases);
 const centerRadius=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),lengthPhase=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
 const volume=depthTexture?createShaftVolumeNodes({depthTexture,centerRadius,lengthPhase}):null;
 if(volume){geometry.setAttribute('shaftCenterRadius',centerRadius);geometry.setAttribute('shaftLengthPhase',lengthPhase);}
 const phase=varying(instancedBufferAttribute(phases)),time=volume?.time??uniform(0),sunAxis=volume?.axis??uniform(new THREE.Vector3());
 const tint=volume?.tint??uniform(new THREE.Color('#fff1cf')),strength=volume?.strength??uniform(.16),q=uv();
 const cross=q.x.sub(.5),distance=positionWorld.sub(cameraPosition).length();
 // Several uneven openings share one feathered ribbon and one draw. Avoid
 // evenly striped grain, which reads as a luminous sheet instead of haze.
 const bend=sin(q.y.mul(5.7)).mul(.025),u=cross.add(bend);
 // WGSL pow has an invalid domain for negative bases, even with exponent 2.
 const lobe=(center,falloff,weight)=>{const delta=u.sub(center);return exp(delta.mul(delta).mul(falloff)).mul(weight);};
 const profile=lobe(-.23,-240,.48).add(lobe(.02,-85,.76)).add(lobe(.28,-380,.4))
  .mul(float(1).sub(smoothstep(.32,.5,cross.abs())));
 const ends=smoothstep(0,.23,q.y).mul(float(1).sub(smoothstep(.48,.86,q.y)));
 // Slowly advected leaf openings change opacity, never the sun direction or
 // ribbon position. Broad overlapping bands keep the whole ray from pulsing
 // in unison; a stable canopy phase prevents patterns jumping between slots.
 const leafShade=sin(q.x.mul(17).add(q.y.mul(3.1)).add(phase).add(time.mul(.23)))
  .mul(sin(q.y.mul(6.7).sub(q.x.mul(9.3)).add(phase.mul(1.61)).sub(time.mul(.17)))).mul(.11).add(.89);
 const opening=sin(time.mul(.13).add(phase.mul(1.29)).add(q.y.mul(2.1))).mul(.08).add(.92);
 // Fixed crossed sheets have actual parallax. Their squared facing weights
 // sum to one around the sun axis, avoiding a bright cross when walking past.
 const viewDirection=cameraPosition.sub(positionWorld).div(distance.max(.001)),facing=normalWorldGeometry.dot(viewDirection),axial=sunAxis.dot(viewDirection);
 const angular=facing.mul(facing).div(float(1).sub(axial.mul(axial)).max(.15)).clamp(0,1);
 const fade=smoothstep(1.5,4,distance).mul(float(1).sub(smoothstep(28,48,distance)));
 const material=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,depthTest:true,
  side:volume?THREE.BackSide:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending,fog:!volume});
 material.depthTest=!volume;material.colorNode=tint;material.opacityNode=volume?.opacity??profile.mul(ends).mul(leafShade).mul(opening).mul(fade).mul(angular).mul(strength);
 const mesh=new THREE.InstancedMesh(geometry,material,cap);mesh.name='Local soft sun shafts · High';
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.visible=false;
 mesh.castShadow=false;mesh.receiveShadow=false;mesh.renderOrder=2;mesh.count=0;scene.add(mesh);
 const axis=sunAxis.value,right=new THREE.Vector3(),normal=new THREE.Vector3(),fallback=new THREE.Vector3(0,0,1),scale=new THREE.Vector3();
 const hit=new THREE.Vector3(),ray=new THREE.Ray(),expanded=new THREE.Box3();
 const entries=sites.slice(0,64).map(s=>{
  const seed=Math.sin(s.point[0]*.127+s.point[2]*.311+s.topY*.071)*43758.5453;
  return {...s,verifiedCrown:!!s.source,phase:Math.fround((seed-Math.floor(seed))*Math.PI*2),matrix:new THREE.Matrix4(),end:new THREE.Vector3(...s.point),source:s.source?new THREE.Vector3(...s.source):new THREE.Vector3(s.point[0],s.topY,s.point[2]),center:new THREE.Vector3(),length:0,blocked:false};
 });
 let pilot=null;
 const nearest=new Int16Array(cap),previousSites=new Int16Array(cap).fill(-1),slotVersions=new Int32Array(cap).fill(-1),distances=new Float64Array(cap);
 let mode='day',look='natural',quality='balanced',active=0,disposed=false,dirty=true,modeVersion=0,reducedMotion=false,lastSeconds=null,lastX,lastY,lastZ;
 let rain=0;
 function setRain(value){
  if((rain===1)!==(value===1))dirty=true;
  rain=value;shade();
 }
 function shade(){
  const painted=look==='aozora';
  tint.value.set(mode==='gold'?'#ffc18e':painted?'#fff8df':'#fff1cf');
  strength.value=(mode==='gold'?(painted?.1:.12):(painted?.12:.16))*(volume?.5:1)*(1-rain);
 }
 function setMode(next){
  if(disposed)return;dirty=true;modeVersion++;mode=Object.hasOwn(SUN_DIRECTIONS,next)?next:'day';axis.fromArray(SUN_DIRECTIONS[mode]).normalize();
  right.crossVectors(axis,fallback);if(right.lengthSq()<1e-8)right.crossVectors(axis,new THREE.Vector3(1,0,0));right.normalize();normal.crossVectors(right,axis).normalize();
  shade();
  for(const entry of entries){
   // Clip the ray from its canopy origin. Starting at the floor would turn
   // capped low-sun rays into eye-level streaks with no source above them.
   entry.length=Math.max(0,Math.min(24,(entry.topY-entry.point[1])/Math.max(.04,axis.y)));
   entry.end.copy(entry.source).addScaledVector(axis,-entry.length);
   entry.center.copy(entry.end).addScaledVector(axis,entry.length/2);entry.blocked=entry.length<3;
   scale.set(entry.width,entry.length,entry.width);entry.matrix.makeBasis(right,axis,normal).scale(scale).setPosition(entry.center);
   ray.set(entry.end,axis);
   for(const roof of roofs){
    expanded.copy(roof).expandByScalar(entry.width/2);
    if(expanded.containsPoint(entry.end)||(ray.intersectBox(expanded,hit)&&hit.distanceTo(entry.end)<=entry.length)){entry.blocked=true;break;}
   }
   entry.groundOpening=false;
  }
  // The first verified daylight opening on the selected routes is the whole
  // pilot. Keep its identity through changes of sun angle or camera position.
  if(groundOpening&&volume&&mode==='day'&&!pilot){
   pilot=entries.find(e=>e.verifiedCrown&&!e.blocked&&Math.abs(e.end.y-e.point[1])<.01);
  }
  if(pilot&&!pilot.blocked&&mode!=='night'&&Math.abs(pilot.end.y-pilot.point[1])<.01){
   pilot.groundOpening=true;
   // Cover steps and small grade changes below the analytical shaft cap.
   // Its actual center and length still describe the original volume.
   const extra=1.4,center=hit.copy(pilot.center).addScaledVector(axis,-extra/2);
   scale.set(pilot.width,pilot.length+extra,pilot.width);
   pilot.matrix.makeBasis(right,axis,normal).scale(scale).setPosition(center);
  }
 }
 setMode(mode);
 function update(camera,seconds=null){
  if(disposed)return;
  if(Number.isFinite(seconds)&&seconds>=0){
   const delta=lastSeconds===null?0:Math.min(.1,Math.max(0,seconds-lastSeconds));lastSeconds=seconds;
   // Track the clock even while disabled. A hidden tab or a quality change
   // resumes from the last visible pattern instead of jumping by minutes.
   if(mesh.visible&&quality==='high'&&mode!=='night'&&!reducedMotion&&delta>0)time.value+=delta;
  }
  // Only nearby-site selection depends on the visitor. Geometry remains in
  // its world frame; looking or walking around it cannot turn it into a decal.
  const {x,y,z}=camera.position;
  if(!dirty&&x===lastX&&y===lastY&&z===lastZ)return;
  lastX=x;lastY=y;lastZ=z;dirty=false;
  active=0;mesh.visible=false;mesh.count=0;
  if(rain===1||quality!=='high'||mode==='night'||(!Number.isFinite(camera.position.x)||!Number.isFinite(camera.position.y)||!Number.isFinite(camera.position.z)))return;
  nearest.fill(-1);distances.fill(Infinity);
  for(let i=0;i<entries.length;i++){
   const entry=entries[i],d=entry.center.distanceToSquared(camera.position);if(entry.blocked||d>(48+entry.length/2+entry.width)**2)continue;
   for(let j=0;j<cap;j++)if(d<distances[j]){for(let k=cap-1;k>j;k--){distances[k]=distances[k-1];nearest[k]=nearest[k-1];}distances[j]=d;nearest[j]=i;break;}
  }
  let phaseChanged=false,matrixChanged=false;
  for(const index of nearest){
   if(index<0)break;const entry=entries[index];
   if(slotVersions[active]!==modeVersion||previousSites[active]!==index){mesh.setMatrixAt(active,entry.matrix);previousSites[active]=index;slotVersions[active]=modeVersion;matrixChanged=true;if(volume){centerRadius.setXYZW(active,entry.center.x,entry.center.y,entry.center.z,entry.width/2);lengthPhase.setXYZ(active,entry.length/2,entry.phase,Number(entry.groundOpening));}}
   if(phases.getX(active)!==entry.phase){phases.setX(active,entry.phase);phaseChanged=true;}active++;
  }
  if(phaseChanged)phases.needsUpdate=true;
  mesh.count=active;mesh.visible=active>0;if(matrixChanged){mesh.instanceMatrix.needsUpdate=true;if(volume){centerRadius.needsUpdate=true;lengthPhase.needsUpdate=true;}}
 }
 return {mesh,setMode,setRain,setLook(value){if(disposed)return;look=value==='aozora'?'aozora':'natural';shade();},setReducedMotion(value){if(!disposed)reducedMotion=!!value;},setQuality(value){if(disposed)return;const next=value==='high'||value==='ultra'?'high':'balanced';if(next!==quality){quality=next;dirty=true;}},update,
  get stats(){return {quality,mode,look,strength:strength.value,sites:entries.length,blocked:entries.reduce((n,e)=>n+Number(e.blocked),0),...(audit?{animationSeconds:time.value,phaseBytes:phases.array.byteLength,matrixVersion:mesh.instanceMatrix.version,phaseVersion:phases.version,materialVersion:material.version,placement:entries.map(e=>({source:e.source.toArray(),end:e.end.toArray(),blocked:e.blocked,groundOpening:e.groundOpening}))}:{}),reducedMotion,gpuAnimated:mesh.visible&&!reducedMotion&&lastSeconds!==null,active,maxActive:cap,draws:mesh.visible?1:0,extraLights:0,textures:volume?1:0,renderTargets:volume?1:0,triangles:active*(volume?48:4),volumetric:!!volume,artistic:true};},
  dispose(){if(disposed)return;disposed=true;active=0;mesh.visible=false;scene.remove(mesh);geometry.dispose();material.dispose();mesh.dispose();}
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
