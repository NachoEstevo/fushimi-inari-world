import * as THREE from 'three';
import {foxMask,openFan,paintSouvenirs} from './keihan-souvenir-print.mjs';
import {teaCup} from './tea-ware.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {videoOpenBays} from './keihan-urasando.mjs?v=video-shops-3';

// Original product shapes inspired by the user video's 0:51 / 1:16 / 1:26.
// Parcel attribution, inventory and centimetre placement are inferred. The
// registered frontage frame is authoritative; never add a floor or collider.
const NAME='Keihan video merchandise';
const REQUESTS=[
 {id:'way/296201558',bay:0,kind:'souvenirs'},
 {id:'way/296201560',bay:0,kind:'souvenirs'},
 {id:'way/296201558',bay:1,kind:'food-table'},
 {id:'way/305214377',bay:0,kind:'ice-display'},
];

export function planKeihanVideoMerchandise(assembly){
 const frontages=assembly?.keihanUrasando?.frontages??[],plan=[];
 for(const request of REQUESTS){
  const s=frontages.find(s=>s.id===request.id);
  if(!s||!videoOpenBays[s.id]?.includes(request.bay)||!Number.isFinite(s.floor)||!Number.isFinite(s.width)||!s.points?.[s.edge])continue;
  const bays=Math.max(2,Math.round(s.width/2.7)),bayWidth=s.width/bays;
  if(bayWidth<1.85)continue;
  const u=(request.bay+.5)*bayWidth,a=s.points[s.edge];
  plan.push({...request,width:Math.min(1.65,bayWidth-.38),u,bayWidth,floor:s.floor,
   position:[a[0]+s.t[0]*u,s.floor,a[2]+s.t[1]*u],yaw:-Math.atan2(s.t[1],s.t[0]),source:s});
 }
 return plan;
}

function atlas(){
 if(typeof document==='undefined'){const t=new THREE.DataTexture(new Uint8Array([255,245,220,255]),1,1);t.needsUpdate=true;return t;}
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const c=canvas.getContext('2d');
 c.fillStyle='#f5edd8';c.fillRect(0,0,512,512);
 paintSouvenirs(c);
 c.fillStyle='#eee0b9';c.fillRect(0,256,256,256);c.fillStyle='#473d2c';c.textAlign='center';c.font='bold 30px serif';c.fillText('できたて',128,306);c.font='22px serif';c.fillText('焼きもち',128,352);c.fillText('お茶・菓子',128,389);
 c.strokeStyle='#a69062';c.lineWidth=2;for(const y of [325,410,450]){c.beginPath();c.moveTo(25,y);c.lineTo(231,y);c.stroke();}
 c.fillStyle='#f4f4e9';c.fillRect(256,256,256,256);c.fillStyle='#ba3436';c.font='bold 150px serif';c.fillText('氷',384,420);c.strokeStyle='#35649b';c.lineWidth=7;
 for(const y of [452,475]){c.beginPath();for(let x=260;x<=512;x+=4){const py=y+6*Math.sin(x*.08);x===260?c.moveTo(x,py):c.lineTo(x,py);}c.stroke();}
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
}

function batch(group,materials){
 const parts=new Map();
 const put=(g,key='color',color='#ffffff')=>{const p=g.index?g.toNonIndexed():g;if(p!==g)g.dispose();
  if(key==='color'&&!p.hasAttribute('color')){const c=new THREE.Color(color),values=new Float32Array(p.attributes.position.count*3);for(let i=0;i<values.length;i+=3){values[i]=c.r;values[i+1]=c.g;values[i+2]=c.b;}p.setAttribute('color',new THREE.BufferAttribute(values,3));}
  if(!parts.has(key))parts.set(key,[]);parts.get(key).push(p);
 };
 return {put,box(w,h,d,x,y,z,color,key='color'){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);put(g,key,color);},
  shape(g,x,y,z,color,key='color'){g.translate(x,y,z);put(g,key,color);},
  print(w,h,x,y,z,cell){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,col=cell%2,row=Math.floor(cell/2);for(let i=0;i<uv.count;i++)uv.setXY(i,(col+uv.getX(i))*.5,(1-row+uv.getY(i))*.5);g.rotateY(Math.PI);g.translate(x,y,z);put(g,'print');},
  finish(){for(const [key,geos]of parts){const geometry=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());const mesh=new THREE.Mesh(geometry,materials[key]);mesh.name=group.name+' '+key;mesh.receiveShadow=true;group.add(mesh);}}
 };
}

function rack(b,w,variation){
 const edge=w/2-.08;
 for(const x of [-edge,edge]){b.box(.025,1.91,.025,x,.955,.64,'#635a48');b.box(.09,.04,.53,x,.02,.43,'#393b36');}
 for(const y of [.23,.56,.97,1.30,1.88])b.box(w,.025,.025,0,y,.64,'#635a48');
 for(const y of [.24,.57,.98])b.box(w,.028,.48,0,y,.43,'#aa8060');
 for(let i=0;i<7;i++)b.box(.012,1.55,.012,-edge+i*edge/3,1.05,.65,'#706953');
 // 0:51 shows a wire rack with hanging packets above a shallow cup shelf.
 // Keep the shapes anonymous: tiny labels are plain backing cards, no prices.
 for(let i=0;i<6;i++){
  const x=(i-2.5)*w*.14,y=.842;
  b.box(w*.105,.19,.018,x,y,.575,'#e8dfc7');
  b.box(w*.075,.115,.026,x,y-.015,.55,['#b84432','#d5aa52','#567d80'][i%3]);
 }
 for(let i=0;i<2;i++){
  const x=(i-.5)*w*.18;
  b.shape(teaCup(.049,.105,i?'#4a7163':'#375b75',10),x,.254,.231);
 }
 // Two cross rails return to the rear uprights and catch the ear tips.
 for(let row=0;row<2;row++){
  const y=1.25+row*.37;
  b.box(w-.12,.025,.021,0,y+.159,.337,'#574432');
  for(const sign of [-1,1])b.box(.024,.024,.31,sign*edge,y+.159,.488,'#574432');
  for(let i=0;i<3;i++)foxMask(b,(i-1)*w*.28,y,(i+row+variation)%3);
 }
 for(let i=0;i<3;i++)openFan(b,(i-1)*w*.30,(i+variation)%2);
 for(let row=0;row<2;row++)for(let i=0;i<5;i++)for(let layer=0;layer<3;layer++){
  const x=(i-2)*w*.18,y=(row?.604:.274)+layer*.04,z=.415+Math.sin(i*4+layer)*.013;
  const width=w*.159,tone=['#a94b49','#e3ceb0','#304f62','#88a28a','#bd974b'][(i+layer+variation)%5];
  // The packet rests on the shelf below. Its bottom and rear never show.
  const packet=new THREE.BoxGeometry(width,.04,.222);
  packet.setIndex([...packet.index.array.slice(0,18),...packet.index.array.slice(-6)]);
  b.shape(packet,x,y,z,tone);
  const label=new THREE.PlaneGeometry(width*.94,.034).rotateY(Math.PI);
  const uv=label.attributes.uv,cell=(i+layer+variation)%3;
  for(let k=0;k<uv.count;k++)uv.setXY(k,(cell*128+3+uv.getX(k)*122)/512,(259+uv.getY(k)*58)/512);
  b.shape(label,x,y,z-.112,'#fff','print');
 }
}

function foodTable(b,w){
 const table=w*.73,cookerX=w*.40;
 for(const x of [-w*.46,w*.13])for(const z of [.22,.64])b.box(.04,.76,.04,x,.38,z,'#726656');
 b.box(table,.055,.52,-w*.12,.79,.44,'#e5d6b4');
 // Cloth has an uneven hem and shallow vertical folds, not a solid wall box.
 for(let i=0;i<9;i++)b.box(table/9+.003,.62+(i%3)*.025,.018,-w*.12-table/2+(i+.5)*table/9,.47,.177+(i%2)*.012,i%2?'#eecf99':'#f0d9ab');
 for(const x of [-w*.12-table/2,-w*.12+table/2])b.box(.018,.63,.50,x,.47,.43,'#ded0b5');
 for(let i=0;i<3;i++){
  const x=-w*.12+(i-1)*table*.30;b.box(table*.27,.045,.36,x,.84,.41,'#39372e');b.box(table*.25,.018,.33,x,.8715,.41,'#c2ab80');
  for(let j=0;j<6;j++){
   const g=new THREE.SphereGeometry(1,6,3),p=g.attributes.position,values=[];
   const tone=new THREE.Color(['#e3c37d','#de8b3c','#bfcc7c'][i]);
   for(let k=0;k<p.count;k++){
    const t=p.getY(k),light=t<-.45?.42:t>.8?.87:1.21;
    values.push(tone.r*light,tone.g*light,tone.b*light);
    p.setY(k,t<-.45?-.5:t);
   }
   g.setAttribute('color',new THREE.Float32BufferAttribute(values,3));
   g.scale(.06,.042,.055);g.computeVertexNormals();
   b.shape(g,x+(j%2-.5)*.116,.9015,.307+Math.floor(j/2)*.102);
  }
  b.box(.26,.22,.025,x,.928,.65,'#b57d4b');b.print(.235,.19,x,.931,.635,2);
 }
 b.box(w*.23,.72,.44,cookerX,.36,.45,'#a5aaa5','metal');b.box(w*.25,.045,.46,cookerX,.75,.45,'#707c79','metal');
 b.shape(new THREE.CylinderGeometry(.15,.14,.17,10,1,true),cookerX,.85,.45,'#aaaaaa','metal');
 b.shape(new THREE.CylinderGeometry(.14,.14,.012,10),cookerX,.93,.45,'#6c4b28');
 b.box(.16,.018,.03,cookerX-.2,.89,.45,'#343b35');b.box(.11,.018,.025,cookerX+.19,.89,.45,'#343b35');
}

function iceDisplay(b){
 b.shape(new THREE.CylinderGeometry(.21,.23,.08,10),-.40,.04,.43,'#484b43');
 b.shape(new THREE.CylinderGeometry(.17,.11,.43,10),-.40,.295,.43,'#d2a346');
 // One continuous piped silhouette, seated in the lip of the cone.
 const cream=new THREE.CylinderGeometry(.002,.163,.48,14,12,true),p=cream.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=(p.getY(i)+.24)/.48,angle=Math.atan2(p.getZ(i),p.getX(i));
  const fold=.94+.12*Math.cos(angle-t*Math.PI*7);
  const radius=.162*(1-t*t)*Math.pow(Math.max(0,1-t),.48)*fold;
  p.setXYZ(i,Math.cos(angle)*radius-.032*t**4,p.getY(i),Math.sin(angle)*radius+.015*t**4);
 }
 cream.computeVertexNormals();b.shape(cream,-.40,.75,.43,'#f7f1df');
 b.box(.025,1.94,.025,.40,.97,.58,'#5b6259');b.box(.46,.025,.025,.18,1.94,.58,'#5b6259');
 b.print(.40,.62,.19,1.58,.56,3);
}

export function buildKeihanVideoMerchandise(assembly){
 const root=assembly?.root;if(!root||typeof assembly.walkHeight!=='function')return {built:false,reason:'Registered owners and final floor required'};
 const old=root.getObjectByName(NAME);if(old)return old.userData.runtime;
 const plan=planKeihanVideoMerchandise(assembly);if(!plan.length)return {built:false,reason:'No registered open video bays'};
 const group=new THREE.Group();group.name=NAME;
 const materials={color:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82}),print:new THREE.MeshStandardMaterial({map:atlas(),side:THREE.DoubleSide,roughness:.72}),metal:new THREE.MeshStandardMaterial({color:'#b3bbb7',metalness:.65,roughness:.36})};
 const detailGroups=[];
 for(const p of plan){const owner=new THREE.Group();owner.name=`${p.id} ${p.kind} bay ${p.bay}`;owner.position.set(...p.position);owner.rotation.y=p.yaw;owner.userData={detailRadius:28,sourceId:p.id,bay:p.bay,kind:p.kind,placement:'Inferred video merchandise; registered floor/frame; not surveyed inventory'};group.add(owner);detailGroups.push(owner);const b=batch(owner,materials);
  if(p.kind==='souvenirs')rack(b,p.width,p.id===REQUESTS[0].id?0:1);else if(p.kind==='food-table')foodTable(b,p.width);else iceDisplay(b);b.finish();
 }
 const meshes=detailGroups.flatMap(g=>g.children),stats={groups:detailGroups.length,drawBatches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),textures:1,collidersAdded:0,lightsAdded:0,sourceIds:[...new Set(plan.map(p=>p.id))],inferred:true};
 const runtime={built:true,group,detailGroups,stats};group.userData.runtime=runtime;root.add(group);return runtime;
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
