import * as THREE from 'three';
import {DRINK_PRODUCTS} from './drink-vessels.mjs';
import {drawTwoDown,twoDownLivery} from './vending-two-down.mjs';
import {coffeeLivery,drawCoffeeArt} from './vending-coffee.mjs';
import {curledFox} from './keihan-station-art.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// The original atlas contains both food and machine graphics. These cells are
// authored locally, with no photographed label or manufacturer asset pixels.
// Rows run from the hot shelf at the bottom to the tall bottles at the top.
const shelves=[
 ['coffee','corn-soup','coffee','corn-soup','citrus','citrus'],
 ['sports','milk-tea','water','green-tea','hojicha','sports'],
 ['green-tea','hojicha','water','sports','milk-tea','green-tea']
];
const PRICES={'green-tea':0,water:1,coffee:2,citrus:3};

export function drawVendingAtlas(c){
 drawCoffeeArt(c);drawTwoDown(c);
 c.fillStyle='#183349';c.fillRect(0,0,512,125);c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#f5f4e9';c.font='bold 47px sans-serif';c.fillText('お飲みもの',256,50);
 c.fillStyle='#b9dce5';c.font='22px sans-serif';c.fillText('冷たい飲みもの  ・  HOT & COLD',256,100);
 const prices=['¥160','¥130','¥140','¥150'];
 for(let i=0;i<4;i++){
  const x=i*128;c.fillStyle='#f6f5ed';c.fillRect(x,128,128,96);
  c.fillStyle=i===2?'#bd3b32':'#2478b0';c.fillRect(x+3,131,122,27);
  c.fillStyle='#ffffff';c.font='bold 16px sans-serif';c.fillText(i===2?'あたたか〜い':'つめた〜い',x+64,145);
  c.fillStyle='#17262a';c.font='bold 38px sans-serif';c.fillText(prices[i],x+64,186);
  c.fillStyle='#536166';c.font='13px sans-serif';c.fillText('税込',x+64,213);
 }
 c.fillStyle='#ebeee7';c.fillRect(0,224,512,30);c.fillStyle='#283c41';c.font='bold 15px sans-serif';
 for(const [i,label] of ['千円札','おつり','IC','取出口'].entries())c.fillText(label,i*128+64,239);
 c.fillStyle='#172b33';c.fillRect(0,256,512,80);c.fillStyle='#d5edbd';c.font='bold 25px sans-serif';c.fillText('お好きな飲みものをどうぞ',256,296);
 // Platform cabinet graphics occupy the unused bottom of the same cell.
 c.clearRect(0,339,512,173);curledFox(c,26,365,1.16,1);
 c.fillStyle='#f3f5e9';c.fillRect(192,368,32,32);
 c.fillStyle='#ece8df';c.fillRect(164,411,60,96);
 c.fillStyle='#eeb536';c.fillRect(164,411,60,12);c.fillRect(172,489,44,6);
 for(let i=0;i<10;i++){
  c.fillStyle=i===3?'#b35229':'#3d4446';c.fillRect(170,429+i*5.6,i%2?47:39,1.6);
 }
 // Backlit shelves. The prices and selection lamps are separate and still
 // anchored to the drink hit rectangles below.
 for(let row=0;row<3;row++){
  const y=346+55*row;
  for(let i=0;i<53;i++){
   const light=87-21*Math.sin(i*.062);
   // Neutral tubes; only the hot shelf is warm.
   c.fillStyle='hsl('+(row===0?35:196)+', '+(row===0?62:30)+'%, '+(light+6)+'%)';
   c.fillRect(232,y+i,278,1);
  }
  for(let col=0;col<6;col++){
   const x=232+46.3*col;
   c.fillStyle=row===0&&col<4?'#ffc98a8c':'#f4fbff66';c.fillRect(x+1,y+4,44,44);
   c.fillStyle='#ffffff9a';c.fillRect(x+3,y+4,3,43);
   c.fillStyle='#1c34456c';c.fillRect(x+2,y+48,41,3);
  }
  c.fillStyle='#fffede';c.fillRect(234,y+6,272,3);
 }
}

export function atlasRegion(geometry,x,y,width,height){
 const uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*width)/1024,1-(y+(1-uv.getY(i))*height)/1024);
 return geometry;
}

const buttonX=col=>-.37+col*.118;
const buttonY=row=>.851+row*.28;

function stationCabinet(b,finish){
 for(let row=0;row<3;row++){
  const y=buttonY(row);
  const print=finish==='coffee'&&row===1?[202,831,304,89]:[234,348+55*row,274,49];
  const shelf=atlasRegion(new THREE.PlaneGeometry(.736,.234),...print);
  b.put(shelf.translate(-.075,y+.166,.412),'print');
  b.box(.743,.083,.016,-.075,y+.015,.489,'metal');
  b.box(.734,.042,.009,-.075,y,.500,'color','#b9bfbb');
  for(let col=0;col<6;col++){
   const bezel=new THREE.CircleGeometry(1,12).scale(.046,.018,1);
   b.put(bezel.translate(buttonX(col),y,.509),'dark');
  }
 }
 if(!finish)for(const side of [-1,1])for(const [i,y]of [.42,.95,1.48].entries()){
  const mark=new THREE.PlaneGeometry(.536,.49),uv=mark.attributes.uv;
  if(i===1)for(let j=0;j<uv.count;j++)uv.setX(j,1-uv.getX(j));
  b.put(atlasRegion(mark,2,354,155,153).rotateY(side*Math.PI/2).translate(side*.521,y,0),'print');
 }
 // Recesses for payment, instructions and the lower delivery shutter.
 b.put(atlasRegion(new THREE.PlaneGeometry(.166,.204),164,411,60,96).translate(-.373,.630,.389),'print');
 b.box(.067,.016,.021,.438,.801,.433,'color','#ce5827');
 b.box(.077,.066,.023,.432,.457,.361,'color','#b3431f');
 b.put(atlasRegion(new THREE.PlaneGeometry(.083,.121),164,411,60,96).translate(.43,.565,.378),'print');
 b.box(.013,.028,.009,.388,1.202,.404,'color','#72da8c');
 b.box(.061,.008,.009,.447,1.203,.404,'color','#f0cb7f');
 b.box(.64,.119,.02,-.075,.44,.383,'color','#5f6664');
 for(const x of [-.39,.24])b.box(.018,.182,.032,x,.396,.409,'metal');
 for(const x of [-.489,.315])b.box(.032,1.09,.126,x,1.274,.42,'color',finish==='twodown'?'#302a28':'#293a52');
}

// Both geometry and hit rectangles come from the same shelf coordinates.
// The caller owns the returned objects and all geometry added to its batch.
export function appendVendingFace(b,spec,drinkResources,products){
 if(!spec.shell){
  b.put(new RoundedBoxGeometry(1.04,1.78,.70,2,.028).translate(0,.96,0),'color',spec.color);
  b.box(1.00,.11,.65,0,.07,0,'dark');
  for(const x of [-.43,.43])for(const z of [-.25,.25])b.cylinder(.035,.045,.08,x,.04,z,'metal');
 }
 b.box(.80,1.13,.035,-.075,1.24,.365,'white');
 const station=spec.existingCollider||spec.finish;
 if(station)stationCabinet(b,spec.finish);
 else b.put(atlasRegion(new THREE.PlaneGeometry(.73,.92),192,368,32,32).translate(-.075,1.29,.408),'print');
 const dark=spec.finish==='twodown';
 if(dark)twoDownLivery(b,atlasRegion,spec);
 else if(spec.finish==='coffee')coffeeLivery(b,atlasRegion);
 else b.put(atlasRegion(new THREE.PlaneGeometry(.72,station ? .076 : .13),0,0,512,125).translate(-.075,station?1.745:1.73,station ? .455 : .410),'print');
 b.put(new THREE.PlaneGeometry(.73,.94).translate(-.075,1.29,.494),'glass');
 for(const x of [-.452,.302])b.box(.012,.99,.018,x,1.29,.490,'metal');
 for(const y of [.795,1.785])b.box(.766,.012,.018,-.075,y,.490,'metal');
 const productButtons=[];
 for(let row=0;row<3;row++){
  const y=.98+row*.28;b.box(.73,.025,.10,-.075,y-.09,.42,'metal');
  for(let col=0;col<6;col++){
   const x=buttonX(col),drink=products.find(p=>p.id===shelves[row][col])??products[col%products.length],price=drink.price??PRICES[drink.id];
   drinkResources.append(b,drink.id,{position:[x,y-.0775,.445]});
   b.put(atlasRegion(new THREE.PlaneGeometry(.089,.039),price*128,128,128,96).translate(x,y-.085,.502),'print');
   const button=new THREE.CircleGeometry(1,12).scale(.037,.012,1).translate(x,buttonY(row),.511);
   if(station)b.put(button,'color',price===2?'#b83924':'#264e93');
   else b.put(button,'white');
   productButtons.push({productId:drink.id,position:[x,buttonY(row),.512],width:.074,height:.024});
  }
 }
 // Narrow service strip: status, coin slot, note acceptor, IC reader, return
 // lever and change tray; all details reuse existing material batches.
 b.put(new RoundedBoxGeometry(.14,.67,.055,1,.012).translate(.433,1.04,.372),'dark');
 b.box(.093,.044,.012,.433,1.31,.407,'color','#264b4a');
 b.box(.065,.055,.016,.433,1.12,.411,'metal');b.box(.052,.008,.018,.433,1.122,.423,'dark');
 b.box(.095,.051,.018,.433,1.01,.409,'white');b.box(.074,.008,.014,.433,1.014,.424,'dark');
 b.put(atlasRegion(new THREE.PlaneGeometry(.075,.015),0,224,128,30).translate(.433,.992,.423),'print');
 b.box(.091,.066,.015,.433,.90,.410,'color','#397f87');
 b.put(atlasRegion(new THREE.PlaneGeometry(.046,.018),256,224,128,30).translate(.433,.90,.420),'print');
 b.put(new THREE.CylinderGeometry(.025,.025,.014,12).rotateX(Math.PI/2).translate(.433,.80,.416),'metal');
 b.box(.10,.035,.018,.433,.70,.409,'metal');b.box(.078,.014,.018,.433,.70,.422,'dark');
 b.put(atlasRegion(new THREE.PlaneGeometry(.075,.015),128,224,128,30).translate(.433,.674,.420),'print');
 if(!dark){
 const message=new THREE.PlaneGeometry(station ? .507 : .82,.09);
 b.put(atlasRegion(message,0,256,512,80).translate(station ? .003 : -.075,.605,.375),'print');
 }
 // Recessed delivery opening and hinged upper lip, with the drink drawn just
 // in front when present so it can still be picked up by the visitor.
 b.box(.63,.22,.035,-.075,.40,.372,'dark');b.box(.66,.025,.14,-.075,.285,.41,'metal');
 b.box(.64,.018,.035,-.075,.512,.402,'white');b.box(.45,.012,.014,-.075,.485,.405,'metal');
 b.put(atlasRegion(new THREE.PlaneGeometry(.10,.018),384,224,128,30).translate(-.075,.465,.404),'print');
 b.box(.68,.17,.025,-.075,.13,.367,'color',spec.color);
 if(spec.color==='#bd3d31'){
  b.box(.10,.98,.018,-.485,1.29,.376,'white');
  const panel=new THREE.Shape();panel.moveTo(-.48,.27);panel.lineTo(-.32,.27);panel.lineTo(-.39,.52);panel.lineTo(-.48,.52);panel.closePath();
  b.put(new THREE.ShapeGeometry(panel).translate(0,0,.395),'white');
 }
 if(!dark)for(let i=0;i<6;i++)b.put(new THREE.BoxGeometry(.57,.011,.023).rotateX(-.30).translate(-.075,.073+i*.022,.383),'dark');
 b.box(.017,1.72,.025,.50,.99,.365,'metal');b.box(.09,.016,.025,.43,1.66,.389,'metal');
 return {productButtons,collectionTarget:{position:[-.075,.40,.409],width:.63,height:.22}};
}

// One draw highlights every instance of the selected product. Its buttons are
// contiguous in the buffer, so drawRange picks them out.
export function createVendingSelectionLamp(products=DRINK_PRODUCTS){
 const parts=[],ranges=[];let start=0;
 for(const {id}of products){
  const from=start;
  for(let row=0;row<3;row++)for(let col=0;col<6;col++)if(shelves[row][col]===id){
   const indexed=new THREE.CircleGeometry(1,12).scale(.033,.0085,1).translate(buttonX(col),buttonY(row),0);
   const geometry=indexed.toNonIndexed();indexed.dispose();parts.push(geometry);start+=geometry.attributes.position.count;
  }
  ranges.push([from,start-from]);
 }
 const geometry=mergeGeometries(parts,false);parts.forEach(part=>part.dispose());
 const lamp=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'#d8f3d7'}));
 lamp.position.z=.514;lamp.name='Selected product button';lamp.userData.ranges=ranges;
 setVendingSelectionLamp(lamp,0);
 return lamp;
}

export function setVendingSelectionLamp(lamp,index){
 lamp.geometry.setDrawRange(...lamp.userData.ranges[index]);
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
