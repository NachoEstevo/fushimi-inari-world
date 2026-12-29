import * as THREE from 'three';
import {directionArt,paintPlatformGallery} from './keihan-platform-gallery.mjs';
import {paintStationArt} from './keihan-station-art.mjs';
import {addStationFittings} from './keihan-station-fittings.mjs';
import {wallX,wallYaw} from './keihan-station-platform.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';

const OWNER='Keihan station directional detail';
export const KEIHAN_DETAIL_SOURCE='https://www.keihan.co.jp/travel/en/pdf/trains/information-for-travelers/Fushimi-inari.pdf';
// Official directions, original typography/layout. No live timetable or claim
// that the exact board dimensions were measured from the source plan.
export const KEIHAN_DETAIL_BOARDS=Object.freeze([
 {id:'osaka',number:'2',title:'淀屋橋・中之島方面',subtitle:'For Osaka · Yodoyabashi / Nakanoshima',footer:'Tambabashi  ·  Kyobashi  ·  Temmabashi'},
 {id:'kyoto',number:'1',title:'三条・出町柳方面',subtitle:'For Kyoto · Sanjo / Demachiyanagi',footer:'Gion-shijo  ·  Sanjo  ·  Demachiyanagi'},
 {id:'identity',number:'KH34',title:'伏見稲荷',subtitle:'Fushimi-inari',footer:'京阪電車  KEIHAN'}
]);

function atlas(){
 if(!globalThis.document?.createElement)return null;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768;const c=canvas.getContext('2d');if(!c)return null;
 c.save();c.scale(150/256,150/256);
 for(const [i,b]of KEIHAN_DETAIL_BOARDS.entries()){
  const y=i*256;c.fillStyle='#f1f0e8';c.fillRect(0,y,1536,256);c.fillStyle='#234a40';c.fillRect(0,y,240,256);c.fillRect(240,y+235,1296,21);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';c.font=`bold ${i===2?57:144}px sans-serif`;c.fillText(b.number,120,y+126,224);
  c.textAlign='left';c.fillStyle='#293a35';
  if(b.id==='identity'){
   c.font='bold 121px sans-serif';c.fillText(b.title,281,y+93,525);
   c.font='47px sans-serif';c.fillText('ふしみいなり',364,y+188,413);
   c.font='bold 82px sans-serif';c.fillText(b.subtitle,847,y+98,651);
   c.font='39px sans-serif';c.fillText(b.footer,854,y+181,626);
   continue;
  }
  c.font='bold 81px sans-serif';c.fillText(b.title,280,y+57,1216);
  c.font='bold 52px sans-serif';c.fillText(b.subtitle,280,y+138,1216);
  c.fillStyle='#374b45';c.font='600 38px sans-serif';c.fillText(b.footer,280,y+201,1216);
 }
 c.restore();paintStationArt(c);paintPlatformGallery(c);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}

export function buildKeihanStationDetailPolish(assembly){
 const station=assembly?.keihanStation;
 if(!station?.built||!station.group||!Number.isFinite(station.spec?.platformFloor))return {built:false,reason:'Keihan station owner unavailable',detailGroups:[]};
 const previous=station.group.getObjectByName(OWNER);if(previous)return previous.userData.report;
 const group=new THREE.Group();group.name=OWNER;group.userData.detailRadius=70;
 const parts=staticParts(group),frame=new THREE.MeshStandardMaterial({color:'#3b4448',metalness:.35,roughness:.65}),map=atlas();
 const print=new THREE.MeshBasicMaterial({color:map?'#ffffff':'#e3e9db',map,toneMapped:false,side:THREE.DoubleSide});
 const floor=station.spec.platformFloor,records=[];
 function board(index,position,yaw,width,height,suspended=false){
  const g=new THREE.Group();g.name=`Keihan ${KEIHAN_DETAIL_BOARDS[index].id} sign`;g.position.set(...position);g.rotation.y=yaw;group.add(g);
  const backing=new THREE.BoxGeometry(width+.07,height+.07,.075);
  parts.put(backing.rotateY(yaw).translate(...position),frame);
  const geometry=new THREE.PlaneGeometry(width,height),uv=geometry.attributes.uv;
  const [u,v,w,h]=directionArt(index);
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+1+uv.getX(i)*(w-2))/1536,1-(v+1+(1-uv.getY(i))*(h-2))/768);
  const face=new THREE.Mesh(geometry,print);face.position.z=.041;g.add(face);
  if(suspended)for(const side of [-1,1])parts.box(.025,.35,.025,position[0]+side*width*.37,position[1]+height/2+.175,position[2],frame);
  records.push({id:KEIHAN_DETAIL_BOARDS[index].id,position:[...position],yaw,width,height,source:KEIHAN_DETAIL_SOURCE,placement:'inferred inside existing canopy / wall envelope'});
 }
 // Suspended below existing canopy. Lowest edge > 2.4m; walking volumes
 // remain owned entirely by keihan-station.mjs.
 board(0,[-302.5,floor+2.70,-176],Math.PI,3.45,3.45/6,true);
 board(1,[-319.0,floor+2.70,-176],0,3.25,3.25/6,true);
 const z=-188;
 board(2,[wallX(z)-.205,floor+1.94,z],wallYaw,2.55,2.55/6);
 const fittings=station.spec.gate?.rampHead&&station.spec.publicExit?addStationFittings(parts,map,station):null;
 const stats=parts.flush();
 if(fittings)for(const child of group.children)if(child.material===fittings.graphics||child.material===fittings.enamel)child.castShadow=false;
 station.group.add(group);
 const report={built:true,group,detailGroups:[group],records,stats:{...stats,signFaces:3,atlasTextures:map?1:0,colliders:0},provenance:'Official Keihan KH34 plan, current 2026-04-01, establishes platform directions. Original sign graphics and inferred dimensions; no timetable or new facility claims.'};
 Object.defineProperty(group.userData,'report',{value:report});return report;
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
