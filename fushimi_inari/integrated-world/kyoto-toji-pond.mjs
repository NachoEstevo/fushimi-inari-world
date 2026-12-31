import * as THREE from 'three/webgpu';
import {uniform,texture,positionWorld,cameraPosition,vec2,vec3,mix,smoothstep} from 'three/tsl';
import {faces} from './kyoto-shosei-terrain.mjs';
import {waterRipples} from './water-ripples.mjs';
import {storeys} from './kyoto-toji-pagoda.mjs';
import {hyotan} from './kyoto-toji-access.mjs';

// The water sees only a narrow part of the site. Store the actual roof
// silhouette in the left half of a texture and the local canopy in the
// right half. Project them from the moving eye without a render target.
function reflectedScene(forest){
 const sheet=globalThis.document?.createElement?.('canvas');
 if(!sheet?.getContext)return;
 sheet.width=sheet.height=512;
 const c=sheet.getContext('2d');
 if(!c)return;
 c.save();c.translate(128,503);c.scale(8,-8);
 c.fillStyle='#958775';c.fillRect(-8,0,16,1.3);
 c.fillStyle='#513831';c.fillRect(-4,1,8,35);
 c.fillStyle='#846141';c.fillRect(-.31,38,.62,17);
 for(let i=0;i<9;i++)c.fillRect(-.91,41.7+i*.966,1.82-i*.043,.3);
 for(const [y,r,h] of storeys){
  const width=r-3.88;
  c.fillStyle='#805538';c.fillRect(-width+1.1,y-4.91,width*2-2.2,4.61);
  c.fillStyle='#362926';c.fillRect(-width-1.34,y-1.76,width*2+2.68,1.7);
  c.fillRect(-width,y-4.35,width*2,.46);
  for(let x=-width;x<width;x+=2)c.fillRect(x,y-4.5,.35,3.78);
  const top=h>4?.78:width;
  c.fillStyle='#62636b';c.beginPath();c.moveTo(-r,y+.91);
  c.quadraticCurveTo(-width,y+1.2,-top,y+h);c.lineTo(top,y+h);
  c.quadraticCurveTo(width,y+1.2,r,y+.91);
  c.quadraticCurveTo(0,y-1.38,-r,y+.91);c.fill();
  c.fillStyle='#34271e';c.beginPath();c.moveTo(-r,y+.78);
  c.quadraticCurveTo(0,y-1.58,r,y+.78);c.lineTo(width,y-1.44);
  c.lineTo(-width,y-1.44);c.fill();
 }
 c.restore();
 for(let layer=0;layer<2;layer++)for(const {x,z,r,h,hue}of forest){
  if(x< -2246||x> -2154||z< -1576||z> -1426||layer&&h<4.3)continue;
  c.fillStyle='#'+hue.toString(16).padStart(6,'0');
  c.beginPath();c.ellipse(384+(x+2200)*2.4,layer*256+128+(z+1502)*1.44,2.8*r,1.8*r,0,0,2*Math.PI);c.fill();
 }
 const map=new THREE.CanvasTexture(sheet);
 map.name='Hyōtan · projected canopy and pagoda';
 map.colorSpace=THREE.SRGBColorSpace;map.flipY=false;
 return map;
}

function poolFinish(plan,forest,lake){
 const material=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,color:0x3f7772});
 const map=reflectedScene(forest);
 if(!map)return {material,setLight(){},dispose(){material.dispose();}};
 const t=lake?.userData?.waterAppearance?.uniforms?.uWaTime??uniform(0);
 const direct=uniform(new THREE.Color()),water=uniform(new THREE.Color()),storm=uniform(0);
 const field=waterRipples(),p=positionWorld.xz;
 const ripple=texture(field,p.mul(vec2(.15,.26)).add(t.mul(vec2(.018,.009))));
 const small=texture(field,p.yx.mul(vec2(.54,.33)).sub(t.mul(vec2(.017,.036))));
 const slope=ripple.rg.add(small.gr.mul(.46)).sub(.73).mul(storm.mul(.043).add(.017));
 const ray=positionWorld.sub(cameraPosition).normalize();
 const up=slope.y.sub(ray.y).max(.024);
 const reflected=ray.xz.add(slope);
 const {x,z}=plan.buildings.pagoda;
 const axis=vec2(x,z).sub(cameraPosition.xz).normalize();
 const along=vec2(x,z).sub(p).dot(axis).div(reflected.dot(axis).max(.075));
 const offset=p.add(reflected.mul(along)).sub(vec2(x,z));
 const across=offset.dot(vec2(axis.y,axis.x.negate())).div(axis.x.abs().add(axis.y.abs()).max(1));
 const stamp=texture(map,vec2(across.mul(8).add(128).clamp(1,253),along.mul(up).sub(.54).mul(-8).add(503).clamp(0,510)).div(512));
 const sky=vec3(.53,.732,.89).sub(up.mul(vec3(.3,.19,.15)));
 let scene=mix(sky,stamp.rgb,stamp.a.mul(smoothstep(.09,.27,reflected.dot(axis))));
 for(const h of [6.21,2.36]){
  const hit=p.add(reflected.mul(h).div(up)).add(vec2(2200,1502)).mul(vec2(2.4,1.44));
  const tree=texture(map,hit.clamp(-125,125).add(vec2(384,h>3?384:128)).div(512));
  scene=mix(scene,tree.rgb,tree.a.mul(.94));
 }
 const reflection=mix(scene,vec3(scene.dot(vec3(.2,.66,.14))),storm.mul(.57)).mul(direct);
 const fresnel=smoothstep(.03,.82,up).mul(-.61).add(.815);
 const glint=smoothstep(.76,.99,ripple.b.mul(.63).add(small.b.mul(.37))).mul(.097);
 const bed=water.mul(ripple.b.mul(.24).add(.83));
 material.colorNode=mix(bed,reflection,fresnel).add(direct.mul(glint));
 return {material,
  setLight(value,rain=0){
   const night=value>.8,gold=!night&&value>.3;
   direct.value.set(night?'#4b6282':gold?'#ffd0ad':'#d3e6f5');
   water.value.set(night?'#112937':gold?'#644f55':'#325f57');
   storm.value=rain;
  },
  dispose(){material.dispose();map.dispose();}
 };
}

export function hyotanPond(parent,plan,forest,lake){
 const positions=[];
 for(const ring of plan.pools)faces(ring,[],tri=>{for(const [x,z]of tri)positions.push(x,hyotan,z);});
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.computeBoundingSphere();
 const finish=poolFinish(plan,forest,lake);
 const mesh=new THREE.Mesh(geometry,finish.material);
 mesh.name='Tō-ji · Hyōtan Pond';mesh.matrixAutoUpdate=false;
 parent.add(mesh);
 return finish;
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
