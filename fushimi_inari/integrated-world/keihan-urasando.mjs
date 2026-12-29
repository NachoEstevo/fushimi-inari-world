import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

import {applyMetricUVs} from './keihan-context-materials.mjs';
import {sweetWindow} from './keihan-urasando-wagashi.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {applyMerchantPrint,merchantPrintTexture} from './keihan-merchant-print.mjs';
import {urasandoMerchants,videoOpenBays,merchantUpper,hommachiReturn,urasandoReturn} from './keihan-urasando-merchant.mjs';
import {awningTrim,benchCover,shopNoren,teaParasol} from './keihan-urasando-fabric.mjs';
import {marketGate,entryLantern} from './keihan-urasando-entrance.mjs';
import {urasandoApron} from './keihan-urasando-apron.mjs';
import {merchandiseBay,chayaRecess} from './keihan-urasando-display.mjs';

export {videoOpenBays};
// Source polygons stay authoritative. Bay fit-outs reference the dated
// street captures, merchant photos and the March 2026 walkthrough.
const FRONTAGES=[
 {id:'way/296201563',anchor:[-147.6555,-90.2575],edge:2,kind:'entry-north',capture:'July 2025',height:6},
 {id:'way/305214377',anchor:[-148.075,-83.334],edge:2,kind:'entry-south',capture:'July 2025',height:4.5},
 {id:'way/295577541',anchor:[-120.2105,-88.588],edge:2,kind:'sando-chaya',capture:'official merchant photograph',height:9,name:'Sando Chaya'},
 {id:'way/296201558',anchor:[-138.387,-90.0575],edge:2,kind:'shutter-row',capture:'July 2025',height:6},
 {id:'way/296201560',anchor:[-130.9065,-89.6065],edge:1,kind:'shutter-row',capture:'July 2025',height:6},
 {id:'way/305214369',anchor:[-138.396,-82.538],edge:0,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305214378',anchor:[-129.9215,-81.686],edge:0,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213645',anchor:[-111.2795,-84.92],edge:1,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213646',anchor:[-101.5595,-82.9385],edge:8,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213643',anchor:[-90.0245,-80.2835],edge:0,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213640',anchor:[-80.916,-79.0365],edge:0,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213641',anchor:[-75.032,-78.074],edge:4,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213638',anchor:[-68.9155,-77.662],edge:2,kind:'shutter-row',capture:'July 2025',height:4.5},
 {id:'way/305213639',anchor:[-64.3405,-77.2225],edge:2,kind:'shutter-row',capture:'July 2025',height:4.5},
];
export const URASANDO_TORII_SOURCES=[
 {id:'way/952687112',duplicateNode:'node/12178150874',a:[-149.552941,-86.072230],b:[-149.470839,-88.554655],material:'vermilion',height:3.9},
 {id:'way/1051331882',a:[-60.007274,-73.292753],b:[-62.579796,-70.543161],material:'stone',height:4.1}
];
const ROUTE_IDS=['way/297888106','way/105449676'];
export function keihanUrasandoLayout(features,surfaces){
 const segments=surfaces?.segments?.filter(s=>ROUTE_IDS.includes(s.id))??[];if(!segments.length)return null;
 const streetHeight=(x,z)=>{let best=null;for(const s of segments){const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-s.a[0]-dx*t,z-s.a[2]-dz*t);if(!best||d<best.d)best={d,y:s.ya+(s.yb-s.ya)*t};}return best?.y;};
 const frontages=[];
 for(const source of FRONTAGES){const feature=features.buildings?.find(b=>b.id===source.id),points=feature?.points?.slice(0,-1);if(!points||source.edge>=points.length||!points.flat().every(Number.isFinite))return null;const a=points[source.edge],b=points[(source.edge+1)%points.length],width=Math.hypot(b[0]-a[0],b[2]-a[2]);if(width<2||width>18||Math.hypot((a[0]+b[0])/2-source.anchor[0],(a[2]+b[2])/2-source.anchor[1])>.15)return null;const t=[(b[0]-a[0])/width,(b[2]-a[2])/width],n=[t[1],-t[0]],at=(u,v)=>[a[0]+t[0]*u+n[0]*v,a[2]+t[1]*u+n[1]*v],floor=streetHeight(...at(width/2,.3));if(!Number.isFinite(floor))return null;frontages.push({...source,points,a,b,width,t,n,at,floor,yaw:-Math.atan2(t[1],t[0])});}
 return {frontages,streetHeight};
}

// Cull only buried faces before flattening the static batches. With the
// source edge's yaw the street is local -Z. A visitor in the tea room can
// also see the back sides of the posts and light fittings.
function exposedBox(w,h,d,visible){
 const g=new THREE.BoxGeometry(w,h,d);
 const normal=g.attributes.normal;
 const indices=g.index.array.filter(i=>visible(normal.getY(i),normal.getZ(i)));
 g.clearGroups();
 g.setIndex(new THREE.BufferAttribute(indices,1));
 return g;
}
const wallFace=(y,z)=>y>=0&&z<=0;

export function buildKeihanUrasando(root,features,surfaces,materials={},colliders=[]){
 const name='Mapped Urasando merchant corridor',old=root.getObjectByName(name);if(old)return {group:old,...old.userData};
 const layout=keihanUrasandoLayout(features,surfaces);if(!layout)return {built:false,builtIds:[],reason:'Urasando source footprints or paved grade missing'};
 const group=new THREE.Group();group.name=name;
 const colors={plaster:'#d3cbb7',timber:'#624632',dark:'#292e28',stone:'#91948b',cloth:'#ffffff',red:'#bd3e29',food:'#593729',glass:'#8faaa0'},palette=Object.fromEntries(Object.entries(colors).map(([key,color])=>[key,new THREE.MeshStandardMaterial({color,roughness:key==='glass'?.42:.91,vertexColors:key==='cloth',metalness:key==='glass'?.13:0})]));
 const library=materials?.architecturalSurfaceLibrary;
 if(library?.getMaps){
  const timber=library.getMaps('timber'),plaster=library.getMaps('plaster');
  Object.assign(palette.timber,timber);palette.timber.color.set('#dbb795');palette.timber.bumpScale=.002;
  palette.plaster.bumpMap=plaster.bumpMap;palette.plaster.roughnessMap=plaster.roughnessMap;palette.plaster.bumpScale=.0007;
 }
 palette.cloth.map=merchantPrintTexture(root);
 // Give the masonry and painted gates their own existing grain response.
 // Their static shade gradients no longer sample the cloth weave.
 for(const key of ['red','stone']){
  palette[key].color.set('#ffffff');
  palette[key].vertexColors=true;
 }
 palette.glass.color.set('#fff1c8');palette.glass.emissive.set('#ffbf77');palette.glass.emissiveIntensity=1.3;
 const batches=new Map(),pending=[],floors=[],videoFacades=[],merchantEmitters=[],counterLights=[];
 function put(g,key,tint=colors[key]){
  const geo=g.index?g.toNonIndexed():g;if(geo!==g)g.dispose();
  if(palette[key].vertexColors&&!geo.attributes.color){
   if(key==='cloth')applyMerchantPrint(geo);
   const c=new THREE.Color(tint),rgb=new Float32Array(geo.attributes.position.count*3);
   for(let i=0;i<rgb.length;i+=3){rgb[i]=c.r;rgb[i+1]=c.g;rgb[i+2]=c.b;}
   geo.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  }
  if(library?.getMaps&&(key==='timber'||key==='plaster')){
   applyMetricUVs(geo);const uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.5,uv.getY(i)*1.5);
  }else if(key!=='cloth')geo.deleteAttribute('uv');
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(geo);
 }
 const box=(w,h,d,x,y,z,key,yaw=0,tint)=>{if(Math.min(w,h,d)<=0)return;const g=new THREE.BoxGeometry(w,h,d);g.rotateY(yaw);g.translate(x,y,z);put(g,key,tint);};
 const beam=(a,b,r,key,radial=6)=>{const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av),g=new THREE.CylinderGeometry(r,r,delta.length(),radial,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));g.translate(...av.add(bv).multiplyScalar(.5).toArray());put(g,key);};
 for(const s of layout.frontages){const {points,width:w,height:h,floor,at,yaw,kind}=s,foundation=Math.min(floor-.18,...points.map(p=>p[1]-.2)),fb=(bw,bh,bd,u,y,v,key,tint)=>{const [x,z]=at(u,v);box(bw,bh,bd,x,floor+y,z,key,yaw,tint);},shaped=(g,u,y,v,key,tint)=>{const [x,z]=at(u,v);g.rotateY(yaw);g.translate(x,floor+y,z);put(g,key,tint);},block=(bw,bd,u,v,y0,y1,tag)=>{const [x,z]=at(u,v);pending.push({type:'box',args:[x,z,bw/2,bd/2,yaw,floor+y0,floor+y1,tag]});};
  // Full exact polygon massing replaces the previous neighborhood shell.
  // Only the selected street edge receives a shallow, backed display recess.
  for(let i=0;i<points.length;i++){if(i===s.edge)continue;
   const trim=urasandoReturn(s,i);if(trim)put(trim,'cloth');
   const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),base=Math.min(foundation,surfaces.height(a[0],a[2])-.12,surfaces.height(b[0],b[2])-.12);
   const wall=exposedBox(length,floor+h-base,.12,wallFace);
   wall.rotateY(angle).translate((a[0]+b[0])/2,(floor+h+base)/2,(a[2]+b[2])/2);
   put(wall,'plaster');
   pending.push({type:'box',args:[(a[0]+b[0])/2,(a[2]+b[2])/2,length/2,.06,angle,base,floor+h,'urasando_source_wall']});}
  const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();put(new THREE.ExtrudeGeometry(shape,{depth:floor-foundation,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,foundation,0),'stone');put(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,floor+h,0),'dark');
  const tea=kind==='sando-chaya',recess=tea?1.6:.85;
  shaped(new THREE.PlaneGeometry(w,2.7).rotateY(Math.PI),w/2,1.35,.06-recess,'dark');
  block(w,.12,w/2,-recess,0,2.7,'urasando_display_back');
  shaped(exposedBox(w,h-2.7,.14,wallFace),w/2,(h+2.7)/2,-.07,kind==='entry-south'?'timber':'plaster');
  const bays=Math.max(2,Math.round(w/2.7)),bw=w/bays;
  const postFace=(y,z)=>y===0&&(z<=0||tea),lampFace=(y,z)=>y<=0&&(y<0||z<0||tea);
  for(let i=0;i<=bays;i++){
   const u=i*bw,base=layout.streetHeight(...at(u,0))-floor;
   shaped(exposedBox(.13,2.8-base,.20,postFace),u,(2.8+base)/2,-.10,'timber');
   block(.13,.20,u,-.10,base,2.8,'urasando_front_post');
  }
  const merchant=urasandoMerchants[s.id],openBays=videoOpenBays[s.id]??[];
  const d=merchantDisplay(at(w/2,0),s.n,floor);
  merchantUpper(d,s,merchant,bays);
  if(['mochi','chaya','textiles','inariya'].includes(merchant.sign)){
   const [x,z]=at(w*.47,.95);merchantEmitters.push([x,floor+2.26,z]);
  }
  // Open counters are lit from under the awning. These only enter the lamp
  // field at dusk: no live light, no fitting and nothing at a closed shutter.
  else for(const u of kind==='entry-north'?[w/4,w*.75]:openBays.map(i=>(i+.5)*bw)){
   const [x,z]=at(u,.12);counterLights.push([x,floor+2.3,z]);
  }
  if(kind.startsWith('entry-'))put(hommachiReturn(s),'cloth');
  const canopy=new THREE.BoxGeometry(w+.14,.075,.88);
  canopy.rotateX(-.26);shaped(canopy,w/2,2.95,.22,'cloth',merchant.awning);
  awningTrim(d,s,merchant,bays);
  fb(w+.22,.10,.40,w/2,h-.05,.1,'dark');
  // Keep the neighbouring sushi menu visible around the tea-room corner.
  for(const u of tea?[w]:[0,w]){
   const a=at(u,-.029),b=at(u,.527);
   beam([a[0],floor+2.304,a[1]],[b[0],floor+2.613,b[1]],.031,'timber',4);
  }
  videoFacades.push({id:s.id,openBays:[...openBays],slopedAwning:true,balcony:merchant.upper==='balcony'||kind==='entry-north',source:'K0UC5GkHbaU 01:16–01:26; pzqrZKD0eR8 05:11–07:52; parcel and bay fit-outs inferred'});
  const apron=urasandoApron(s,surfaces);
  if(apron?.geometry)put(apron.geometry,'cloth');
  if(kind==='entry-south'){
   const a=points[1],b=points[2],dx=b[0]-a[0],dz=b[2]-a[2],span=Math.hypot(dx,dz);
   const corner=merchantDisplay([(a[0]+b[0])/2,(a[2]+b[2])/2],[dz/span,-dx/span],floor);
   corner.panel(0,h/2,.067,span,h,'wall','#913d2c');
   corner.panel(0,1.44,.081,span-.19,2.21,'lattice');
   corner.panel(0,3.64,.081,span-.15,1.22,'slats','#84504a');
   corner.block(0,2.78,.215,span+.15,.17,.47,'#3d443d','board','rail');
   put(corner.finish(),'cloth');
   // Keep the low fence and ice-display opening from the earlier capture.
   for(let u=.16;u<w;u+=.28)if(!openBays.includes(Math.floor(u/bw))){
    const h=.878+.007*Math.cos(31*u);
    const wash=['#ac9f87','#a49782','#968c79'][Math.floor(u/.28)%3];
    shaped(exposedBox(.065,h,.065,wallFace),u,h/2,-.06,'stone',wash);
   }
   for(let i=0;i<bays;i++)if(!openBays.includes(i))for(const y of [.2,.67])fb(bw,.06,.055,(i+.5)*bw,y,-.08,'timber');
   block(w,.12,w/2,-.1,0,.95,'urasando_observed_low_fence');
  }
  if(kind==='sando-chaya'){
   chayaRecess(d,w);
   for(const u of [1.22,w-1.15])shaped(exposedBox(.84,.03,.105,lampFace),u,2.596,-1.20,'glass');
   // A small public recess is backed; cases and bench stay inside footprint.
   floors.push({a:s.a,t:s.t,n:s.n,width:w,depth:1.4,height:Math.fround(floor),ramp:apron?.teaRamp});
   const benchU=w*.74;
   fb(w*.35,.144,.65,benchU,.457,-.62,'food');
   benchCover(d,w*.5-benchU,w*.35);
   for(const du of [-w*.14,w*.14])for(const v of [-.88,-.36])fb(.07,.40,.07,benchU+du,.20,v,'timber');
   block(w*.35,.66,benchU,-.62,0,.6,'urasando_tea_bench');
   fb(1.30,.65,.52,.88,.325,-.48,'timber');fb(1.32,.08,.54,.88,.70,-.48,'red');block(1.30,.56,.88,-.48,0,1.08,'urasando_tea_case');
   const umbrellaU=w*.52,[px,pz]=at(umbrellaU,-.88);
   beam([px,floor,pz],[px,floor+2.52,pz],.035,'dark');
   const ribs=18;
   teaParasol(d,w*.5-umbrellaU,-.88,ribs);
   for(let j=0;j<ribs;j++){
    const angle=2*Math.PI*j/ribs;
    const [x,z]=at(umbrellaU-Math.cos(angle)*1.14,-.88+Math.sin(angle)*1.14);
    beam([px,floor+2.51,pz],[x,floor+2.09,z],.012,'timber',4);
   }
   pending.push({type:'cylinder',args:[px,pz,.04,floor,floor+2.6,'urasando_tea_parasol']});
  }else{
   for(let i=0;i<bays;i++){
    const u=(i+.5)*bw,bay=merchantDisplay(at(u,0),s.n,floor);
    if(kind==='shutter-row')block(bw-.17,.10,u,-.03,0,2.55,'urasando_closed_shutter');
    if(kind==='entry-north')block(bw-.35,.59,u,-.43,0,.82,'urasando_display_counter');
    if(kind==='entry-south'&&!openBays.includes(i)){
     sweetWindow(bay,bw,i);
     shopNoren(bay,0,2.45,-.18,bw-.28,.53,4,i===2?'#b1c3a1':'#ffe4bf');
     if(i===3)bay.panel(0,2.23,-.13,1,.31,'yatsuhashi');
    }else merchandiseBay(bay,bw-.17,kind==='entry-north'?'entry':merchant.bays[i],i);
    if(kind!=='shutter-row'||openBays.includes(i)){
     const high=kind==='entry-south'&&!openBays.includes(i);
     shaped(exposedBox(bw*.47,.037,.112,lampFace),u,high?2.603:2.382,-.431,'glass');
    }
    put(bay.finish(),'cloth');
   }
  }
  put(d.finish(),'cloth');
 }
 const torii=[];
 for(const source of URASANDO_TORII_SOURCES){const a=source.a,b=source.b,c=[(a[0]+b[0])/2,(a[1]+b[1])/2],span=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/span,(b[1]-a[1])/span],y=layout.streetHeight(...c);
  // The separate OSM node at the entry is the same gate, never a second torii.
  marketGate({source,center:c,t,span,y,streetHeight:layout.streetHeight,box,put,pending});
  torii.push({...source,center:c,span,base:y});
  if(source.material!=='stone')for(const side of [-1,1]){
   // Pair of permanent stone lanterns visible beyond the entry in frame09.
   // Relative spacing is estimated from that view, not an added OSM claim.
   const forward=[-t[1],t[0]],x=c[0]+forward[0]*2.8+t[0]*side*1.75,z=c[1]+forward[1]*2.8+t[1]*side*1.75,base=layout.streetHeight(x,z);
   put(entryLantern([x,z],forward,base),'stone');
   pending.push({type:'cylinder',args:[x,z,.31,base,base+2.15,'urasando_entry_stone_lantern']});
  }
 }
 // Textured path meshes own paving and its joints across both Urasando routes.
 // Keep facade detail off those surfaces to avoid a second floating grid.
 for(const [key,parts]of batches){const geometry=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());const mesh=new THREE.Mesh(geometry,palette[key]);mesh.name='Urasando '+key;mesh.castShadow=key!=='glass';mesh.receiveShadow=true;group.add(mesh);}
 const surfaceHeight=(x,z)=>{for(const f of floors){const dx=x-f.a[0],dz=z-f.a[2],u=dx*f.t[0]+dz*f.t[1],v=dx*f.n[0]+dz*f.n[1];if(u>.16&&u<f.width-.16&&v<=0&&v>=-f.depth)return f.height;if(v>0&&v<4.9&&f.ramp)return f.ramp(u,v);}return null;};
 group.userData={built:true,merchantEmitters,counterLights,videoFacades,builtIds:layout.frontages.map(s=>s.id),frontages:layout.frontages.map(({at,...s})=>s),torii,surfaceHeight,drawBatches:group.children.length,triangles:group.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),collidersAdded:pending.length,provenance:'Mapped Urasando source footprints; user July2025 StreetView V9rdlksoCt1-9trEC5DgSw, zTzNxb0AchRWsNcF690i9g, JIF05XmG1RnmiJiO2GPEdA, q639HVk2kpcrXKO84h2khw; official sandow.jp merchant frontage, pzqrZKD0eR8 March 2026 and K0UC5GkHbaU display forms; OSM ceremonial gates952687112/1051331882, entry duplicate node12178150874 counted once.',inferred:'Facade dimensions, upper stories beyond photographs, product displays and torii heights are visual estimates. Selected shop names supported by mapped nodes or merchant references; see Keihan merchant study. Festival lantern strings and temporary barriers omitted for spring. No current-inventory or surveyed claim.'};root.add(group);colliders.push(...pending);return {group,...group.userData};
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
