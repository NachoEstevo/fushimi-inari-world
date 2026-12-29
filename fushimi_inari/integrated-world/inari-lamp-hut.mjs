import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

const ID = 'way/360055803';
const SOURCE = 'https://kyoto-museums.city.kyoto.lg.jp/en/museum/664/';
// The architectural survey shows an English-bond wall, a west door, an east
// window and a repaired north gable. Elevations below are photo estimates.
// https://kyotofukoh.jp/report2157.html

function tileRoof(parts, halfWidth, halfLength, eave, ridge, tile) {
  const courses = 8, pans = 19, width = halfWidth + .15, length = halfLength + .17;
  // The rolled edge of each clay pan runs down the pitch. Eight overlapping
  // courses catch the skylight as the viewer moves past the hut.
  const roll = [.012, .042, .003];
  const offsets = [0, .16, .45];
  const across = i => -length + 2 * length * (Math.floor(i/3) + offsets[i%3]) / pans;
  for (const side of [-1, 1]) {
    const faces = [];
    for (let row = 0; row < courses; row++) {
      const a = row / courses, b = (row + 1) / courses;
      for (let i = 0; i < pans * 3; i++) {
        const point = (t, j, lip) => [side * width * t, ridge + (eave - ridge) * t + roll[j % 3] + lip, across(j)];
        const p = point(a,i,0), q = point(a,i+1,0), r = point(b,i,.014), s = point(b,i+1,.014);
        const edge = point(b,i,0), nextEdge = point(b,i+1,0);
        if (side > 0) faces.push(...p,...q,...r,...q,...s,...r,...r,...s,...edge,...s,...nextEdge,...edge);
        else faces.push(...p,...r,...q,...q,...r,...s,...r,...edge,...s,...s,...edge,...nextEdge);
      }
    }
    parts.sheet(faces, tile);
  }
  parts.beam([0,ridge+.055,-length-.015], [0,ridge+.055,length+.015], .089, tile, .089, 10);
}

// Flat jack arch. Each tapered face samples the length of a single fired
// brick so the masonry turns over the opening without another texture.
function jackArch(parts, face, span, high, brick, mortar) {
  const side=Math.sign(face), count=9, bottom=span/2+.025, top=bottom+.10;
  const xx=face+side*.012;
  parts.box(.013,.16,top*2,face+side*.004,high+.08,0,mortar);
  for(let i=0;i<count;i++){
    const a=2*i/count-1,b=2*(i+1)/count-1,gap=.003;
    const corners=[[xx,high,a*bottom+gap],[xx,high+.16,a*top+gap],[xx,high+.16,b*top-gap],[xx,high,b*bottom-gap]];
    const indices=side>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(indices.flatMap(j=>corners[j]),3));
    const u=.2*(i%5),v=.125*(i%8);
    const uv=[[u+.02,v+.014],[u+.17,v+.014],[u+.17,v+.051],[u+.02,v+.051]];
    // map.repeat also applies here; neutralize the wall's metric scale.
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(indices.flatMap(j=>uv[j].map(value=>value/1.35)),2));
    parts.put(geometry,brick,false);
  }
}

export function buildInariLampHut(root, features, materials, ground, colliders) {
  const existing = root.getObjectByName('JR Inari lamp hut');
  if (existing) return existing.userData;
  const source = features.buildings.find(b => b.id === ID), ring = source?.points.slice(0,-1);
  if (ring?.length !== 4) return {builtIds: []};
  // The street window looks east. First edge of the survey runs N to S.
  const [nw,sw,se] = ring;
  const depth = Math.hypot(sw[0]-nw[0], sw[2]-nw[2]), width = Math.hypot(se[0]-sw[0], se[2]-sw[2]);
  const seats = ring.map(p => ground(p[0],p[2]));
  if (!(depth > 3 && depth < 4 && width > 2.6 && width < 3.6) || !seats.every(Number.isFinite)) return {builtIds: []};
  const x = (nw[0]+se[0])/2, z = (nw[2]+se[2])/2;
  const yaw = Math.atan2(sw[0]-nw[0], sw[2]-nw[2]);
  const floor = Math.max(...seats)+.025, toe = Math.min(...seats)-floor-.06;
  const group = new THREE.Group();
  group.name = 'JR Inari lamp hut';
  group.position.set(x,floor,z);
  group.rotation.y = yaw;
  const map = textureStreaming.load(new URL('../assets/textures/inari-lamp-hut-brick.webp', import.meta.url).href);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.repeat.set(1.35,1.35);
  const brick = new THREE.MeshStandardMaterial({name:'Fired brick in English bond',color:0xf6d8c5,map,roughness:.98});
  const tile = new THREE.MeshStandardMaterial({name:'Lamp hut fired roof tile',color:0x646162,roughness:.83});
  const jamb=new THREE.MeshStandardMaterial({name:'Lamp hut weathered joinery',color:0x544037,roughness:.94});
  const dark=materials.blackNemakiMat, stone=materials.entryStoneMat??materials.stoneMat;
  const windowGlass=new THREE.MeshStandardMaterial({name:'Lamp hut frosted glazing',color:0x949b99,roughness:.48,metalness:.07});
  const parts=staticParts(group), w=width/2, d=depth/2, eave=2.53, ridge=3.38, thick=.16;
  parts.box(width,.08-toe,depth,0,(toe+.08)/2,0,stone);
  // The solid walls turn into real jambs at each opening. The door and the
  // shutter sit in the reveal, so their outlines survive at a grazing angle.
  for (const side of [-1,1]) {
    const xx=side*(w-thick/2), span=side<0?1.03:.77, low=side<0?.13:.83, high=2.06;
    for(const end of [-1,1]){
      const section=(depth-span)/2;
      parts.box(thick,eave-.08,section,xx,(eave+.08)/2,end*(span+section)/2,brick);
    }
    parts.box(thick,low-.08,span,xx,(low+.08)/2,0,brick);
    parts.box(thick,eave-high,span,xx,(eave+high)/2,0,brick);
    parts.box(thick+.06,.105,span+.19,xx,low-.045,0,stone);
    parts.box(.035,high-low,span,side*(w-.095),(high+low)/2,0,dark);
    jackArch(parts,side*w,span,high,brick,stone);
    if(side<0){
      for(let i=0;i<6;i++) parts.box(.044,high-low-.04,span/6-.013,-w+.074,(high+low)/2,-span/2+(i+.5)*span/6,jamb);
      parts.box(.032,.11,.036,-w+.031,1.03,.33,dark);
    }else{
      parts.box(.056,high-low-.10,span-.10,w-.080,(high+low)/2,0,windowGlass);
      parts.box(.064,high-low,.036,w-.047,(high+low)/2,0,jamb);
      for(let i=1;i<3;i++) parts.box(.064,.035,span-.06,w-.047,low+(high-low)*i/3,0,jamb);
    }
  }
  for (const side of [-1,1]) {
    const mat=side<0?materials.plasterMat:brick;
    const zz=side*(d-thick/2);
    parts.box(width-2*thick,eave-.08,thick,0,(eave+.08)/2,zz,mat);
    const gable=[-w,eave,side*d,w,eave,side*d,0,ridge,side*d];
    parts.sheet(side>0?gable:[...gable.slice(3,6),...gable.slice(0,3),...gable.slice(6)],mat);
  }
  for (const side of [-1,1]) {
    parts.box(.29,eave+.02,.30,side*(w-.095),eave/2,d-.10,brick);
    parts.box(.17,.09,depth+.14,side*w,eave-.045,0,jamb);
  }
  tileRoof(parts,w,d,eave,ridge,tile);
  const cost=parts.flush();
  for (const mesh of group.children) mesh.castShadow=false;
  group.userData={sourceFeature:ID,builtIds:[ID],source:SOURCE,...cost,ground:floor,estimatedHeight:ridge+.15};
  colliders.push({type:'box',args:[x,z,w,d,yaw,floor+toe,floor+eave,'inari_lamp_hut']});
  root.add(group);
  return group.userData;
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
