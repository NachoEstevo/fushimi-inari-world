import * as THREE from 'three';
import {carvePeakFox} from './peak-fox.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// The shrine describes otsuka as individually dedicated, inscribed stones.
// The names of private dedications at these inherited positions are unknown.
const near=(a,b)=>Math.abs(a-b)<1e-6;
function isLegacyStele(mesh,zone){
  const p=mesh.geometry?.parameters;
  if(mesh.geometry?.type!=='BoxGeometry'||!p)return false;
  if(zone==='kumataka'){
    for(let i=0;i<28;i++){
      const x=-9.2-i%4*1.35,z=-8.5+Math.floor(i/4)*2.5,h=1.10+i%3*.32;
      if(near(p.width,.56)&&near(p.depth,.30)&&near(p.height,h)&&near(mesh.position.x,x)&&near(mesh.position.z,z)&&near(mesh.position.y,h/2+i%4*.18))return true;
    }
    return false;
  }
  return ['mitsurugi','sannomine','ninomine','summit'].includes(zone)&&near(p.depth,.26)
    &&[.44,.54,.64].some(w=>near(p.width,w))&&[.90,1.24,1.58,1.92].some(h=>near(p.height,h));
}
// The mountain photograph shows shouldered, individually cut slabs with a planar
// inscription face. The profiles are interpretations inside the inherited bounds.
// https://www.gekkeikan.co.jp/enjoy/kyotofushimi/inari-momoyama/en/inari-momoyama02/
const peakTiles={summit:4,ninomine:5,sannomine:6,mitsurugi:7};
function principalStele(mesh,zone){
  const p=mesh.geometry?.parameters;
  if(!(zone in peakTiles)||mesh.geometry?.type!=='BoxGeometry'||!p)return false;
  const summit=zone==='summit';
  return near(p.width,summit?1.15:.92)&&near(p.height,summit?2.65:2.15)&&near(p.depth,.45)
    &&near(mesh.position.x,0)&&near(mesh.position.z,-6.25)&&near(mesh.position.y,summit?4.26:4.01);
}
const crowns=[
  [.82,.96,1,.90,.71], [.70,.90,1,.97,.83],
  [.76,.94,1,.86,.65], [.66,.83,1,.94,.78]
];
const steleGeometries=new Map();
function steleGeometry(w,h,d,tile){
  // Quantize authored decimal sizes: e.g. .44 + .1 and .54 name the same stone.
  const key=[Math.round(w*100),Math.round(h*100),Math.round(d*100),tile].join('/');
  if(steleGeometries.has(key))return steleGeometries.get(key);
  const crown=crowns[tile%4];
  const outline=[[-.44,0],[.42,0],[.49,.16],[.48,.48],[.40,crown[0]],[.22,crown[1]],
    [0,crown[2]],[-.23,crown[3]],[-.41,crown[4]],[-.50,.37],[-.47,.13]];
  const pos=[],uv=[],indices=[];
  function vertex(x,y,z,face){
    const idx=pos.length/3;
    pos.push(x*w,(y-.5)*h,z*d);
    // The rim and back use the unlettered outer margin of this stone.
    const u=face?x+.5:.085+.09*(x+.5);
    uv.push((tile%4+.045+.91*u)/4,1-(Math.floor(tile/4)+.96-.92*y)/2);
    return idx;
  }
  function ring(width,rise,z,face){
    return outline.map(([x,y])=>vertex(x*width,y*rise,z,face));
  }
  const face=ring(.83,.94,.49,true);
  const center=vertex(0,.40,.49,true);
  const lip=ring(.83,.94,.49,false);
  const shoulder=outline.map(([x,y],i)=>vertex(x,y,.11+.09*Math.sin(2*i+tile),false));
  const rear=ring(.84,.91,-.42,false);
  const back=vertex(0,.48,-.50,false);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    indices.push(center,face[i],face[j],back,rear[j],rear[i]);
    for(const [a,b] of [[lip,shoulder],[shoulder,rear]]){
      indices.push(a[i],b[i],b[j],a[i],b[j],a[j]);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  // Shoreline registration seats the originals against the actual terrain.
  geometry.parameters={width:w,height:h,depth:d};
  steleGeometries.set(key,geometry);
  return geometry;
}

let sharedSteleTexture;
const steleMaterials=new WeakMap();
function steleTexture(){
  if(sharedSteleTexture)return sharedSteleTexture;
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  let seed=5491;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Votive names and their suffix follow the shrine account. Unknown donors and
  // private deities are omitted. Only the three identifiable peak stones get names.
  // https://inari.jp/trip/map01/ — the model does not reproduce the historical lettering.
  const texts=['奉納','稲荷大神','大神','','末広大神','青木大神','白菊大神',''];
  const colors=['#84847a','#969387','#777c77','#929187','#9f9b8e','#8e8c7f','#9c9789','#83867e'];
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let tile=0;tile<8;tile++){
    const x=tile%4*64,y=Math.floor(tile/4)*256;
    ctx.fillStyle=colors[tile];ctx.fillRect(x,y,64,256);
    for(let row=0;row<32;row++){
      const v=row/32;
      ctx.fillStyle='rgba(43,47,39,'+(.16*v*v+.038*random())+')';
      ctx.fillRect(x,y+row*8,64,8);
    }
    // Stone type and weathering vary across the peaks (Geological Society of Japan,
    // doi:10.14863/geosocabst.2023.0_138). Fine mineral flecks share the colour atlas.
    for(let i=0;i<303;i++){
      ctx.fillStyle=random()<.45?'rgba(234,229,207,.19)':'rgba(49,53,47,.19)';
      ctx.fillRect(x+2+random()*58,y+2+random()*245,.5+random()*2,1+random()*2.5);
    }
    if(tile===3){
      // Pigments in the unlettered gutter never cross the stone face.
      ctx.fillStyle='#201d19';ctx.fillRect(x,y,6,8);
      ctx.fillStyle='#5b5249';ctx.fillRect(x+6,y,8,8);
    }
    const letters=[...texts[tile]];
    ctx.font='37px "Hiragino Mincho ProN","Yu Mincho",serif';
    for(let n=0;n<letters.length;n++){
      const px=x+32,py=y+58+n*37;
      ctx.fillStyle='#aaa99a';ctx.fillText(letters[n],px+.7,py+1.2,22);
      ctx.fillStyle='#474a43';ctx.fillText(letters[n],px,py,22);
    }
  }
  sharedSteleTexture=new THREE.CanvasTexture(canvas);sharedSteleTexture.colorSpace=THREE.SRGBColorSpace;
  return sharedSteleTexture;
}
function steleMaterial(original){
  const texture=steleTexture(),cached=texture&&steleMaterials.get(original);
  if(cached)return cached;
  const material=original.clone();material.color.set('#e4e4dc');material.roughness=.94;
  material.map=texture;material.normalMap=null;material.roughnessMap=null;
  // A headless invocation must never cache a textureless browser material.
  if(texture)steleMaterials.set(original,material);
  return material;
}

// Some authored rows run past a shorter upper course while others cut into it.
// Read the actual four supports. The pond has separate surveyed shoreline seating.
function peakSupports(compound,summit){
  const levels=[];
  const width=summit?13.6:9.2,depth=summit?11.5:8.2;
  for(const child of compound.children){
    const p=child.geometry?.parameters;
    if(child.geometry?.type!=='BoxGeometry'||!p||!near(child.position.x,0))continue;
    if(near(p.width,width)&&near(p.depth,depth)&&near(p.height,1.02)&&near(child.position.z,.25-depth/2)){
      levels.push(child);continue;
    }
    if(!near(p.height,.68))continue;
    const tier=Math.round((-5.6-child.position.z)/.35);
    if(tier<0||tier>2||!near(child.position.z,-5.6-tier*.35))continue;
    if(near(p.width,(summit?9.8:6.6)-tier*(summit?1.8:1.2))&&near(p.depth,(summit?5:3.6)-tier))levels.push(child);
  }
  return levels.length===4?levels.sort((a,b)=>b.position.y-a.position.y):null;
}
function seatOnPeak(mesh,levels,footHeight,radius){
  if(!levels)return;
  function contact(slab,margin){
    const p=slab.geometry.parameters;
    return Math.abs(mesh.position.x-slab.position.x)<=p.width/2+margin&&
      Math.abs(mesh.position.z-slab.position.z)<=p.depth/2+margin;
  }
  const support=levels.find(s=>contact(s,0))??levels.find(s=>contact(s,radius));
  if(support)mesh.position.y=support.position.y+support.geometry.parameters.height/2+footHeight-.008;
}

let sharedGate;
function votiveGate(){
  if(sharedGate)return sharedGate;
  const lintel=new THREE.BoxGeometry(.36,.04,.06,4);
  const lip=lintel.attributes.position;
  for(let i=0;i<lip.count;i++)lip.setY(i,lip.getY(i)+.175+.015*(lip.getX(i)/.18)**2);
  lintel.computeVertexNormals();
  const pieces=[lintel,new THREE.BoxGeometry(.29,.035,.05).translate(0,.10,0),
    new THREE.BoxGeometry(.035,.048,.028).translate(0,.136,.012)];
  for(const s of [-1,1]){
    const post=new THREE.BoxGeometry(.04,.38,.06);
    const p=post.attributes.position;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+s*(.115-.063*p.getY(i)));
    post.computeVertexNormals();
    pieces.push(post.translate(0,-.02,0));
  }
  sharedGate=mergeGeometries(pieces);
  pieces.forEach(p=>p.dispose());
  return sharedGate;
}

// Mitsurugi panorama, Luke Hall, April 2018: miniature torii have open
// centers. All four legacy peak compounds reuse the same solid offering proxy.
// Keep authored placements and dimensions; these are not surveyed.
export function refineShrineOfferings(object){
  const zone=object.userData.zone;
  if(!['kumataka','mitsurugi','sannomine','ninomine','summit'].includes(zone))return;
  const foxes=[],bibs=[],materials=new Map(),supports=new Map();
  function seat(mesh,height,radius){
    if(zone==='kumataka'||!mesh.parent)return;
    if(!supports.has(mesh.parent))supports.set(mesh.parent,peakSupports(mesh.parent,zone==='summit'));
    seatOnPeak(mesh,supports.get(mesh.parent),height,radius);
  }
  object.traverse(mesh=>{
    const p=mesh.geometry?.parameters;
    if(mesh.geometry?.type==='BoxGeometry'&&p.width===.36&&p.height===.42&&p.depth===.06){
      seat(mesh,.21,.027);mesh.geometry=votiveGate();return;
    }
    // These paired fox and bib proxies sit immediately in front of the rows.
    if(zone!=='kumataka'&&mesh.position.z<-3&&p){
      if(mesh.geometry.type==='ConeGeometry'&&p.radialSegments===6&&near(p.radius,.16)&&near(p.height,.52))foxes.push(mesh);
      if(mesh.geometry.type==='CylinderGeometry'&&p.radialSegments===8&&near(p.radiusTop,.13)&&near(p.radiusBottom,.16)&&near(p.height,.15))bibs.push(mesh);
    }
    const principal=principalStele(mesh,zone);
    if(!mesh.userData.otsukaShape&&(principal||isLegacyStele(mesh,zone))){
      if(!principal)seat(mesh,p.height/2,p.depth*.40);
      const tile=principal?peakTiles[zone]:(Math.round(p.width*10)+3*Math.round((p.height-.90)/.34))%4;
      if(!materials.has(mesh.material))materials.set(mesh.material,steleMaterial(mesh.material));
      mesh.geometry=steleGeometry(p.width,p.height,p.depth,tile);mesh.material=materials.get(mesh.material);
      mesh.userData.otsukaShape=true;
    }
  });
  // Reuse the stone batch at this compound. Its unlettered tile avoids
  // projecting the mossy joints of the surrounding wall onto a tiny face.
  const stoneFinish=materials.values().next().value;
  for(const fox of foxes){
    const {x,y,z}=fox.position;
    const bib=bibs.find(b=>b.parent===fox.parent&&near(x,b.position.x)&&near(y-.07,b.position.y)&&near(z,b.position.z));
    if(!bib)continue;
    seat(fox,.26,.16);seat(bib,.19,.16);
    carvePeakFox(fox,bib);
    if(stoneFinish)fox.material=stoneFinish;
  }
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
