import * as THREE from 'three';
import {attribute,cameraPosition,mix,positionGeometry,smoothstep,texture,uniform,varying,vec4} from 'three/tsl';
import {heightAt} from '../geography/geo-core.mjs';

// Eight cross-sections of the terrain preserve the elevation and parallax
// of the wooded ridge behind JR without extending the world's draw range.
// The basin and eastern ridge share one isolated target at different sites.
const slices=[1550,1180,1010,820,645,458,315,222];
const clamp=v=>Math.max(0,Math.min(1,v));
export function ridgeProfiles(terrain){
 const pos=[],indices=[],uv=[],shade=[];
 const north=terrain.zmin,south=north+(terrain.rows-1)*terrain.step;
 if(terrain.xmin>200||terrain.xmin+(terrain.cols-1)*terrain.step<1560||south-north<1000)return null;
 for(const x of slices){
  let first=true;
  for(let z=north;z<=south;z+=10){
   const y=heightAt(terrain,x,z),prev=heightAt(terrain,x-18,z);
   const aspect=clamp(.51+(y-prev)*.047);
   const forest=clamp((y-48)/18);
   const crest=y+forest*(11.15+1.47*Math.sin(z*.327+x)+.93*Math.sin(x-z*.121));
   const n=pos.length/3;
   // Fade the cut sides of the DEM and the low-lying valley ends.
   const edge=clamp(Math.min(z-north,south-z)/201)*forest;
   const air=clamp((x-196)/1496);
   for(const h of [0,1]){
    pos.push(x,Math.max(19,crest-105)*(1-h)+crest*h,z);
    uv.push(z/237+x*.118,h);
    shade.push(air,.659+.559*aspect,edge);
   }
   if(!first)indices.push(n-2,n-1,n,n,n-1,n+1);
   first=false;
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setAttribute('ridge',new THREE.Float32BufferAttribute(shade,3));
 geometry.computeBoundingSphere();
 geometry.computeBoundingBox();
 return geometry;
}

// A tile of small lit crowns, with the coverage of the outermost leaves
// stored separately. The mip chain filters fine silhouettes in the distance.
function ridgeTexture(){
 const w=512,h=192,pixels=new Uint8Array(w*h*2);
 let seed=7748321;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(x+w*y)*2;
  pixels[i]=40;pixels[i+1]=y<h-13?255:0;
 }
 for(let k=0;k<1900;k++){
  const x=rand()*w,y=k<145?h-12:rand()*(h-16);
  const r=3.45+rand()*6.7,rx=.752+.44*rand(),lit=rand()*84;
  const tone=84+23*Math.sin(x*Math.PI/64+y*.16)+lit;
  for(let j=Math.max(0,Math.floor(y-r));j<Math.min(h,y+r+2);j++){
   for(let i=Math.floor(x-r*rx);i<x+r*rx+1;i++){
    const u=(i-x)/(r*rx),v=(j-y)/r,dist=u*u+v*v;
    if(dist>1+rand()*.25)continue;
    const o=(w*j+((i+w)%w))*2;
    pixels[o]=THREE.MathUtils.clamp(tone-36*dist+55*v+49*rand(),12,255);
    pixels[o+1]=255;
   }
  }
 }
 const t=new THREE.DataTexture(pixels,w,h,THREE.RGFormat);
 t.name='Inariyama · sunlight and canopy coverage';
 t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=true;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
 t.needsUpdate=true;
 return t;
}

const palette={
 day:['#365246','#57714a','#95b1b8'],gold:['#545349','#937041','#cc9d89'],
 night:['#0c1824','#102432','#2c415f']
};
const paint={
 day:['#255650','#4f9b68','#77aebd'],gold:['#49345b','#b57663','#f1aaa5'],
 night:['#0c1330','#1b2e57','#40578e']
};
export function createInariRidge(camera,terrain){
 if(!terrain)return;
 const g=ridgeProfiles(terrain);if(!g)return;
 const mat=new THREE.MeshBasicNodeMaterial({depthWrite:false,transparent:true,side:THREE.DoubleSide,
  forceSinglePass:true,fog:false,toneMapped:false});
 const image=ridgeTexture(),leaf=texture(image);
 const dark=uniform(new THREE.Color()),bright=uniform(new THREE.Color()),haze=uniform(new THREE.Color());
 const strength=uniform(1),anime=uniform(0);
 const ray=positionGeometry.sub(cameraPosition);
 const layers=attribute('ridge','vec3');
 const light=leaf.r.mul(layers.y);
 const poster=smoothstep(.36,.42,light).mul(.56).add(smoothstep(.67,.73,light).mul(.44));
 const ink=mix(dark,bright,mix(light,poster,anime));
 const altitude=varying(ray.normalize().y);
 const opacity=smoothstep(.009,.094,altitude).mul(strength);
 mat.colorNode=vec4(mix(ink,haze,layers.x),leaf.g.mul(layers.z).mul(opacity));
 const ridge=new THREE.Mesh(g,mat);
 ridge.name='Inariyama · eastern ridge beyond the street';
 let version=0;
 function set(mode,look){
  version++;
  const p=(look==='aozora'?paint:palette)[mode]??palette.day;
  dark.value.set(p[0]);bright.value.set(p[1]);haze.value.set(p[2]);
  anime.value=look==='aozora'?.92:0;
 }
 function update(){
  const {x,y,z}=camera.position;
  strength.value=clamp((119-x)/108)*clamp((64-y)/19)*clamp((735-Math.abs(z))/212);
  ridge.visible=camera.far<600&&strength.value>.001;
 }
 set('day','natural');update();
 return {set,update,mesh:ridge,get version(){return version;},dispose(){
  ridge.removeFromParent();mat.dispose();image.dispose();g.dispose();
 }};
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
