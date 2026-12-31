import * as THREE from 'three';
import {createActivity} from './activity-state.mjs';

const color=hex=>new THREE.Color(hex).toArray();
// Local to each original interaction object, including its sound target.
const naihaiden={half:4,spacing:1.10,upper:3.91,rear:-.52,sides:8};
const okumiya={round:true,half:1,spacing:1.8,upper:3.345-1.95,rear:2.846,sides:16};

// One strip across the grain for the cords, another for chased metal.
// The weft repeats in V. Different sectors along each strand run in
// opposite directions, so every join shares a vertex and stays closed.
let threadMap;
function bellTexture(){
  if(threadMap)return threadMap;
  const w=128,h=128,pixels=new Uint8Array(w*h*4);
  let seed=419;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const noise=seed/4294967296;
    const thread=Math.sin(x*1.6+y*Math.PI/32)*.5+.5;
    const knot=Math.sin(x*.076-y*Math.PI/8);
    const value=x<64?174+48*thread+14*noise+17*knot:239+15*noise-9*Math.cos(x*.91+y*Math.PI/4);
    const i=(y*w+x)*4;
    pixels[i]=pixels[i+1]=pixels[i+2]=Math.min(255,value);pixels[i+3]=255;
  }
  threadMap=new THREE.DataTexture(pixels,w,h);
  threadMap.wrapT=THREE.RepeatWrapping;
  threadMap.minFilter=THREE.LinearMipmapLinearFilter;threadMap.magFilter=THREE.LinearFilter;
  threadMap.generateMipmaps=true;threadMap.needsUpdate=true;
  return threadMap;
}

// One indexed batch per prayer front. Small shade differences follow
// the lay of the braid. Only the vertices of a moving cord are uploaded.
function bellCords(bank){
  const {half,spacing,upper,rear,sides}=bank;
  const pos=[],rgb=[],index=[],uv=[];
  const red=color('#ae3427'),ivory=color('#d1ae75'),dark=color('#522829');
  const bronze=color('#a47036'),edge=color('#e4b354'),hem=color('#723023');
  const straw=color('#fed9a2'),silk=color('#fff7e5'),painted=color('#c73923');
  const gold=color('#ffe8a4'),ochre=color('#c88630');
  for(let i=-half;i<=half;i++){
    let prev=-1;
    function ring(h,r,paint,turn=0,kind=''){
      const row=pos.length/3,braid=kind==='braid',tassel=kind==='fringe';
      if(!r){
        pos.push(i*spacing,upper-h,rear);rgb.push(...paint);uv.push(.75,.5);
        for(let j=0;j<sides;j++)index.push(prev+j,row,prev+(j+1)%sides);
        return;
      }
      for(let j=0;j<sides;j++){
        const angle=(j+turn)*2*Math.PI/sides,phase=j%4;
        const groove=phase===0,shade=kind==='slit'&&(j===0||j===sides/2);
        const radius=r*(braid?[.758,1,1.091,1][phase]:tassel&&j%2?.892:shade?.92:1);
        const drop=tassel&&r>.05?.006*Math.sin(7*j):0;
        pos.push(i*spacing+Math.sin(angle)*radius,upper-h-drop,rear+Math.cos(angle)*radius);
        const paintAt=shade?dark:braid?(j%8<4?paint:paint===silk?painted:ivory):paint;
        const gain=braid?(groove?.29:phase===2?1:.78):tassel&&j%2?.56:1;
        rgb.push(paintAt[0]*gain,paintAt[1]*gain,paintAt[2]*gain);
        if(braid||tassel)uv.push(.468-.218*Math.abs(phase-2),h*18);
        else uv.push(.544+.050*Math.abs(j-sides/2),h*3);
        if(prev>=0){
          const k=(j+1)%sides;
          index.push(prev+j,row+j,prev+k,prev+k,row+j,row+k);
        }
      }
      prev=row;
    }
    // The smaller lantern hangs behind these round bells. The coloured
    // cords are present in the walking view in sk18fushimiinari / 1482.
    if(bank.round){
      ring(0,.011,dark);ring(.372,.011,dark);ring(.389,.036,edge);
      ring(.42,.044,gold);ring(.439,.036,bronze);ring(.462,.072,edge);
      ring(.486,.098,ochre);ring(.53,.121,edge);ring(.56,.126,ochre);
      ring(.572,.126,bronze);ring(.576,.131,edge);ring(.582,.131,gold);ring(.59,.13,ochre);
      ring(.593,.146,edge);ring(.597,.148,gold);ring(.613,.147,edge);ring(.627,.138,bronze);
      ring(.631,.127,dark);ring(.646,.124,edge);
      ring(.654,.12,ochre,0,'slit');ring(.691,.093,edge,0,'slit');
      ring(.711,.066,bronze,0,'slit');ring(.721,.026,hem);
      ring(.731,.031,gold);ring(.754,.032,edge);ring(.762,.024,hem);
      for(let j=0;j<=45;j++)ring(.766+j*.036,.023,silk,j*.952,'braid');
      ring(2.389,.045,bronze);ring(2.402,.047,gold);
      ring(2.44,.044,ochre);ring(2.445,.029,hem);ring(2.48,.054,red);
      ring(2.52,.05,painted);ring(2.528,.041,edge);ring(2.56,.048,straw);
      ring(2.581,.052,ivory,.17,'fringe');
      ring(2.721,.079,straw,.66,'fringe');ring(2.729,.071,ivory,.67,'fringe');ring(2.734,0,hem);
      continue;
    }
    ring(0,.015,dark);ring(.23,.015,dark);ring(.24,.062,edge);
    ring(.285,.094,bronze);ring(.32,.098,edge);ring(.357,.09,bronze);
    ring(.405,.045,hem);ring(.423,.015,edge);
    for(let j=0;j<=36;j++)ring(.432+j*.0615,.017,red,j*.59,'braid');
    ring(2.66,.038,bronze);ring(2.69,.037,edge);
    ring(2.70,.024,hem);ring(2.772,.042,red);ring(2.79,.040,dark);
    ring(2.799,.032,ivory);ring(2.96,.066,ivory,0,'fringe');ring(2.982,.056,hem);ring(2.982,0,dark);
  }
  const g=new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  g.computeBoundingSphere();g.boundingSphere.radius+=.28;
  const cord=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:bellTexture(),vertexColors:true,roughness:bank.round?.46:.75}));
  cord.name=bank===okumiya?'Okumiya · three suzu and woven cords':'Naihaiden · nine braided bell cords';
  cord.receiveShadow=cord.castShadow=true;
  return cord;
}

export function installPrayerBells(box,now=()=>performance.now()){
  return attach(box,naihaiden,now);
}

export function installOkumiyaBells(group,now=()=>performance.now()){
  if(!group?.userData.okumiyaDetail)return null;
  const wall=group.children.find(o=>o.userData.interactable&&o.geometry?.parameters?.width===5.6);
  if(!wall||wall.getObjectByName('Okumiya · three suzu and woven cords'))return null;
  return attach(wall,okumiya,now);
}

// A single altar on a streamed street. The parent sits at the roof
// bracket, so each site can fit the same braid to its own eave height.
export function installSuzu(group,now=()=>performance.now()){
  const activity=attach(group,{round:true,half:0,spacing:1,upper:0,rear:0,sides:12},now);
  group.children.at(-1).name='Kyoto · suzu';
  return activity;
}

function attach(box,bank,now){
  const {half,spacing,upper,rear}=bank;
  const cords=bellCords(bank),g=cords.geometry,original=g.attributes.position.array.slice();
  const normal=g.attributes.normal,rest=normal.array.slice();
  const position=g.attributes.position,count=position.count/(2*half+1),activity=createActivity(1800);
  box.add(cords);
  const contact=new THREE.Vector3(),data=box.userData.interactable;
  data.cue='bell';
  let current=half,playing=false,camera;
  const observer=()=>box.worldToLocal(contact.copy(camera.position));
  if(bank===okumiya)data.isAvailable=()=>!camera||observer().z>2.26;
  function rotate(angle){
    const first=current*count,c=Math.cos(angle),s=Math.sin(angle);
    for(let k=first;k<first+count;k++){
      const y=original[k*3+1]-upper,z=original[k*3+2]-rear;
      position.setY(k,upper+y*c+z*s);
      position.setZ(k,rear+z*c-y*s);
      const ny=rest[k*3+1],nz=rest[k*3+2];
      normal.setY(k,ny*c+nz*s);
      normal.setZ(k,nz*c-ny*s);
    }
    position.addUpdateRange(first*3,count*3);position.needsUpdate=true;
    normal.addUpdateRange(first*3,count*3);normal.needsUpdate=true;
  }
  data.prompt='Ring the bell';data.reach=bank===okumiya?2.08:2.34;
  data.directAction=()=>{
    if(!activity.start(now()))return 'The bell is still ringing.';
    if(playing)rotate(0);
    const x=camera?observer().x:0;
    current=THREE.MathUtils.clamp(half+Math.round(x/spacing),0,2*half);
    playing=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    data.onTrigger?.();
    return 'The bell rings gently.';
  };
  return {object:box,bellCount:2*half+1,run(view){
    camera=view;
    if(!playing)return;
    const t=activity.progress(now());
    const swing=.088*Math.sin(t*Math.PI*6)*Math.pow(1-t,1.6);
    rotate(swing);
    if(t>=1)playing=false;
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
