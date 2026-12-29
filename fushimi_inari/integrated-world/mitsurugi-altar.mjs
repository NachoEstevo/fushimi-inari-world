import * as THREE from 'three';
import {refineMitsurugiPavilion} from './mitsurugi-pavilion.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {sakakiVase,sakeBottle,fruitStand,friedTofu,waterJar,saltDish,cupSake} from './shrine-offering-set.mjs';

// The inherited altar was three black blocks with six bare cones. The frame
// keeps its place and size; joinery and offerings are drawn at true scale
// inside the horizontally compressed compound.
// Run it once the compound has its final horizontal scale.
export function dressMitsurugiAltar(compound,materials={}){
 if(!compound)return null;
 const near=(a,b)=>Math.abs(a-b)<.012,bounds=new Map();
 compound.updateWorldMatrix(true,true);const inverse=compound.matrixWorld.clone().invert(),matrix=new THREE.Matrix4();
 compound.traverse(mesh=>{if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
  mesh.geometry.computeBoundingBox();bounds.set(mesh,mesh.geometry.boundingBox.clone().applyMatrix4(matrix.multiplyMatrices(inverse,mesh.matrixWorld)));});
 const find=(w,h,d)=>[...bounds].filter(([,b])=>near(b.max.x-b.min.x,w)&&near(b.max.y-b.min.y,h)&&near(b.max.z-b.min.z,d));
 const tables=find(1.15,.88,.65),box=find(1.45,.68,.82),flasks=find(.16,.26,.16);
 if(tables.length!==2||box.length!==1||flasks.length!==6)return null;
 const dark=tables[0][0].material,{x:sx,z:sz}=compound.scale;
 // The bark map over a nearly black tint swallowed every edge in the shade.
 const frame=dark.clone();frame.name='Mitsurugi aged timber';frame.map=null;frame.color.set('#5f4331');frame.roughness=.88;
 for(const [mesh]of bounds)if(mesh.material===dark)mesh.material=frame;
 for(const [mesh]of [...tables,...box,...flasks])mesh.removeFromParent();
 const group=new THREE.Group();group.name='Mitsurugi altar';group.scale.set(1/sx,1,1/sz);compound.add(group);
 const panels=precinctPanels(),{face,box:put}=panels,light=0xb88b62,wood=0x926746,edge=0x5b3d2b;
 for(const [i,[,b]]of tables.entries()){
  const x=(b.min.x+b.max.x)/2*sx,z=(b.min.z+b.max.z)/2*sz,w=(b.max.x-b.min.x)*sx,d=(b.max.z-b.min.z)*sz,low=b.min.y,top=b.max.y;
  put(x,top-.022,z,w+.06,.044,d+.04,light);put(x,top-.085,z,w-.03,.075,d-.05,wood);
  put(x,low+.20,z,w-.05,.045,d-.07,wood);
  for(const s of [-1,1])for(const k of [-1,1])put(x+s*(w/2-.035),(low+top)/2-.05,z+k*(d/2-.04),.05,top-low-.10,.05,edge);
  const m=i?-1:1,back=z-d*.30,front=z+d*.30;
  // The tables are only 40 cm wide, so each holds half of the usual set.
  sakakiVase(face,x-m*w*.40,top,back,i,.85);
  if(i)fruitStand(face,x+m*w*.16,top,back+.01,true);else{sakeBottle(face,x-m*w*.06,top,back,true);sakeBottle(face,x+m*w*.24,top,back+.01,false);}
  if(i)friedTofu(face,x-m*w*.12,top,front-.005);else{waterJar(face,x-m*w*.24,top,front);saltDish(face,x+m*w*.04,top,front);}
  cupSake(face,x+m*w*.36,top,front);
 }
 {
  // Offering box: framed sides and a slatted top that coins fall through.
  const b=box[0][1],x=(b.min.x+b.max.x)/2*sx,z=(b.min.z+b.max.z)/2*sz,w=(b.max.x-b.min.x)*sx,d=(b.max.z-b.min.z)*sz,low=b.min.y,top=b.max.y,h=top-low;
  put(x,low+h/2-.02,z,w-.06,h-.08,d-.06,wood);put(x,low+.035,z,w,.07,d,edge);
  for(const s of [-1,1]){
   put(x+s*(w/2-.02),low+h/2,z,.045,h,d,edge);put(x,top-.04,z+s*(d/2-.02),w,.08,.045,light);
   for(const y of [.30,.72])put(x+s*(w/2-.06),low+h*y,z+d/2+.004,.075,.035,.012,0x3d3a34);
  }
  put(x,top-.075,z,w-.08,.012,d-.08,0x2b211b);
  for(let i=-3;i<=3;i++)put(x,top-.028,z+i*d*.125,w-.07,.036,.026,i%2?light:wood);
 }
 const candleLamps=dressCandleHouses(compound,materials);
 const connectBell=refineMitsurugiPavilion(compound,panels,materials);
 panels.finish(group,materials,'Mitsurugi altar and offerings');
 return {tables:2,offerings:9,candleLamps,connectBell};
}

// The authored house was a closed iron block with its candles hanging in front
// of a flat brown plane. Build the open cupboard around them: jambs, a sooted
// lining, a shelf with a drip tray under each row and a small eave. Dimensions
// are those of createRosokuCandleHouse(1.25,1.60,.62), in its own space.
function dressCandleHouses(compound,materials){
 const backs=[];
 compound.traverse(o=>{const p=o.geometry?.parameters;if(o.geometry?.type==='PlaneGeometry'&&Math.abs(p.width-1.1)<.01&&Math.abs(p.height-.607)<.01&&Math.abs(o.position.z-.313)<.01)backs.push(o);});
 const lamps=[],lining=backs.length?candlelitLining():null;
 for(const back of backs){
  const house=back.parent,panels=precinctPanels(),{face,box}=panels,iron=0x3b3836,edge=0x5a5550,brass=0x9c7a42;
  back.removeFromParent();house.add(new THREE.Mesh(lining.geometry,lining.material));
  house.updateWorldMatrix(true,false);lamps.push(new THREE.Vector3(0,1.12,.6).applyMatrix4(house.matrixWorld).toArray());
  for(const s of [-1,1]){box(s*.585,1.12,.365,.07,.70,.115,iron);box(s*.548,1.12,.412,.012,.66,.012,edge);}
  box(0,1.475,.365,1.24,.055,.115,iron);box(0,.783,.372,1.24,.045,.13,iron);
  for(const y of [.84,1.12]){
   box(0,y-.012,.352,1.10,.014,.085,edge);box(0,y-.001,.391,1.10,.022,.006,brass);
   // Shallow pans catch the wax under every candle.
   for(let c=-3;c<=3;c++)box(c*.1375,y-.001,.3224,.078,.007,.052,brass);
  }
  face([[-.70,1.585,.31],[.70,1.585,.31],[.70,1.515,.47],[-.70,1.515,.47]],edge);
  face([[-.70,1.515,.47],[.70,1.515,.47],[.70,1.49,.47],[-.70,1.49,.47]],iron);
  panels.finish(house,materials,'Mitsurugi candle cupboard');
 }
 return lamps;
}

// Light that the 14 flames throw on the sooted boards behind them, summed as
// small sources 6 cm in front of the lining. Below a row the shelf shades it.
function candlelitLining(){
 const geometry=new THREE.PlaneGeometry(1.1,.68,42,26).translate(0,1.135,.3145),p=geometry.attributes.position,color=new Float32Array(p.count*3),depth=.06;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);let light=.012;
  for(const [base,shelf]of [[1.04,1.12],[1.32,1.47]])for(let c=-3;c<=3;c++){
   const dx=x-c*.1375,dy=y-base,r2=dx*dx+dy*dy+depth*depth;
   light+=depth**3/(r2*Math.sqrt(r2))*(y>shelf?.12:y<base-.19?.2:1);
  }
  const soot=1-.45*Math.max(0,Math.min(1,(y-1)/.45)),v=Math.min(1,light*.62)*soot;
  color.set([v*.98,v*.47,v*.17],i*3);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(color,3));
 return {geometry,material:new THREE.MeshBasicMaterial({name:'Candlelit cupboard lining',vertexColors:true})};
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
