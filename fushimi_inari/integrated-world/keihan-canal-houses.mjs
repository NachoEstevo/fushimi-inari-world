import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {gable} from './keihan-bridge-houses.mjs';
import {canalFittings,canalTrees} from './keihan-canal-banks.mjs';
import {canalUtilityLines} from './inari-utility-lines.mjs';
import {canalSurvey} from './keihan-canal-survey.mjs';
import {southRail,stationShed} from './inari-south-rail.mjs';

const plaster=['#dbd1bb','#bba99b','#dfdcd3','#abb5b5','#c9c0b4','#c6b6a3','#c4997b','#d2cec4'];
const steel='#5f6160',tile='#525860',wood='#634e45',sash='#363c3b';

// Two independent survey corners keep the interpretation attached to the
// observed block. A changed, incomplete or moved ring keeps its old owner.
function parcel(b,spec,ground){
 const {x,z,a,b:v,count,use,measured,side}=spec,p=b.points;
 if(b.tags?.religion||p?.length!==count+1||!p.flat().every(Number.isFinite))return null;
 const q=p[Math.floor(count/2)];
 if(Math.hypot(p[0][0]-x,p[0][2]-z,q[0]-a,q[2]-v,p[count][0]-x,p[count][2]-z)>.04)return null;
 const ring=p.slice(0,-1).map(([x,,z])=>[x,z]);
 const area=polygonArea(ring);
 if(Math.abs(area)<2)return null;
 const base=ring.map(([x,z])=>ground(x,z)).sort((a,b)=>a-b);
 if(!base.every(Number.isFinite))return null;
 const floor=base[Math.floor(count/2)],id=Number(b.id.slice(4));
 const storeys=Number.parseInt(b.tags?.['building:levels'])||spec.floors||
  (measured>10?3:measured>0&&measured<5?1:2);
 const apartment=b.tags?.building==='apartments'||use===412||use===414;
 const office=b.tags?.building==='hospital'||id===223276557||id===776268663;
 const edges=ring.map(([x,z],i)=>{
  const [a,b]=ring[(i+1)%count],dx=a-x,dz=b-z,w=Math.hypot(dx,dz);
  const scale=Math.sign(area)/w,n=[dz*scale,-dx*scale];
  return {i,w,n,mid:[(x+a)/2,(z+b)/2],facing:-side*n[0]};
 });
 if(edges.some(e=>e.w<.02))return null;
 const face=edges.reduce((a,b)=>a.facing*a.w>b.facing*b.w?a:b);
 // Restrict pitched roofs to rectilinear parcels. Offset L-shaped backs,
 // large offices and apartment terraces keep their actual surveyed cap.
 const depth=Math.abs(area)/face.w;
 const shed=id===360055801||id===360055802;
 const gabled=count===4&&!shed&&!office&&(!apartment||storeys===2)&&storeys<=3&&face.w<=12.2
  &&id!==626177628&&edges.every(e=>Math.abs(e.w-((e.i-face.i)%2?depth:face.w))<.125);
 const rise=gabled?Math.min(1.67,face.w*.183):0;
 const explicit=Number.parseFloat(b.tags?.height);
 const height=Number.isFinite(explicit)?explicit-rise:THREE.MathUtils.clamp(
  measured?measured-rise-.24:storeys*3,storeys*2.68,storeys*(office?3.86:3.43));
 return {ring,edges,id,side,floor,height,storeys,face,depth,rise,office,apartment,shed,minY:base[0],cz:ring.reduce((s,p)=>s+p[1],0)/count};
}

// Node 6633045988 stands half a metre east of this projecting bay. Olive's
// address is corroborated by the salon register. The small green fascia,
// translucent lower glass and display bottles are an interpretation.
function beautyBay(d,w){
 d.block(0,1.172,.09,w-.11,2.481,.15,'#535948','paper','post');
 d.panel(-.988,1.16,.171,.891,2.188,'glass','#d9d9c6');
 d.panel(.501,1.256,.172,1.992,1.936,'window','#c3cdc1');
 d.panel(.50,.757,.177,1.99,.849,'linen','#b8c4ad');
 for(let i=0;i<6;i++){
  d.block(.074+i*.188,1.138,.236,.118,.217,.148,i%2?'#bdc591':'#f1deb1','board');
  d.panel(.074+i*.188,1.146,.313,.091,.088,'paper');
 }
 d.block(.56,1.019,.216,1.31,.041,.251,wood,'board');
 d.block(-.644,1.161,.211,.045,.336,.091,steel);
 d.block(0,2.504,.192,w,.171,.466,'#355345','board');
 d.block(.028,2.808,.163,1.357,.654,.111,'#fffaf0','olive');
}

function roomFront(d,e,house,near){
 const {id,apartment,office,storeys,height:h}=house;
 const {w,i}=e,step=h/storeys,wooden=!apartment&&!office&&id%3===1;
 const shop=id===795552007&&i===3,bank=id===776268663&&i===2;
 if(shop)beautyBay(d,w);
 if(bank){
  d.panel(0,1.483,.036,w-.771,2.857,'glass');
  d.block(0,3.296,.328,w-.217,.351,.889,steel,'board');
  d.block(0,4.12,.113,2.756,1.287,.181,'#faf6ee','kyoshin');
 }
 const count=Math.max(1,Math.round(w/(office?4.75:near?3.52:5.38)));
 const bay=w/count,rail=apartment||near&&id%2===0;
 for(let j=0;j<storeys;j++){
  if(j===0&&(bank||shop))continue;
  const y=step*(j+.524),balcony=rail&&j>0;
  const tall=office||balcony;
  const glassHeight=tall?Math.min(1.784,step*.604):1.296;
  for(let k=0;k<count;k++){
   const u=bay*(k-(count-1)/2),width=Math.min(3.84,bay*(office?.832:tall?.718:.565));
   if(!j&&near&&!office&&k===id%count){
    const doorWidth=Math.min(1.87,width+.164);
    d.panel(u,1.084,.026,doorWidth+.14,2.267,'board',wood);
    d.panel(u,1.086,.039,doorWidth,2.178,wooden?'lattice':id%3?'glass':'slats');
    d.block(u,2.248,.185,doorWidth+.245,.13,.359,steel,'board','rail');
    continue;
   }
   const cell=(id+j+k)%4;
   d.panel(u,y,.022,width,glassHeight,cell===0?'blinds':cell===2?'window':'glass',cell%2?'#d2dcdd':'#d7cec3');
   if(near||office||width>1.843)d.panel(u,y,.031,.051,glassHeight,'paper',sash);
   if(near)d.block(u,y-glassHeight/2-.043,.081,width+.121,.084,.172,wooden?wood:steel,'board','rail');
  }
  if(balcony){
   const v=step*j+.225;
   d.block(0,v,.207,w-.143,.158,.448,steel,'board','rail');
   d.block(0,v+.431,.379,w-.224,.787,.108,apartment?'#b5ada4':'#8e8272',apartment?'tile':'slats','post');
   d.panel(0,v+.875,.44,w-.123,.063,'paper',steel);
  }else if(j>0&&near)d.block(0,j*step,.083,w-.052,.083,.154,wooden?wood:steel,'board','rail');
 }
 if(near)d.block(w/2-.158,h*.5,.077,.074,h,.083,steel,'board','post');
}

function finishHouse(parts,house){
 const {edges,face,ring,id,side,height:h,floor,minY,depth,rise,office}=house;
 const tint=office?'#d7d6cd':plaster[id%plaster.length];
 const cap=merchantDisplay([0,0],[0,1],floor);
 const outline=ring.map(([x,z])=>new THREE.Vector2(x,z));
 const vertex=i=>[ring[i][0],h,ring[i][1]];
 for(const [a,b,c]of THREE.ShapeUtils.triangulateShape(outline,[]))cap.triangle(vertex(a),vertex(c),vertex(b),tile);
 parts.push(cap.finish());
 for(const e of edges){
  const {w,n,mid,i}=e,d=merchantDisplay(mid,n,floor);
  const front=e===face,near=side<0&&(front||Math.abs(e.facing)<.192&&house.cz>80)||id===795552007&&i===3;
  const color=front||e.facing>.34?tint:new THREE.Color(tint).multiplyScalar(.842).getHex();
  const bottom=minY-floor-.48;
  d.quad([-w/2,bottom,0],[w/2,bottom,0],[w/2,h,0],[-w/2,h,0],color,'paper',.68,.95);
  if(house.shed)stationShed(d,w,h,i);
  else if(w>1.36){
   d.panel(0,h-.22,.012,w,.426,'paper',new THREE.Color(tint).multiplyScalar(.599).getHex());
   d.block(0,h-.045,.073,w+.045,.138,.144,tile,'board','rail');
   if(front||e.facing>-.51)d.panel(0,(bottom+.285)/2,.013,w,.285-bottom,'tile','#797865');
   if(w>=2.3&&(front||office||e.facing>-.58||w>=8))roomFront(d,e,house,near);
  }
  if(front&&rise)gable(d,w,h-.048,depth+.106,rise,tint);
  parts.push(d.finish());
 }
}

export function buildCanalNeighborhood(root,features,surfaces,approach,street){
 const label='Kamo Canal · mapped houses and banks',existing=root.getObjectByName(label);
 if(existing)return existing.userData;
 const missing={built:false,builtIds:[]};
 if(!approach?.canal?.bridges?.length||!street?.group||!surfaces?.terrainHeight)return missing;
 const atlas=merchantPrintTexture(root),material=street.group.children.find(m=>m.material?.map===atlas)?.material;
 if(!material)return missing;
 const omitted=new Set(street.builtIds),ground=surfaces.terrainHeight;
 for(const group of root.children){
  for(const id of group.userData.builtIds??[])omitted.add(id);
  for(const id of group.userData.sourceIds??[])omitted.add(id);
 }
 const group=new THREE.Group(),builtIds=[],houses=[];
 let matches=0;
 for(const b of features.buildings){
  const spec=canalSurvey.get(b.id);
  if(!spec||omitted.has(b.id))continue;
  const house=parcel(b,spec,ground);
  if(!house)continue;
  houses.push(house);builtIds.push(b.id);omitted.add(b.id);
  if(spec.measured)matches++;
 }
 if(!houses.length)return missing;
 group.name=label;
 let triangles=0,canopyTriangles=0,serviceTriangles=0;
 const bank=approach.canal.ring.map(p=>p[1]);
 const sections=[Math.min(...bank),-341.75,-224,-112,4,164,Math.max(...bank)];
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],parts=[];
  for(const house of houses){
   if(i>1&&house.cz<a||i+1<sections.length&&house.cz>=b)continue;
   finishHouse(parts,house);
   if(house.id===360055801)southRail(parts,features,ground);
  }
  canalFittings(parts,a,b,ground,approach.canal.waterY);
  serviceTriangles+=canalUtilityLines(parts,a,b,ground,street,houses);
  canopyTriangles+=canalTrees(root,group,parts,a,b,ground);
  const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Kamo Canal · facades and walking edge '+a;
  mesh.receiveShadow=true;group.add(mesh);
  triangles+=geometry.attributes.position.count/3;
 }
 group.userData={built:true,builtIds,drawBatches:group.children.length,triangles:triangles+canopyTriangles,canopyTriangles,serviceTriangles,
  measuredHeights:matches,provenance:'OSM bank walks and parcels, PLATEAU 2025, GSI seamless aerial and canal walks. Estimated facade detailing and bank foliage. See docs/keihan-canal.md.'};
 root.add(group);return group.userData;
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
