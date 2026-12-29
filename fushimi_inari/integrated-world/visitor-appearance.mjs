import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

const CLOTH=new Set(['Shirt','Pants','Cardigan','Tee','Clothes','Band','Belt']);
const ARM=/^(UpperArm|LowerArm|Fist)[LR]$/;
const SEGMENT=/^(UpperArm|LowerArm)[LR]$/;
const LENGTH=/^(LowerArm|Fist)[LR]$/;

// One caller-owned atlas serves every garment/template. Neutral modulation
// preserves the authored palette while revealing broad yarn/fold variation.
export function createVisitorClothTexture(){
 const size=128,data=new Uint8Array(size*size*4);let mean=0;
 const hash=(x,y)=>{let n=Math.imul((x&127)+31,374761393)^Math.imul((y&127)+71,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
 const noise=(u,v)=>{
  const cells=4,x=u*cells,y=v*cells,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),sample=(a,b)=>hash((a+cells)%cells,(b+cells)%cells);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(sample(ix,iy),sample(ix+1,iy),sx),THREE.MathUtils.lerp(sample(ix,iy+1),sample(ix+1,iy+1),sx),sy);
 };
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const macro=(noise(x/size,y/size)-.5)*.036;
  const weave=Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2)*.009;
  const shade=.90+macro+weave+(hash(x,y)-.5)*.009,v=Math.round(shade*255),i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
  mean+=Math.pow((v/255+.055)/1.055,2.4);
 }
 const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 texture.name='Shared visitor woven cloth';texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=true;
 texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.anisotropy=4;
 texture.userData={meanLinear:mean/(size*size)};texture.needsUpdate=true;return texture;
}

// Work in the three shared portraits' rest coordinates before instancing.
// Use the existing linear vertex colours, keeping eye ink, teeth, pins and
// brows untouched. The face and the cloth still use their original shaders.
function shadePortrait(geometry,bones,material){
 const {color,position,skinIndex}=geometry.attributes;
 if(!color)return;
 const ramp=THREE.MathUtils.smoothstep;
 for(let i=0;i<position.count;i++){
  const bone=bones[skinIndex.getX(i)].name;
  const x=Math.abs(position.getX(i)),y=position.getY(i),z=position.getZ(i);
  let r=color.getX(i),g=color.getY(i),b=color.getZ(i);
  if(material==='Skin'){
   if(bone!=='Face'||z<.05||r<.32)continue;
   const cheek=Math.exp(-(((x-.119)/.064)**2+((y-2.254)/.045)**2));
   const hairline=ramp(y,2.34,2.43)*(.13+.12*ramp(x,.09,.2));
   const side=ramp(x,.145,.235);
   // The bridge projects just beyond the cheek surface. Keep a narrow
   // highlight above its tip and a warm shadow on the underside.
   const nose=ramp(z,.221,.235)*(1-ramp(x,.013,.026));
   const ridge=nose*(.38*ramp(y,2.23,2.254)-.18);
   const light=1.05+ridge-hairline-.12*side;
   r*=light+cheek*.16;
   g*=light-.026-cheek*.19-side*.09-.064*nose;
   b*=light-.036-cheek*.079-side*.053+hairline*.22;
  }else if(material==='Hair'){
   // Soft lighter band across the curved locks, broken at the parting.
   const fall=y+Math.sin(position.getX(i)*23+z*7)*.022;
   const sheen=Math.exp(-(((fall-2.54)/.05)**2));
   const value=.76+.23*ramp(y,2.1,2.46)+.24*sheen;
   r*=value+.09*sheen;g*=value+.057*sheen;b*=value+.11*sheen;
  }else{
   if(bone!=='Torso'&&bone!=='Abdomen'&&bone!=='Hips')continue;
   const underChin=(1-ramp(x,.044,.247))*ramp(y,1.79,2.03);
   const seam=ramp(x,.18,.31)*ramp(y,1.33,1.6)*(1-ramp(y,1.78,1.91));
   // A lit shoulder rounds into the darker fold below the sleeve.
   const shoulder=ramp(x,.12,.26)*ramp(y,1.74,1.92);
   const occlusion=.27*underChin+.24*seam-.12*shoulder;
   r*=1-occlusion;g*=1-.94*occlusion;b*=1-.79*occlusion;
  }
  color.setXYZ(i,Math.min(1,r),Math.min(1,g),Math.min(1,b));
 }
}

// Prepare once before SkeletonUtils clones the pedestrian instances. Preserve
// shoulders and hand size; shorten only the upper/forearm lengths in bind space
// and in all exported position tracks. No correction runs in the frame loop.
export function prepareVisitorTemplate(asset,{clothTexture,armFactor=.85}={}){
 const scene=clone(asset.scene),animations=asset.animations.map(clip=>clip.clone());
 const ownedGeometries=new Set(),ownedMaterials=new Map(),skeletons=new Set();
 const ownTexture=!clothTexture;if(!clothTexture)clothTexture=createVisitorClothTexture();
 scene.updateMatrixWorld(true);
 const previousWorld=new Map();scene.traverse(o=>{if(o.isBone)previousWorld.set(o,o.matrixWorld.clone());});
 scene.traverse(o=>{if(o.isBone&&LENGTH.test(o.name))o.position.multiplyScalar(armFactor);});
 scene.updateMatrixWorld(true);
 for(const clip of animations)for(const track of clip.tracks){
  const match=track.name.match(/^([^.]+)\.position$/);
  if(match&&LENGTH.test(match[1]))for(let i=0;i<track.values.length;i++)track.values[i]*=armFactor;
 }
 const vector=new THREE.Vector3(),point=new THREE.Vector3(),sum=new THREE.Vector3();
 scene.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const original=mesh.geometry,weights=original.attributes.skinWeight,indices=original.attributes.skinIndex;
  const apparel=CLOTH.has(mesh.material.name),bones=mesh.skeleton.bones;
  let firstArm=-1;
  if(armFactor!==1)for(let i=0;i<indices.count&&firstArm<0;i++){
   for(let j=0;j<4;j++)if(weights.getComponent(i,j)>0&&ARM.test(bones[indices.getComponent(i,j)].name)){
    firstArm=i;break;
   }
  }
  const portrait=mesh.material.name==='Hair'||mesh.material.name==='Skin';
  if(apparel||portrait||firstArm>=0){
   const geometry=original.clone(),position=geometry.attributes.position;
   if(firstArm>=0){
    const transforms=bones.map(bone=>{
     const compression=SEGMENT.test(bone.name)?new THREE.Matrix4().makeScale(1,armFactor,1):new THREE.Matrix4();
     return new THREE.Matrix4().copy(mesh.bindMatrixInverse).multiply(bone.matrixWorld).multiply(compression)
      .multiply(new THREE.Matrix4().copy(previousWorld.get(bone)).invert()).multiply(mesh.bindMatrix);
    });
    for(let i=firstArm;i<position.count;i++){
     vector.fromBufferAttribute(position,i);sum.set(0,0,0);
     for(let j=0;j<4;j++){const weight=weights.getComponent(i,j);if(weight)sum.addScaledVector(point.copy(vector).applyMatrix4(transforms[indices.getComponent(i,j)]),weight);}
     position.setXYZ(i,sum.x,sum.y,sum.z);
    }
    position.needsUpdate=true;geometry.computeVertexNormals();
    // The Skin batch starts with the face and ends with the hands.
    // Preserve the continuous shading across lids and cheeks. Those
    // vertices never moved and the exporter authored their normals.
    if(mesh.material.name==='Skin'&&firstArm>0){
     const normal=geometry.attributes.normal,source=original.attributes.normal;
     for(let i=0;i<firstArm;i++)normal.copyAt(i,source,i);
    }
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
   }
   if(apparel){
    const normal=geometry.attributes.normal,uv=new Float32Array(position.count*2);
    // The bib follows the chest while the shirt's waist follows the hips.
    // Tuck in the counter uniform where the two folds meet on a deep lean.
    const uniform=armFactor===1&&mesh.material.name==='Tee';
    for(let i=0;i<position.count;i++){
     const y=position.getY(i);
     if(uniform&&y>1.03&&y<1.64&&position.getZ(i)>0){
      const tuck=THREE.MathUtils.smoothstep(y,1.03,1.28)*(1-THREE.MathUtils.smoothstep(y,1.33,1.64));
      position.setZ(i,position.getZ(i)*(1-.36*tuck));
     }
     uv[i*2]=(Math.abs(normal.getX(i))>Math.abs(normal.getZ(i))?position.getZ(i):position.getX(i))/.128;
     uv[i*2+1]=y/.128;
    }
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   }
   if(apparel||portrait)shadePortrait(geometry,bones,mesh.material.name);
   mesh.geometry=geometry;ownedGeometries.add(geometry);
  }
  skeletons.add(mesh.skeleton);
  if(apparel){
   if(!ownedMaterials.has(mesh.material)){
    const material=mesh.material.clone();material.map=clothTexture;material.roughnessMap=clothTexture;material.bumpMap=clothTexture;
    material.color.multiplyScalar(1/clothTexture.userData.meanLinear);
    material.metalness=0;material.roughness=material.name==='Clothes'||material.name==='Band'?.94:1;
    material.bumpScale=material.name==='Belt'?.00008:.0003;
    material.userData={...material.userData,visitorCloth:true};ownedMaterials.set(mesh.material,material);
   }
   mesh.material=ownedMaterials.get(mesh.material);
  }
 });
 // SkeletonUtils shares the inverse array with the loaded source. Detach it
 // before calculateInverses clears/repopulates that array in Three.
 for(const skeleton of skeletons){skeleton.boneInverses=[];skeleton.calculateInverses();}
 let disposed=false;
 const bounds=new THREE.Box3().setFromObject(scene);
 return {scene,animations,bounds,stats:{armFactor:armFactor,geometries:ownedGeometries.size,clothMaterials:ownedMaterials.size,textures:1},
  dispose(){if(disposed)return;disposed=true;for(const geometry of ownedGeometries)geometry.dispose();for(const material of ownedMaterials.values())material.dispose();for(const skeleton of skeletons)skeleton.dispose();if(ownTexture)clothTexture.dispose();}};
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
