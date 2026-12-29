import {applyBottleGlass} from './bottle-glass.mjs';
import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original hand-drawn labels, informed by manufacturers' product pages and
// package photographs. No photographed label pixels or traced logos are used.
export const DRINK_PRODUCTS=Object.freeze([
 Object.freeze({id:'green-tea',name:'Green tea',color:'#81a85c',vessel:'bottle'}),
 Object.freeze({id:'water',name:'Water',color:'#78b7d5',vessel:'bottle'}),
 Object.freeze({id:'coffee',name:'Coffee',color:'#a87548',vessel:'can'}),
 Object.freeze({id:'citrus',name:'Citrus soda',color:'#e5b94e',vessel:'bottle'}),
 Object.freeze({id:'hojicha',name:'Roasted tea',color:'#a4683c',vessel:'bottle',body:'#8a4a22',cap:'#5b2f1c',price:0}),
 Object.freeze({id:'sports',name:'Sports drink',color:'#8fc3e0',vessel:'bottle',body:'#e6ecec',cap:'#f4f6f5',price:3}),
 Object.freeze({id:'milk-tea',name:'Milk tea',color:'#d6ab7c',vessel:'bottle',body:'#c89768',cap:'#f3ead6',price:3}),
 Object.freeze({id:'corn-soup',name:'Corn soup',color:'#f0c23c',vessel:'can',price:2}),
]);

function drawLabels(c){
 c.textAlign='center';c.textBaseline='middle';
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const text=(value,x,y,size,color='#142322',font='sans-serif',width=230)=>{c.fillStyle=color;c.font=`bold ${size}px ${font}`;c.fillText(value,x,y,width);};
 const disk=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 // The unwrapped circumference is much wider than the label is tall. Counter
 // that physical aspect ratio while drawing, so glyphs and circles are not
 // stretched on the curved face. Backgrounds remain continuous at the seam.
 const front=(center,squeeze,draw)=>{c.save();c.translate(center,0);c.scale(squeeze,1);c.translate(-center,0);draw();c.restore();};
 // Oi Ocha: long green sleeve with a green cap and amber tea showing above.
 rect('#76b83e',0,0,256,512);rect('#9bd15c',0,18,256,44);rect('#68a833',0,459,256,20);
 for(let x=10;x<256;x+=8)rect('rgba(255,255,255,.035)',x,70,1,376);
 front(128,.292,()=>{
  text('伊藤園',128,43,34,'#285b25','serif');disk('#d64b32',53,110,27);text('日本',53,110,19,'#fff7db','serif',48);
  for(const [i,ch] of Array.from('お〜い').entries())text(ch,180,124+i*55,62,'#154622','serif',90);
  for(const [i,ch] of Array.from('お茶').entries())text(ch,79,242+i*69,72,'#154622','serif',90);
  text('Oi Ocha',128,421,38,'#285c2c','serif');text('GREEN TEA',128,452,19,'#305d2d');
 });
 // Oishii Mizu: short white/blue sleeve and a cool water-ring motif.
 rect('#f5fbfa',256,0,256,512);rect('#398eb8',256,75,256,340);rect('#d4eef1',256,91,256,305);
 front(384,.169,()=>{
  disk('#9ed5e3',384,246,177);disk('#c5e8ec',384,246,135);disk('#edf9f7',384,246,92);
  text('Asahi',384,54,44,'#2476a5');text('おいしい水',384,139,44,'#154f80','serif');
  text('水',384,253,142,'#168b9f','serif');text('天然水',384,353,48,'#145b8b','serif');
  text('NATURAL WATER',384,400,20,'#236683');text('600 ml',384,461,28,'#1677a1');
 });
 // BOSS Black: original typographic treatment on printed black metal.
 rect('#14191a',512,0,256,512);rect('#bf9b48',512,18,256,9);rect('#bf9b48',512,485,256,9);
 front(640,.272,()=>{
  rect('#bd9845',523,45,14,416);text('SUNTORY COFFEE',640,70,25,'#e7dfcc');text('BOSS',640,145,86,'#f3f1e9','serif');
  disk('#e1d8c0',640,226,49);disk('#303631',640,226,39);text('COFFEE',640,226,17,'#eee4c9',undefined,76);
  text('BLACK',640,319,77,'#f2f1e8','serif');text('無糖',640,390,40,'#e4e0d2','serif');text('185 g',640,449,24,'#d4cbb8');
 });
 // Chelate Lemon: a white label on a small green bottle, with a lemon graphic.
 rect('#f6f5e8',768,0,256,512);rect('#e9eed7',768,458,256,54);
 front(896,.224,()=>{
  text('POKKA',896,52,30,'#a8432e');disk('#f3d329',896,174,90);
  c.fillStyle='#71a333';c.beginPath();c.ellipse(957,108,14,28,.7,0,Math.PI*2);c.fill();
  rect('#68a13f',884,126,24,94);rect('#68a13f',849,161,94,24);
  text('キレートレモン',896,293,45,'#252f28','serif');text('Vitamin C',896,353,38,'#5d963e');
  text('Sparkling',896,408,29,'#547e41','serif');text('LEMON',896,459,26,'#6b8649');
 });
 // Four more shelves of original labels: roasted tea, an isotonic drink,
 // milk tea and the canned corn soup sold hot in the cold months.
 rect('#7a3d1d',1024,0,256,512);rect('#f1dfba',1024,96,256,300);rect('#c98a4b',1024,88,256,8);rect('#c98a4b',1024,396,256,8);
 for(let x=1030;x<1280;x+=12)rect('#8a4a2214',x,96,3,300);
 front(1152,.292,()=>{
  text('京の番茶',1152,52,36,'#f6dfb0','serif');
  for(const [i,ch] of Array.from('ほうじ').entries())text(ch,1205,146+i*62,64,'#4a2010','serif',90);
  text('茶',1098,256,92,'#4a2010','serif',110);disk('#b8402c',1098,350,24);text('香',1098,350,28,'#fff1d2','serif',40);
  text('ROASTED GREEN TEA',1152,446,24,'#f6dfb0');
 });
 rect('#f8fbfb',1280,0,256,512);rect('#1f6fb8',1280,150,256,212);rect('#7fc1e6',1280,138,256,12);rect('#7fc1e6',1280,362,256,12);
 front(1408,.24,()=>{
  text('ION WATER',1408,72,42,'#1f6fb8');text('スポーツ',1408,205,62,'#ffffff');text('ドリンク',1408,275,62,'#ffffff');
  text('水分補給',1408,332,34,'#cfe9f8');text('500 ml',1408,440,34,'#1f6fb8');
 });
 rect('#f4e6cb',1536,0,256,512);rect('#7d2f35',1536,60,256,86);rect('#7d2f35',1536,430,256,30);rect('#c9a254',1536,146,256,7);rect('#c9a254',1536,423,256,7);
 front(1664,.292,()=>{
  text('ROYAL',1664,103,58,'#f8ecd2','serif');text('ミルク',1664,212,72,'#5a2520','serif');text('ティー',1664,292,72,'#5a2520','serif');
  text('Milk Tea',1664,372,42,'#8c4a35','serif');text('HOT / COLD',1664,445,22,'#f8ecd2');
 });
 rect('#f3c02f',1792,0,256,512);rect('#fff4cf',1792,322,256,138);rect('#c23a26',1792,60,256,88);
 front(1920,.272,()=>{
  text('つぶつぶ',1920,104,52,'#fff6dc');text('コーン',1920,198,66,'#8c2a18');text('スープ',1920,268,66,'#8c2a18');
  for(let i=0;i<21;i++)disk(i%2?'#f6b81c':'#ffd451',1840+(i%7)*27,350+(i/7|0)*25,14);
  text('CORN SOUP',1920,436,28,'#8c2a18');text('190 g',1920,486,24,'#8c2a18');
 });
}

function createAtlas(doc){
 if(!doc?.createElement){const t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;return t;}
 const canvas=doc.createElement('canvas');canvas.width=2048;canvas.height=512;const c=canvas.getContext('2d');
 if(!c){const t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;return t;}
 drawLabels(c);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return sharpPrint(texture,drawLabels,1.5);
}

function applyAtlas(geometry,index){
 const uv=geometry.attributes.uv;
 // Leave a gutter between neighboring products at lower mip levels.
 for(let i=0;i<uv.count;i++)uv.setX(i,(index+.015+uv.getX(i)*.97)/DRINK_PRODUCTS.length);
 return geometry;
}

function capGeometry(radius,height,y,radial,detail){
 const geometry=new THREE.CylinderGeometry(radius,radius,height,radial);
 if(detail){const vertices=geometry.attributes.position;for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),z=vertices.getZ(i);
  if(Math.hypot(x,z)>radius*.8&&Math.cos(Math.atan2(x,z)*8)<0){vertices.setX(i,x*.97);vertices.setZ(i,z*.97);}
 }geometry.computeVertexNormals();}
 return geometry.translate(0,y,0);
}

// Only a drink in the tray or the player's hand needs the rolled neck.
// Recess the drink below the inner rim and tint the meniscus at its edge.
function bottleMouth(put,water,citrus,radial){
 const r=citrus?.012:.014,y=citrus?.113:.184,inside=r-.0031,top=y+.004;
 const ring=[[r,y],[r+.0005,y+.001],[r-.0002,top],[inside,top],[inside,y-.002]];
 const rim=new THREE.LatheGeometry(ring.map(([x,h])=>new THREE.Vector2(x,h)),radial);
 put(rim,'drinkBody',citrus?'#96a95a':water?'#e3f3f2':'#eee1bb');
 const shade=new THREE.RingGeometry(inside*.84,inside,radial);
 put(shade.rotateX(-Math.PI/2).translate(0,y-.0015,0),'drinkBody','#14251b');
 const liquid=new THREE.CircleGeometry(inside*.84,radial).rotateX(-Math.PI/2).translate(0,y-.0015,0);
 put(liquid,'drinkBody',citrus?'#a39327':water?'#316b82':'#965621');
 const shine=new THREE.RingGeometry(inside*.63,inside*.79,6,1,.08,1.82);
 put(shine.rotateX(-Math.PI/2).translate(0,y-.0012,0),'drinkBody',citrus?'#fde669':water?'#96c8d2':'#fcd688');
}

// A scored oval covers the pour opening. When the ring is lifted the
// hinged piece tips down through the lid, uncovering the dark oval.
function canOpening(put){
 const oval=()=>new THREE.CircleGeometry(.0068,12).scale(1.12,1,1).rotateX(-Math.PI/2);
 put(oval().translate(0,.1065,.011),'drinkMetal','#35241e');
 put(oval().translate(0,0,.011),'drinkTab','#c3c3ba');
 const handle=new THREE.RingGeometry(.0034,.0063,12).scale(.85,1,1).rotateX(-Math.PI/2);
 put(handle.translate(0,.0007,-.008),'drinkTab','#ffffff');
 put(new THREE.BoxGeometry(.008,.001,.009).translate(0,.00035,.001),'drinkTab','#ebebeb');
 put(new THREE.CylinderGeometry(.002,.002,.001,8).translate(0,.001,0),'drinkTab','#aaa89f');
}

function vesselParts(product,index,display=false){
 const pieces=[],put=(geometry,key,color)=>pieces.push({geometry,key,color});
 const radial=display?12:16;
 if(product.vessel==='bottle'){
  const citrus=product.id==='citrus',water=['water','sports'].includes(product.id),radius=citrus?.0235:water?.031:.033;
  const body=product.body??(citrus?'#52742f':water?'#d0e3e6':'#c2a964');
  const cap=product.cap??(citrus?'#e3c538':water?'#3b91ca':'#a1cc42');
  let points,labelBottom,labelHeight;
  if(citrus){
   // The 155 ml glass bottle has a short shoulder and a small yellow crown cap.
   points=[[.016,0],[.022,.002],[radius,.005],[radius,.082],[.0225,.091],[.019,.099],[.013,.106],[.012,.110],[.012,.113]];
   labelBottom=.016;labelHeight=.066;
  }else{
   // PET shoulder, neck ring and gently molded lower grip/base.
   const base=water?(display?[[.020,0],[.027,.002],[radius,.006],[radius*.96,.021],[radius,.027],[radius*.96,.039],[radius,.052]]:[[.020,0],[.027,.002],[radius,.006],[radius*.97,.010],[radius,.015],[radius*.96,.021],[radius,.027],[radius*.96,.033],[radius,.039],[radius*.97,.045],[radius,.052]]):
    [[.020,0],[.029,.002],[radius,.006],[radius*.96,.012],[radius,.018],[radius,.026]];
   points=[...base,[radius,.141],[radius*.98,.149],[radius*.89,.157],[.022,.172],[.014,.180],[.014,.184]];
   labelBottom=product.id==='sports'?.058:water?.073:.022;labelHeight=product.id==='sports'?.081:water?.066:.121;
  }
  const liquid=new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),radial);
  // Height over fill level: the shading leaves an air gap below the cap.
  const heights=liquid.attributes.position,fill=citrus?.100:.170;
  for(let i=0;i<heights.count;i++)liquid.attributes.uv.setY(i,heights.getY(i)/fill);
  put(liquid,'drinkLiquid',body);
  const capRadius=citrus?.013:.015,capHeight=citrus?.010:.015,capY=citrus?.117:.1915;
  put(capGeometry(capRadius,capHeight,capY,display?radial:16,!display),display?'drinkBody':'drinkCap',cap);
  if(!display)bottleMouth(put,water,citrus,radial);
  const label=new THREE.CylinderGeometry(radius+.00035,radius+.00035,labelHeight,radial,1,true).rotateY(Math.PI).translate(0,labelBottom+labelHeight/2,0);
  put(applyAtlas(label,index),'drinkLabel');
 }else{
  const radius=.026;
  // Rolled metal rims, a subtly inset lid and a printed, nonmetallic sleeve.
  const points=[[.022,0],[.025,.002],[radius,.006],[radius,.097],[.024,.102],[.025,.104],[.023,.105]];
  if(!display)points.push([.0254,.1063],[.0245,.1075],[.0228,.1072],[.022,.1062]);
  put(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),radial),'drinkMetal',display?null:'#ffffff');
  put(new THREE.CylinderGeometry(.0225,.0225,.0015,radial).translate(0,.1055,0),'drinkMetal',display?null:'#ffffff');
  if(!display)canOpening(put);
  const label=new THREE.CylinderGeometry(radius+.00035,radius+.00035,.089,radial,1,true).rotateY(Math.PI).translate(0,.052,0);
  put(applyAtlas(label,index),'drinkLabel');
 }
 return pieces;
}

function makeTemplate(product,index,materials,display=false){
 const byMaterial=new Map();
 for(const {geometry:source,key,color} of vesselParts(product,index,display)){
  const geometry=display&&source.index?source.toNonIndexed():source;if(geometry!==source)source.dispose();
  if(color){const c=new THREE.Color(color),values=new Float32Array(geometry.attributes.position.count*3);for(let i=0;i<values.length;i+=3){values[i]=c.r;values[i+1]=c.g;values[i+2]=c.b;}geometry.setAttribute('color',new THREE.BufferAttribute(values,3));}
  if(!byMaterial.has(key))byMaterial.set(key,[]);byMaterial.get(key).push(geometry);
 }
 const template=new THREE.Group();template.name=`Drink ${product.id}`;template.userData.productId=product.id;
 for(const [key,parts] of byMaterial){
  const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());
  const material=key==='drinkCap'?materials.drinkBody:key==='drinkTab'?materials.drinkMetal:materials[key];
  const mesh=new THREE.Mesh(merged,material);mesh.name=key;if(key==='drinkTab')mesh.position.y=.107;template.add(mesh);
 }
 return template;
}

// One resource owner supplies immutable templates. Callers may remove clones,
// but only this owner disposes geometries, materials and the shared atlas.
export function createDrinkVesselResources({document:doc=globalThis.document}={}){
 const atlas=createAtlas(doc),materials={
  drinkBody:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0}),
  // Same liquid twice: in the hand it only takes the scene's light, in a
  // machine the panel behind the shelf also shines through it.
  drinkLiquid:applyBottleGlass(new THREE.MeshStandardMaterial({name:'Drink in the hand',vertexColors:true,roughness:.38}),{glow:.04,diffuse:1.15}),
  drinkBacklit:applyBottleGlass(new THREE.MeshStandardMaterial({name:'Drink on a lit shelf',vertexColors:true,roughness:.42}),{glow:.62,diffuse:.45}),
  drinkMetal:new THREE.MeshStandardMaterial({color:'#c7cbc7',vertexColors:true,roughness:.3,metalness:.72}),
  drinkLabel:new THREE.MeshStandardMaterial({map:atlas,roughness:.66}),
 };
 const templates=new Map(DRINK_PRODUCTS.map((product,index)=>[product.id,makeTemplate(product,index,materials)]));
 const displayTemplates=new Map(DRINK_PRODUCTS.map((product,index)=>[product.id,makeTemplate(product,index,materials,true)]));let disposed=false;
 return {atlas,materials,
  create(productId){
   const template=disposed?null:templates.get(productId);if(!template)return null;
   const model=template.clone(true),cap=model.getObjectByName('drinkCap'),tab=model.getObjectByName('drinkTab');
   // Closure geometry/materials are shared; updates only change transforms.
   model.userData.setOpenProgress=value=>{
    const progress=Math.max(0,Math.min(1,Number(value)||0));
    if(cap){
     // Keep the cap on the bottle axis until it clears the raised lip.
     const free=THREE.MathUtils.smoothstep(progress,.53,1);
     cap.position.set(.016*free,.010*progress+.008*free,0);
     cap.rotation.y=-Math.PI*progress;
     cap.visible=progress<1;
    }
    if(tab)tab.rotation.x=.16*progress+1.02*Math.sin(Math.PI*progress);
   };
   return model;
  },
  append(batch,productId,{position=[0,0,0]}={}){
   const template=disposed?null:displayTemplates.get(productId);if(!template)return false;
   for(const mesh of template.children){const key={drinkBody:'color',drinkMetal:'metal',drinkLiquid:'drinkBacklit'}[mesh.name]??'drinkLabel';batch.put(mesh.geometry.clone().translate(...position),key);}
   return true;
  },
  dispose(){if(disposed)return;disposed=true;for(const collection of [templates,displayTemplates]){for(const template of collection.values())template.traverse(o=>o.geometry?.dispose());collection.clear();}for(const material of Object.values(materials))material.dispose();atlas.dispose();}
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
