import test from 'node:test';
import assert from 'node:assert/strict';
import {routeFrame,pointAlongRoute,installRoutePreview} from './route-preview.mjs';
import {profileData} from './route-profile.mjs';
import {createWalkingMap,mapBounds} from './walking-map.mjs';
import {installExplorationHUD} from './exploration-hud.mjs';

function fixture(){
 const records={labels:[],arcs:[],lines:[],rotations:[],paints:0,measured:0};
 const ctx={
  save(){},restore(){},setLineDash(){},beginPath(){},closePath(){},stroke(){},fill(){},
  translate(){},moveTo(x,y){records.lines.push([x,y]);},fillRect(){},strokeText(){},
  setTransform(...args){records.paints++;records.matrix=args;},
  measureText(name){records.measured++;return {width:name.length*9};},
  fillText(name){records.labels.push(name);},arc(x,y){records.arcs.push([x,y]);},
  rotate(n){records.rotations.push(n);},lineTo(x,y){records.lines.push([x,y]);}
 };
 const canvas={getContext:()=>ctx,width:600,height:360};
 const features={buildings:[],water:[],
  paths:[
   {points:[[-400,30,40],[400,30,40]],tags:{highway:'footway'}},
   {points:[[500,30,0],[700,30,0]],tags:{highway:'residential'}}
  ],
  pois:[
   {id:'backup',point:[-78,50,-49],tags:{name:'duplicate',religion:'shinto'}},
   {id:'view',point:[65,42,32],tags:{name:'山',natural:'peak','name:en':'Hill'}}
  ]
 };
 const assembly={spatial:{anchors:[
  {id:'romon',label:'original',target:[-80,50,-50]},
  {id:'audit_side',label:'test marker',target:[72,42,-45]}
 ]}};
 const draw=createWalkingMap({canvas,features,assembly});
 const camera={position:{x:0,z:0},quaternion:{x:0,y:0,z:0,w:1}};
 return {draw,camera,records,features,canvas,assembly};
}

test('long street segments are visible across the local map even with both ends offscreen',()=>{
 const {draw,camera,records:r,features}=fixture();
 assert.deepEqual(mapBounds(features.paths[0]),{left:-400,right:400,top:40,bottom:40,...features.paths[0]});
 draw(camera,320,[]);
 assert.deepEqual(r.matrix,[1.5,0,0,1.5,0,0]);
 assert.deepEqual(r.lines.slice(0,2),[[-300,170],[700,170]]);
 assert.ok(!r.lines.some(([x])=>x>=825));
 assert.deepEqual(r.labels,['Rōmon','Hill','N','50 m']);
 assert.ok(!r.arcs.some(([x,y])=>x===290&&y===63.75));
});

test('north stays up and a turn toward the east rotates the viewer clockwise',()=>{
 const {draw,camera,records:r}=fixture();
 const route=[];
 draw(camera,320,route);
 assert.ok(Math.abs(r.rotations[0])<1e-9);
 camera.quaternion.y=-Math.SQRT1_2;camera.quaternion.w=Math.SQRT1_2;
 draw(camera,320,route);
 assert.ok(Math.abs(r.rotations[1]-Math.PI/2)<1e-9);
 assert.equal(r.labels.filter(t=>t==='N').length,2);
});

test('the street map aligns both railway symbols with the actual platform limits',()=>{
 const {canvas,features,assembly,camera,records}=fixture();
 const station=x=>({spec:{
  platform1:{points:[[x-4,-25],[x-4,26],[x-6,26]]},
  platform2:{points:[[x+1,-26],[x+1,25],[x+4,25]]},
  track:{origin:[x,0],direction:[0,1],trackSpacing:3,local:(u,v)=>[x+u,v]}
 }});
 assembly.keihanStation=station(-20);assembly.inariStation=station(40);
 const draw=createWalkingMap({canvas,features,assembly});
 draw(camera,320,[]);
 for(const x of [-20,40]){
  const u=200+(x-1.5)*1.25;
  assert.ok(records.lines.some(([a,b],i)=>a===u&&b===87.5&&records.lines[i+1]?.[1]===152.5));
 }
});

test('idle map skips tiny movements and reuses metrics until the camera, scale or trail changes',()=>{
 const {draw,camera,records:r}=fixture(),route=[];
 draw(camera,320,route);
 const reads=r.measured;
 camera.position.x+=.1;camera.quaternion.y=.002;
 draw(camera,320,route);assert.equal(r.paints,1);
 camera.position.z+=.3;draw(camera,320,route);
 assert.equal(r.paints,2);assert.equal(r.measured,reads);
 route.push([0,0,0],[0,0,1]);
 draw(camera,320,route.slice());assert.equal(r.paints,3);
 draw(camera,1000,route);assert.equal(r.labels.at(-1),'100 m');
 draw(camera,2700,route);assert.equal(r.labels.at(-1),'500 m');
});

test('the HUD reuses relief across pans, zooms and turns while keeping the crop in bounds',t=>{
 const {canvas,features,assembly,camera}=fixture(),old=globalThis.document;
 const paints=[],crops=[],inks=[];
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  const c=fixture().canvas,ctx=c.getContext();
  ctx.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  ctx.putImageData=im=>inks.push(im.data);
  ctx.drawImage=(...args)=>paints.push(args);
  return c;
 }};
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
 const terrain={xmin:-10,zmin:-10,cols:3,rows:3,step:10,heights:[30,30,35,52,70,68,96,100,120]};
 const draw=createWalkingMap({canvas,features,assembly,terrain,theme:'ink'}),route=[];
 canvas.getContext().drawImage=(...args)=>crops.push(args);
 draw(camera,320,route);
 camera.position.x=20;draw(camera,320,route);
 camera.quaternion.y=.3;draw(camera,320,route);
 assert.equal(paints.length,1);
 assert.equal(crops.length,3);
 assert.equal(crops[1][1]-crops[0][1],38);
 camera.position.z=-37;draw(camera,320,route);
 draw(camera,1000,route);
 canvas.width=1000;canvas.height=600;draw(camera,1000,route);
 assert.equal(paints.length,4);
 assert.equal(inks.length,1);
 assert.notDeepEqual(inks[0].slice(0,3),inks[0].slice(-4,-1));
 assert.deepEqual(crops.at(-1).slice(1),[100,100,1000,600,0,0,400,240]);
});

test('the handheld map opens, changes scale in one tap and restores its size without painting under a modal',t=>{
 const {canvas,assembly,camera,features,records}=fixture();
 const old=globalThis.document,media=globalThis.matchMedia,items={},classes=new Set();
 const scales=['320','1000','2700'].map(value=>({value,setAttribute(k,v){this[k]=v;},focus(){this.focused=true;}}));
 const get=id=>items[id]??={setAttribute(k,v){this[k]=v;},append(){}};
 canvas.dataset={};items.canvas=canvas;
 let blocked=false;
 const classList={contains:k=>classes.has(k),toggle(k){if(classes.delete(k))return false;classes.add(k);return true;}};
 globalThis.document={body:{classList,append(){}},querySelector:()=>blocked,
   createElement:()=>({querySelector:get,querySelectorAll:()=>scales,classList,setAttribute(){}})};
 globalThis.matchMedia=()=>({matches:true,addEventListener(){}});
 t.after(()=>{
  if(old===undefined)delete globalThis.document;else globalThis.document=old;
  if(media===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=media;
 });
 assembly.spatial.byId={};camera.position.y=32.7;
 const hud=installExplorationHUD({camera,features,assembly});
 hud.update(200);assert.equal(records.paints,0);
 get('#nav-collapse').onclick();hud.update(210);
 assert.match(get('#nav-location').textContent,/N.*31 m/);
 for(let i=0;i<3;i++){
  scales[i].onclick();hud.update(220+i);
  assert.equal(scales[i]['aria-pressed'],'true');
  assert.equal(records.labels.at(-1),['50 m','100 m','500 m'][i]);
 }
 let handled=false;
 scales[2].onkeydown({key:'ArrowRight',preventDefault(){},stopPropagation(){handled=true;}});
 assert.ok(handled&&scales[0].focused);
 assert.equal(scales[0]['aria-pressed'],'true');
 get('#map-size').onclick();hud.update(230);assert.equal(canvas.width,1000);
 const painted=records.paints;
 blocked=true;get('#map-size').onclick();hud.update(240);
 assert.equal(canvas.width,600);assert.equal(records.paints,painted);
 blocked=false;hud.update(540);assert.equal(records.paints,painted+1);
 get('#nav-collapse').onclick();hud.update(900);assert.equal(records.paints,painted+1);
});

test('names are painted after every stop so that no dot covers a letter',()=>{
 const {canvas,features,assembly,camera}=fixture(),order=[],ctx=canvas.getContext();
 ctx.arc=(x,y,r)=>{if(r<5)order.push('dot');};
 ctx.fillText=name=>{if(name!=='N'&&!/ m$/.test(name))order.push('name');};
 createWalkingMap({canvas,features,assembly})(camera,320,[]);
 assert.deepEqual(order,['dot','dot','name','name']);
});

test('the ink map draws the same survey in its own tones',()=>{
 const {canvas,features,assembly,camera,records}=fixture(),fills=new Set(),ctx=canvas.getContext();
 let fill;Object.defineProperty(ctx,'fillStyle',{set(v){fill=v;fills.add(v);},get:()=>fill});
 createWalkingMap({canvas,features,assembly})(camera,320,[]);
 const paper=new Set(fills),labels=records.labels.slice();fills.clear();
 createWalkingMap({canvas,features,assembly,theme:'ink'})(camera,320,[]);
 assert.deepEqual(records.labels.slice(labels.length),labels);
 for(const tone of fills)assert.ok(!paper.has(tone),tone);
});

const trail=[[-400,8,0],[-100,8,0],[-100,8,0],[-100,68,80]];
test('the route preview fits its bounds and samples uneven distances along the profile',()=>{
 const {stations,length}=profileData(trail);
 assert.equal(length,400);
 const {x,z,scale,meters}=routeFrame(trail);
 for(const p of trail){
  assert.ok(Math.abs((p[0]-x)*scale)<=157);
  assert.ok(Math.abs((p[2]-z)*scale)<=78);
 }
 assert.ok(meters*scale<=76);
 assert.deepEqual(pointAlongRoute(trail,stations,-1),trail[0]);
 assert.deepEqual(pointAlongRoute(trail,stations,200),[-200,8,0]);
 assert.deepEqual(pointAlongRoute(trail,stations,300),trail[1]);
 assert.deepEqual(pointAlongRoute(trail,stations,350),[-100,38,40]);
 assert.deepEqual(pointAlongRoute(trail,stations,430),trail.at(-1));
});

test('a closed preview does no drawing, scrubbing reuses the map and replanning resets the pin',()=>{
 const {canvas,assembly,features,records:r}=fixture(),old=globalThis.document;
 const elements={map:canvas,profile:{width:720}};
 const get=id=>elements[id]??={style:{},setAttribute(k,v){this[k]=v;}};
 globalThis.document={getElementById:get,createElement:()=>({})};
 get('route-stop').replaceChildren=(...options)=>{get('route-stop').options=options;};
 let route=trail;
 try{
  const refresh=installRoutePreview({assembly,features,getRoute:()=>route});
  const details=get('route-preview'),slider=get('route-distance'),pin=get('route-pin');
  refresh();assert.equal(details.hidden,false);assert.equal(r.paints,0);
  details.open=true;details.ontoggle();
  assert.equal(r.rotations.length,0);assert.equal(r.paints,1);
  const start=pin.style.left;
  slider.value=350;slider.oninput();
  assert.equal(pin.style.top,'50%');assert.notEqual(start,pin.style.left);
  assert.equal(get('route-height').textContent,'350 m · 38 m ASL');
  assert.match(slider['aria-valuetext'],/38 metres/);
  assert.equal(r.paints,1);
  const last=get('route-next-stop'),first=get('route-prev-stop');
  last.onclick();assert.equal(slider.value,slider.max);assert.equal(last.disabled,true);
  first.onclick();assert.equal(slider.value,0);assert.equal(first.disabled,true);
  canvas.getBoundingClientRect=()=>({width:400,height:240,left:25,top:29});
  canvas.onclick({clientX:225,clientY:149});
  assert.ok(slider.value>0&&slider.value<slider.max);
  assert.equal(r.paints,1);
  details.open=false;details.ontoggle();details.open=true;details.ontoggle();
  assert.equal(r.paints,1);
  route=trail.slice().reverse();refresh();
  assert.equal(r.paints,2);assert.equal(Number(slider.value),0);
  route=[];refresh();assert.equal(details.hidden,true);assert.equal(r.paints,2);
 }finally{globalThis.document=old;}
});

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
