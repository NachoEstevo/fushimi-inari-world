import * as THREE from 'three';
import {STREET_FOOD_MENUS} from './street-food-state.mjs';
import {beefSkewer} from './keihan-yatai-grill.mjs';

// Original geometry; no copied branding or photo pixels. Hogyokudo's fox
// senbei: https://kyoto-okashi.jp/shop/fushimi_hogyokudo/
// Kyozuan's tofu and matcha: https://kyouzuan-hushimiinariten.take-eats.jp/
// Dango are sold on the approach: https://hirano-seishoan.com/fushimiinari/shop/
// The anonymous grill is interpretive, not an attribution to that business.
export const STREET_FOOD_ITEMS=Object.freeze(Object.fromEntries(
 Object.entries(STREET_FOOD_MENUS).map(([kind,menu])=>[kind,Object.freeze(menu.map(item=>item.id))])
));

export function foxWaferOutline(bitten=false){
 const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.028,.001,.043,.020);
 s.quadraticCurveTo(.054,.036,.055,.065);
 if(bitten){
  // An irregular bitten edge belongs only to the prebuilt partial serving.
  s.quadraticCurveTo(.044,.059,.036,.066);s.quadraticCurveTo(.025,.057,.015,.065);
  s.quadraticCurveTo(.004,.057,-.006,.064);s.quadraticCurveTo(-.017,.057,-.027,.065);
  s.quadraticCurveTo(-.040,.058,-.055,.065);
 }else{
  s.quadraticCurveTo(.058,.086,.060,.103);s.quadraticCurveTo(.056,.122,.046,.132);
  s.quadraticCurveTo(.033,.127,.020,.108);s.quadraticCurveTo(0,.116,-.020,.108);
  s.quadraticCurveTo(-.033,.127,-.046,.132);s.quadraticCurveTo(-.056,.122,-.060,.103);
  s.quadraticCurveTo(-.058,.086,-.055,.065);
 }
 s.quadraticCurveTo(-.054,.036,-.043,.020);s.quadraticCurveTo(-.028,.001,0,0);s.closePath();return s;
}

// The association's photograph shows a raised brow, tapered nose and
// toasted edges left by the iron mould: /2021/12/hogyokudo_item01.jpg.
function pressedHeight(x,y){
 const ox=x/.046,oy=(y-.061)/.049,r=ox*ox+oy*oy;
 const face=Math.max(0,1-r);
 const muzzle=Math.exp(-((x/.015)**2+((y-.040)/.019)**2));
 const brow=Math.exp(-(((Math.abs(x)-.024)/.017)**2+((y-.081)/.014)**2));
 return .00368+face*(.007+.013*muzzle+.006*brow);
}
function maskRelief(bitten,variant){
 const pos=[],color=[],uv=[],index=[],gold=new THREE.Color('#f3c079'),brown=new THREE.Color('#aa6738'),shade=new THREE.Color();
 const rings=5,steps=bitten?10:20;
 for(let row=0;row<=rings;row++)for(let j=0;j<=steps;j++){
  const r=row/rings,angle=bitten?Math.PI+j*Math.PI/steps:j*2*Math.PI/steps;
  const x=.046*r*Math.cos(angle),y=.061+.049*r*Math.sin(angle);
  pos.push(x,y,pressedHeight(x,y));uv.push((x+.06)/.12,y/.133);
  const toast=.07+.59*r**3+.14*Math.sin(x*135+variant)*Math.cos(y*123+variant*.8);
  shade.copy(gold).lerp(brown,toast);color.push(shade.r,shade.g,shade.b);
  if(row&&j){
   const a=row*(steps+1)+j-1,b=a+1,c=a-(steps+1),d=c+1;
   if(row>1)index.push(c,a,d);index.push(d,a,b);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();return g;
}

function faceRibbon(side,kind){
 const s=new THREE.Shape(),x=value=>side*value;
 if(kind==='eye'){
  s.moveTo(x(.008),.076);s.quadraticCurveTo(x(.023),.097,x(.045),.088);
  s.quadraticCurveTo(x(.029),.088,x(.008),.076);
 }else if(kind==='brow'){
  s.moveTo(x(.009),.082);s.quadraticCurveTo(x(.024),.105,x(.046),.094);
  s.quadraticCurveTo(x(.027),.099,x(.009),.082);
 }else{
  s.moveTo(0,.032);s.quadraticCurveTo(x(.018),.018,x(.035),.035);
  s.quadraticCurveTo(x(.020),.023,0,.035);
 }
 s.closePath();const geometry=new THREE.ShapeGeometry(s,6),p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  p.setZ(i,pressedHeight(p.getX(i),p.getY(i))+.00036);
 }
 return geometry;
}

function foxSenbei(add,packaged,variant){
 // Intact and bitten wafers are prebuilt; changing bites only toggles stages.
 for(const [bitten,stage] of packaged?[[true,1],[false,2]]:[[false,2]]){
  const body=new THREE.ExtrudeGeometry(foxWaferOutline(bitten),{depth:.006,bevelEnabled:true,bevelThickness:.0007,bevelSize:.0007,bevelSegments:1,steps:1,curveSegments:3}).translate(0,0,-.003);
  const p=body.attributes.position,colors=[],light=new THREE.Color('#e5b06b'),toast=new THREE.Color('#975527'),shade=new THREE.Color();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   body.attributes.uv.setXY(i,(x+.06)/.12,y/.133);
   const t=(z<.003?.61:.15)+.13*Math.sin(90*x+variant)*Math.cos(70*y-variant);
   shade.copy(light).lerp(toast,t);colors.push(shade.r,shade.g,shade.b);
  }
  body.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const relief=maskRelief(bitten,variant);
  body.userData.foodFinish=relief.userData.foodFinish='senbei';
  add(body,'color','#cfa168',stage);
  add(relief,'color','#d3a873',stage);
 }
 for(const side of [-1,1]){
  add(faceRibbon(side,'eye'),'color','#704728',2);
  add(faceRibbon(side,'brow'),'color','#a87749',2);
  add(faceRibbon(side,'mouth'),'color','#98643d',2);
  if(packaged)add(faceRibbon(side,'mouth'),'color','#98643d',1);
 }
 const nose=()=>new THREE.CircleGeometry(.0035,6).scale(1,.72,1).translate(0,.036,pressedHeight(0,.036)+.0005);
 add(nose(),'color','#704728',2);if(packaged)add(nose(),'color','#704728',1);
 if(packaged){
  const paper=new THREE.BoxGeometry(.085,.023,.02).translate(0,.0115,0);
  const p=paper.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<.001)p.setX(i,p.getX(i)*.84);
  paper.computeVertexNormals();paper.userData.foodFinish='paper';
  add(paper,'color','#fcebd4',0);
 }
}

// The three bite stages share one continuous helical seam. Use a
// radial frame through the whole spiral so that the section does not
// rotate independently on each turn. A small curl hides the cone tip.
function creamTurn(tier,tint,packaged){
 const points=[],shades=[],cream=new THREE.Color(tint);
 const angle=t=>7*Math.PI*(t-.46*Math.max(0,t-.86)**2/.14);
 for(let i=0;i<=16;i++){
  const t=(tier+i/16)/3,r=.0295*(1-t),a=angle(t);
  const curl=THREE.MathUtils.smoothstep(t,.905,1);
  points.push(new THREE.Vector3(Math.cos(a)*r+.005*curl,.1+.094*t*(1.18-.18*t)+.007*curl,Math.sin(a)*r));
 }
 const tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,1,6,false);
 const {position,normal}=tube.attributes;
 for(let i=0;i<=16;i++){
  const t=(tier+i/16)/3,a=angle(t),center=points[i];
  const lift=Math.PI*.5*THREE.MathUtils.smoothstep(t,.77,.97);
  const taper=Math.min(1,(1-t)*7.4+.009);
  const radius=.014*(1-.34*t)*taper,height=.022*(1-.20*t)*taper;
  for(let j=0;j<=6;j++){
   const v=j*Math.PI/3,n=i*7+j,up=-Math.sin(v)*Math.cos(lift);
   const along=Math.sin(v)*Math.sin(lift);
   const dx=Math.cos(a)*Math.cos(v)-Math.sin(a)*along,dz=Math.sin(a)*Math.cos(v)+Math.cos(a)*along;
   position.setXYZ(n,center.x+dx*radius,center.y+up*height,center.z+dz*radius);
   normal.setXYZ(n,dx,up,dz);
   const light=1.08+.27*up-.15*Math.max(0,-up);
   shades.push(Math.min(1,cream.r*light),Math.min(1,cream.g*light),Math.min(1,cream.b*light));
  }
 }
 if(packaged&&tier<2){
  // Close the end that becomes visible after the next bite.
  const index=Array.from(tube.index.array),k=16*7;
  for(let i=1;i<5;i++)index.push(k,k+i+1,k+i);
  tube.setIndex(index);
 }
 tube.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
 return tube;
}

function softServe(add,item,packaged,ina){
 // Original molded wafer cup, with a narrower foot and a flared collar,
 // like the Fushimi store's own upside-down cone photograph.
 // The Hommachi kiosk serves a taller, lighter matcha swirl in a
 // paper-wrapped fluted cone. See https://kyotopi.jp/articles/Dnvop
 const profile=ina?[[.011,0],[.021,.058],[.025,.068],[.028,.069],[.031,.084],[.041,.102],
  [.047,.109],[.048,.114],[.046,.117],[.042,.117]]:[[.021,0],[.022,.008],[.029,.020],[.031,.055],[.039,.065],[.046,.074],[.045,.084],[.048,.089],[.046,.094],[.042,.094]];
 const cup=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),18);
 const p=cup.attributes.position,colors=[],biscuit=new THREE.Color('#eebf77'),baked=new THREE.Color('#a66037'),shade=new THREE.Color();
 for(let i=0;i<p.count;i++){
  const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),rib=.5+.5*Math.sin(a*9);
  const r=y>.018&&y<.068?1+.035*rib:1;
  p.setXYZ(i,p.getX(i)*r,y,p.getZ(i)*r);cup.attributes.uv.setY(i,y/(ina?.117:.094));
  shade.copy(biscuit).lerp(baked,.05+.35*rib+(Math.abs(y-.074)<.001||Math.abs(y-.084)<.001||y<.009?.31:0));colors.push(shade.r,shade.g,shade.b);
 }
 cup.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));cup.computeVertexNormals();
 cup.userData.foodFinish='wafer';add(cup,'color','#dbc5a1',0);
 if(ina){
  const sleeve=new THREE.CylinderGeometry(.026,.0125,.065,18).translate(0,.033,0);
  add(sleeve,'color','#fdf6e8',0);
  add(new THREE.CylinderGeometry(.0258,.025,.004,18).translate(0,.060,0),'color','#719364',0);
 }
 const tint=ina?'#aac664':item==='matcha'?'#8a9c6a':'#f2ebd6',radius=t=>.027*(1-t);
 for(let tier=0;tier<3;tier++){
  const from=tier/3,to=(tier+1)/3,h=.095/3;
  if(tier===0){
   // The first edible turn fills the mouth of the wafer. Its shoulder tucks
   // under the 42 mm inner lip and tapers into the spiral, in the same batch.
   const shoulder=[[.040,.088],[.0434,.092],[.0434,.0948],[.0418,.097],[.035,.1015],
    [radius(to),.1+h],[0,.1+h]];
   add(new THREE.LatheGeometry(shoulder.map(([r,y])=>new THREE.Vector2(r,y)),18),'color',tint,1);
  }else add(new THREE.CylinderGeometry(radius(to),radius(from),h,10).translate(0,.10+(tier+.5)*h,0),'color',tint,tier+1);
  add(creamTurn(tier,tint,packaged),'color',tint,tier+1);
 }
}

function clipBand(polygon,height,keepAbove,slope,phase){
 const result=[],level=p=>p.y-p.x*slope-p.z*.04+.0010*Math.sin(p.x*135+p.z*80+phase+(keepAbove?0:1.7));
 for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length],da=level(a)-height,db=level(b)-height;
  const insideA=keepAbove?da>=0:da<=0,insideB=keepAbove?db>=0:db<=0;
  if(insideA)result.push(a);
  if(insideA!==insideB)result.push(a.clone().lerp(b,da/(da-db)));
 }
 return result;
}

// Clip broken, slightly uneven char patches against the actual rice facets.
// The 0.1 mm offset avoids z-fighting without adding a second transparent layer.
function grillMarks(ball,y,variant){
 const positions=ball.attributes.position,index=ball.index,triangle=new THREE.Triangle();
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),normal=new THREE.Vector3(),vertices=[],normals=[],uv=[],colors=[];
 const sectors=[
  [[0,1,3,4,6,7],[1,2,4,5,6,8]],
  [[0,2,3,5,6,7],[0,1,3,5,6,8]],
  [[1,2,4,5,6,8],[0,2,3,5,6,7]],
 ][variant];
 const light=new THREE.Color('#a06d3e'),dark=new THREE.Color('#673a21'),shade=new THREE.Color();
 for(let i=0;i<index.count;i+=3){
  a.fromBufferAttribute(positions,index.getX(i));b.fromBufferAttribute(positions,index.getX(i+1));c.fromBufferAttribute(positions,index.getX(i+2));
  triangle.set(a,b,c).getNormal(normal);
  const angle=(Math.atan2(normal.z,normal.x)+Math.PI*2)%(Math.PI*2),sector=Math.floor(angle/(Math.PI/6));
  for(const [band,[low,high,slope]] of [[y-.011,y-.008,.10],[y+.007,y+.0105,-.08]].entries()){
   if(!sectors[band].includes(sector))continue;
   const phase=variant*1.7+band*2.2;
   const poly=clipBand(clipBand([a.clone(),b.clone(),c.clone()],low,true,slope,phase),high,false,slope,phase);
   shade.copy(light).lerp(dark,.28+.28*(.5+.5*Math.sin(angle*7+phase)));
   for(let j=1;j+1<poly.length;j++)for(const point of [poly[0],poly[j],poly[j+1]]){
    vertices.push(point.x+normal.x*.0001,point.y+normal.y*.0001,point.z+normal.z*.0001);
    normals.push(normal.x,normal.y,normal.z);uv.push(0,0);colors.push(shade.r,shade.g,shade.b);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return geometry;
}

function dango(add,packaged){
 add(new THREE.CylinderGeometry(.003,.003,.23,6).translate(0,.115,0),'color','#ceb789',0);
 for(let i=0;i<3;i++){
  const y=.087+i*.049,stage=i+1,g=new THREE.SphereGeometry(.030,12,8),p=g.attributes.position;
  const cream=new THREE.Color('#dbba82'),caramel=new THREE.Color(i===1?'#92552b':'#a66632'),colors=[];
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),v=p.getY(j),z=p.getZ(j),tint=.20+.62*(.5+.5*Math.sin(x*110+z*70+i*1.2)*Math.cos(v*140-i));
   p.setXYZ(j,x*(i===1?.98:1.01)+.0009*Math.sin(v*80+i),v*(i===1?.90:.86)+y+.0006*Math.sin(x*95+z*70+i),z*(i===2?.94:.97));
   const color=cream.clone().lerp(caramel,tint);colors.push(color.r,color.g,color.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  g.userData.foodFinish='senbei';
  add(g,'glaze',i===1?'#c58e4f':'#dbb979',stage);
  add(grillMarks(g,y,i),'color','#8b5b32',stage);
 }
 if(packaged){
  const grip=new THREE.CylinderGeometry(.019,.017,.028,8).translate(0,.014,0);
  grip.userData.foodFinish='paper';add(grip,'color','#fcebd4',0);
 }
}

// Only the exposed outer edge of each lower biscuit in the pile is visible.
function waferStackRims(){
 const edge=foxWaferOutline().getPoints(2);edge.pop();
 const pos=[],uv=[],colors=[],dark=new THREE.Color('#925832'),amber=new THREE.Color('#c48a52');
 for(const [layer,tilt] of [[0,-.035],[1,.047]]){
  const co=Math.cos(tilt),si=Math.sin(tilt);
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length];
   const point=(p,k)=>[(p.x*co-(p.y-.067)*si)*k,(p.x*si+(p.y-.067)*co)*k+.067,-.016+layer*.006+(k===1?.0057:0)];
   for(const [p,k] of [[a,.96],[b,.96],[a,1],[a,1],[b,.96],[b,1]]){
    pos.push(...point(p,k));uv.push(0,0);const shade=k===1?amber:dark;colors.push(shade.r,shade.g,shade.b);
   }
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}

// Pose is applied before placement: upright serving, a fox wafer resting face
// up, or a skewer lying across a grill. Stage 0 is the inedible support.
export function appendStreetFood(batch,kind,item,{position=[0,0,0],pose='upright',packaged=false,variant=0,scale=1}={}){
 if(!STREET_FOOD_ITEMS[kind]?.includes(item))return false;
 const pieces=[],add=(geometry,key,color,stage=0)=>pieces.push({geometry,key,color,stage});
 if(kind==='senbei')foxSenbei(add,packaged,variant);
 else if(kind==='soft-serve'||kind==='ina')softServe(add,item,packaged,kind==='ina');
 else if(kind==='yatai')beefSkewer(add,packaged,variant);
 else dango(add,packaged);
 if(kind==='senbei'&&pose==='stack')add(waferStackRims(),'color','#ad7849');
 for(const {geometry,key,color,stage} of pieces){
  if(kind==='ina'&&stage>0)geometry.translate(0,-.094,0).scale(1,1.105,1).translate(0,.117,0);
  if(kind==='grill')geometry.scale(.8,.8,.8);
  if(pose==='flat')geometry.rotateX(-Math.PI/2).translate(0,.0037,0);
  else if(pose==='stack')geometry.rotateY(Math.PI).rotateX(Math.PI/2).translate(0,.016,0);
  else if(pose==='rack')geometry.rotateY(Math.PI).rotateX(.56).translate(0,.0037,0);
  else if(pose==='horizontal'){geometry.rotateZ(-Math.PI/2);if(kind==='grill')geometry.translate(.023,-.006,0);}
  else if(kind==='senbei'&&stage>0)geometry.translate(0,.0007,0);
  if(scale!==1)geometry.scale(scale,scale,scale);
  geometry.translate(...position);batch.put(geometry,key,color,stage);
 }
 return true;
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
