import * as THREE from 'three/webgpu';
import {normalViewGeometry,attribute,texture,uniform} from 'three/tsl';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {cherry} from './kyoto-maruyama-access.mjs';

// Second-generation Gion shidarezakura. The park gives a height of 12 m,
// a trunk girth of 2.8 m and branch spread of 10 m. Its first upright
// leaders divide into low fans and tall, asymmetrical, trailing sprays.
// https://kyoto-maruyama-park.jp/
export function shidarePlan(grade){
 const [x,z]=cherry,y=grade(x,z);
 const wood=[],crowns=[],trails=[];
 const at=(u,h,v)=>[x+u,y+h,z+v];
 function limb(a,b,r,tip){
  wood.push([a,b,r,tip]);
  return b;
 }
 let seed=29145;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const r=2.8/(2*Math.PI);
 const foot=at(0,-.05,0),fork=limb(foot,at(-.153,1.732,.128),r*1.26,r*.911);
 const knot=limb(fork,at(.213,2.581,.37),r*.91,.344);
 const shoulder=limb(knot,at(.253,4.042,.001),.325,.258);
 const mid=limb(shoulder,at(-.212,5.737,-.398),.277,.173);
 const peak=limb(mid,at(-.714,7.816,-.651),.181,.117);
 const high=limb(peak,at(-.512,9.531,-.369),.143,.077);
 for(let j=0;j<10;j++){
  const t=j*2.39996,dx=Math.cos(t),dz=Math.sin(t);
  limb(at(.333*dx,.364,.334*dz),at(1.17*dx,.019,1.03*dz),.147,.042);
 }
 for(let j=0;j<22;j++){
  const pole=[knot,shoulder,mid,peak,high][Math.min(4,Math.floor(j/5))];
  const a=j*2.39996-.275,h=4.601+j*.2639+rand()*.712;
  const length=(.833+.161*rand())*(j<13?4.913:4.5-(j-13)*.34);
  const radius=.152-.0038*j;
  const off=(t,q,bend=0)=>at(t*length*Math.cos(a+bend),q,t*length*Math.sin(a+bend));
  const elbow=limb(pole,off(.351,h-1.199,.124-rand()*.287),radius,radius*.691);
  const hand=limb(elbow,off(.681,h-.382,-.106),radius*.753,radius*.43);
  const end=limb(hand,off(1,h-.423),radius*.519,.022);
  crowns.push([hand[0],hand[1]+.178,hand[2],1.075,.696]);
  for(let i=0;i<5;i++){
   const t=.872+.19*rand(),rot=(i-2)*.172;
   const tip=off(t,h-.112+rand()*.922,rot);
   limb(i===2?end:hand,tip,.044,.009);
   crowns.push([tip[0],tip[1]-.173,tip[2],.725+.312*rand(),.581+.265*rand()]);
   const length=Math.min(3.97,1.649+rand()*2.282,h-.69);
   trails.push({tip,angle:a+rot-.423+rand()*.846,length,phase:rand()*6.28});
  }
 }
 return {wood,crowns,trails};
}

export function trunk(p,plan,tree,full){
 // Rings taper on each branch instead of intersecting full-width poles.
 for(const [a,b,r,t] of tree.wood){
  if(!full&&r<.057)continue;
  const n=r>.186?9:r>.078?6:4;
  const axis=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).normalize();
  const e=Math.abs(axis.y)>.966?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
  const v=new THREE.Vector3().crossVectors(axis,e).normalize();e.crossVectors(v,axis).normalize();
  const ring=(i,pt,w,f)=>{
   const a=i*2*Math.PI/n,s=Math.sin(a)*w,c=Math.cos(a)*w;
   return [pt[0]+v.x*c+e.x*s+axis.x*f,pt[1]+v.y*c+e.y*s+axis.y*f,pt[2]+v.z*c+e.z*s+axis.z*f];
  };
  for(let i=0;i<n;i++)p.quad(ring(i,a,r,-.51*r),ring(i+1,a,r,-.51*r),
   ring(i+1,b,t,t*.615),ring(i,b,t,t*.615),i%3?'#715548':'#564239','grain',.743,1);
 }
 const fence=plan.areas.get(479716147);
 for(let j=0;j<fence.length;j++){
  const [x,z]=fence[j],[u,w]=fence[(j+1)%fence.length];
  const a=plan.grade(x,z),b=plan.grade(u,w);
  p.beam([x,a-.104,z],[x,a+.883,z],.061,'#896843',5);
  for(const h of [.392,.746])p.beam([x,a+h,z],[u,b+h,w],.041,'#c19255');
  if(full)p.beam([x,a+.714,z],[x,a+.792,z],.086,'#44362c',5,true);
 }
}

function droopingTwigs(){
 const w=128,h=256,data=new Uint8Array(w*h*4);
 let seed=37202;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function dab(x,y,r,k){
  for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++){
   if(i>=w-1||i<1||j>=h-1||j<1||(x-i)**2+(y-j)**2>r*r)continue;
   const o=(j*w+i)*4;data[o]=data[o+1]=data[o+2]=k;data[o+3]=255;
  }
 }
 for(let j=0;j<6;j++){
  const top=11+rand()*41,length=124+rand()*100;
  for(let i=0;i<length;i++){
   const t=i/length,y=249-top-i;
   const x=64+(j-2.5)*16.1+3.7*Math.cos(t*7+j);
   dab(x,y,.95,88);
   if(i%11||i<3)continue;
   const u=x+16*(rand()-.5),v=y-3-10*rand(),k=123+117*rand();
   for(let f=0;f<9;f++){
    const a=f*2.39996,d=rand()*7.4;
    dab(u+d*Math.cos(a),v+d*Math.sin(a),2.18+rand()*2.14,Math.min(255,k+35*rand()));
   }
  }
 }
 const map=new THREE.DataTexture(data,w,h);
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
 map.needsUpdate=true;return map;
}

export function flowerCurtain(root,tree){
 const pos=[],uv=[],idx=[],colors=[];
 for(const {tip,angle,length,phase} of tree.trails){
  const [x,y,z]=tip;
  for(let j=0;j<=4;j++){
   const b=pos.length/3,t=j/4,lean=.216*Math.sin(t*1.611)+.038*Math.cos(phase+6*t);
   const c=Math.cos(angle),s=Math.sin(angle),r=(.477-.176*t)*(.837+.151*Math.cos(phase));
   for(const k of [-1,1]){
    pos.push(x+c*lean-k*s*r,y-length*t,z+s*lean+k*c*r);
    uv.push(k===1?1:0,1-t);colors.push(1,1,1);
   }
   if(j)idx.push(b-2,b-1,b,b-1,b+1,b);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const map=droopingTwigs(),light=uniform(new THREE.Color());
 const material=new THREE.MeshLambertNodeMaterial({map,alphaTest:.412,side:THREE.DoubleSide,vertexColors:true});
 material.normalNode=normalViewGeometry;
 material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(light);
 const mesh=new THREE.Mesh(geo,material);mesh.name='Kyoto · shidare trailing blossoms';
 root.add(mesh);
 return {mesh,
  setLight(value){light.value.setRGB(.19+.411*value,.176+.329*value,.173+.297*value);},
  season(mode){
   const {color,position}=geo.attributes;
   for(let j=0;j<color.count;j++){
    const val=.5+.5*Math.sin(position.getX(j)*7.741+position.getY(j)*1.527);
    if(mode==='autumn')color.setXYZ(j,.941,.199+.243*val,.034);
    else color.setXYZ(j,1.271,.681+.412*val,.799+.316*val);
   }
   color.needsUpdate=true;
  },
  dispose(){material.dispose();map.dispose();}
 };
}
export function cherryCrown(root,tree,grade,full){
 const clusters=full?tree.crowns:tree.crowns.filter((_,i)=>i%3===0);
 const grove=buildNorthGardens({gardens:[{kind:'cherry',s:7811,clusters,x:cherry[0],z:cherry[1]}],ground:grade});
 root.add(grove.group);
 const mesh=grove.group.children[0];mesh.name='Kyoto · Gion shidarezakura';
 mesh.receiveShadow=mesh.matrixAutoUpdate=false;
 const material=mesh.material.clone(),glow=uniform(new THREE.Color());
 material.normalNode=normalViewGeometry;
 material.emissiveNode=texture(material.map).rgb.mul(attribute('color','vec3')).mul(glow);
 mesh.material=material;
 const {color,position}=mesh.geometry.attributes;
 const base=Float32Array.from({length:color.count},(_,j)=>Math.min(1.28,.345+color.getY(j)*1.657));
 function season(mode){
  for(let j=0;j<color.count;j++){
   const q=base[j],s=.5+.5*Math.cos(position.getZ(j)*2.391+position.getX(j)*.731);
   if(mode==='autumn')color.setXYZ(j,q*1.279,q*(.219+.363*s),.071*q);
   else color.setXYZ(j,q*1.492,q*(.838+.372*s),q*(.961+.269*s));
  }
  color.needsUpdate=true;
 }
 return {mesh:grove.group,season,
  setLight(value){glow.value.setRGB(.051+.48*value,.041+.37*value,.032+.297*value);},
  dispose(){material.dispose();grove.dispose();}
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
