import {sharpPrint} from './sharp-prints.mjs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {applyMetricUVs} from './keihan-context-materials.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {applyMerchantPrint,merchantPrintTexture} from './keihan-merchant-print.mjs';
import {oicyAlley} from './keihan-merchant-oicy.mjs';
import {terraceRear} from './keihan-merchant-returns.mjs';
import {foodFront,serviceCounter} from './keihan-merchant-food.mjs';
import {stockBackShelf,stockFoodCase,stockGiftBoxes,paintKyozuanMenu,menuPrintU} from './keihan-case-stock.mjs';
import {markGlazing} from './glazing-mark.mjs';

export const keihanFrontageIds=['way/305213552','way/305213538','way/305213554','way/305213533','way/305213560'];
const definitions=[
 {id:keihanFrontageIds[0],name:'Sohonke Hogyokudo',sourceName:'宝玉堂',edge:0,vertices:5,center:[-291.5,-104.4],widthRange:[4.1,4.6],kind:'senbei',height:6,publicRecess:1.35},
 {id:keihanFrontageIds[1],name:'Kyozuan',sourceName:'京豆庵',edge:1,vertices:4,center:[-254.3,-92.8],widthRange:[4.1,4.6],kind:'soft-serve',height:6,publicRecess:1.35},
 // The October 2024 panorama establishes a counter ahead on the north side.
 // Parcel 554 is the best perspective match, not a confirmed business identity.
 {id:keihanFrontageIds[2],name:'Observed north-side food counter',edge:4,vertices:6,center:[-249.92,-113.55],widthRange:[3.3,3.6],kind:'grill',height:6,publicRecess:0,registration:'Photo-inferred parcel; business identity withheld'},
 // November 2020 street panorama: bounded anonymous facade classes only.
 {id:keihanFrontageIds[3],name:'North row near Hommachi',edge:1,vertices:4,center:[-188.04,-89.91],widthRange:[9.6,10.0],kind:'red-awning-row',height:6,publicRecess:0,routeId:'way/79699849',registration:'Photo-inferred anonymous facade class; November 2020'},
 {id:keihanFrontageIds[4],name:'South row near Hommachi',edge:0,vertices:7,center:[-181.48,-73.04],widthRange:[9.3,9.8],kind:'green-awning-row',height:6,publicRecess:0,routeId:'way/79699849',registration:'Photo-inferred anonymous facade class; November 2020'}
];
const routeId='way/946510942';

function labelTexture(){
 // One local atlas for two confirmed business names and two product categories. No photographs,
 // advertising, remote fonts or runtime canvas redraws enter the scene.
 if(typeof document==='undefined'){
  const texture=new THREE.DataTexture(new Uint8Array([230,223,203,255]),1,1);texture.needsUpdate=true;return texture;
 }
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=256;
 const context=canvas.getContext('2d');
 if(!context)return null;
 paintStoreLabels(context);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 return sharpPrint(texture,paintStoreLabels);
}

function paintStoreLabels(ctx){
 ctx.fillStyle='#ded8c7';ctx.fillRect(0,0,2048,256);
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const [i,japanese,english]of [[0,'総本家 宝玉堂','SOHONKE HOGYOKUDO'],[1,'京豆庵','KYOZUAN']]){
  const x=256+i*512;ctx.fillStyle=i?'#e9dfc4':'#74685a';ctx.fillRect(i*512,0,512,256);
  ctx.fillStyle=i?'#242a28':'#f4f0df';ctx.font='bold 76px serif';ctx.fillText(japanese,x,104,480);
  ctx.font='24px sans-serif';ctx.fillText(english,x,191,470);
 }
 // The association listing confirms tofu and matcha tofu soft serve. Original
 // category boards convey that distinction without prices or copied artwork.
 for(const [i,title,subtitle]of [[2,'お豆腐ソフト','TOFU SOFT SERVE'],[3,'濃厚抹茶豆腐ソフト','MATCHA TOFU SOFT SERVE']]){
  const x=i*512;ctx.fillStyle=i===2?'#f2ead7':'#53683e';ctx.fillRect(x,0,512,256);
  ctx.fillStyle=i===2?'#393d2c':'#fff5d8';ctx.font='bold 43px serif';ctx.fillText(title,x+256,102,480);
  ctx.font='23px sans-serif';ctx.fillText(subtitle,x+256,184,480);
 }
 paintKyozuanMenu(ctx);
}

// Interpretive countertop freezer. The controls and vents share the static
// print batch. Its local +X runs opposite the surveyed frontage coordinate.
function softServeDispenser(w,d,fb,shaped,palette){
 const u=w-.85,x=w/2-u,steel='#a9b6b6',rubber='#282d2d';
 for(const du of [-.27,.27])fb(.045,.91,.045,u+du,.455,-1.20,palette.stone);
 fb(.67,.06,.50,u,.94,-1.08,palette.stone);
 fb(.50,.49,.40,u,1.215,-1.09,palette.plaster,'#e4e8e5');
 fb(.505,.017,.406,u,1.4685,-1.09,palette.stone);
 d.panel(x,1.407,-.889,.476,.085,'paper',rubber);
 for(let i=0;i<6;i++){
  const y=1.23+i*.024,r=x+.251;
  d.quad([r,y,-.96],[r,y,-1.208],[r,y+.011,-1.208],[r,y+.011,-.96],rubber,'paper',.91,.38);
 }
 d.block(x,1.276,-.863,.424,.115,.056,rubber,'paper');
 fb(.42,.025,.20,u,.983,-.85,palette.dark);
 for(let j=-3;j<=3;j++){
  const l=x+j*.05-.013,r=l+.026;
  d.quad([l,.997,-.761],[r,.997,-.761],[r,.997,-.889],[l,.997,-.889],steel);
 }
 for(const side of [-1,1]){
  const a=u+side*.11,b=x-side*.11,tint=side<0?'#688f4e':'#b85036';
  d.panel(b,1.407,-.887,.104,.041,'paper',tint);
  d.panel(b-.072,1.407,-.887,.015,.015,'paper','#cbf8ac');
  // Sleeve through the manifold, discharge below, pull handle above.
  shaped(new THREE.CylinderGeometry(.044,.044,.076,8).rotateX(-Math.PI/2),a,1.271,-.81,palette.food,steel);
  shaped(new THREE.CylinderGeometry(.027,.017,.084,8,1,true),a,1.196,-.808,palette.dark);
  const angle=.42;
  for(const [r,h,t,color,open] of [[.011,.064,.064,steel,true],[.021,.06,.124,tint,false]]){
   const lever=new THREE.CylinderGeometry(r,r,h,7,1,open).rotateX(-angle);
   shaped(lever,a,1.271+t*Math.cos(angle),-.808+t*Math.sin(angle),palette.food,color);
  }
 }
}

export function buildKeihanFrontages(root,features,surfaces,materials={},colliders=[]){
 const name='Registered Keihan approach food storefronts',old=root.getObjectByName(name);
 if(old)return {group:old,...old.userData};
 const segments=surfaces?.segments?.filter(s=>s.id===routeId||s.id==='way/79699849')??[];
 if(!segments.length)return {built:false,builtIds:[],reason:'Inari-shinmichi paved segments unavailable'};
 const streetHeight=(x,z,id)=>{
  let best=null;
  for(const s of segments){if(s.id!==id)continue;const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],den=dx*dx+dz*dz;if(den<1e-10)continue;
   const t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/den)),d=Math.hypot(x-s.a[0]-dx*t,z-s.a[2]-dz*t),height=s.ya+(s.yb-s.ya)*t;
   if(!best||d<best.d)best={d,height};
  }
  return best?.height;
 };
 const stores=[];
 for(const source of definitions){
  const feature=features?.buildings?.find(b=>b.id===source.id),points=feature?.points?.slice(0,-1);
  if(!points||points.length!==source.vertices||(source.sourceName&&feature.tags.name!==source.sourceName)||!points.flat().every(Number.isFinite))return {built:false,builtIds:[],reason:'registered food-store footprint changed'};
  const cx=points.reduce((n,p)=>n+p[0],0)/points.length,cz=points.reduce((n,p)=>n+p[2],0)/points.length;
  if(Math.hypot(cx-source.center[0],cz-source.center[1])>2)return {built:false,builtIds:[],reason:'registered food-store position changed'};
  const a=points[source.edge],b=points[(source.edge+1)%points.length],width=Math.hypot(b[0]-a[0],b[2]-a[2]),t=[(b[0]-a[0])/width,(b[2]-a[2])/width],n=[t[1],-t[0]],yaw=-Math.atan2(t[1],t[0]);
  const at=(u,v)=>[a[0]+t[0]*u+n[0]*v,a[2]+t[1]*u+n[1]*v],floor=streetHeight(...at(width/2,1),source.routeId??routeId);
  if(width<source.widthRange[0]||width>source.widthRange[1]||!Number.isFinite(floor))return {built:false,builtIds:[],reason:'registered food-store frontage grade unavailable'};
  stores.push({...source,points,width,t,n,yaw,at,floor});
 }
 const group=new THREE.Group();group.name=name;
 const palette={
  plaster:new THREE.MeshStandardMaterial({color:'#ddd9cc',roughness:.94,vertexColors:true}),
  timber:new THREE.MeshStandardMaterial({color:'#70503a',roughness:.85}),
  dark:new THREE.MeshStandardMaterial({color:'#272e2b',roughness:.87}),
  stone:new THREE.MeshStandardMaterial({color:'#8b8e86',roughness:.95}),
  glass:markGlazing(new THREE.MeshStandardMaterial({color:'#b1cec7',roughness:.35,metalness:.08,transparent:true,opacity:.44,depthWrite:false}),'clear','Food counter case glass'),
  red:new THREE.MeshStandardMaterial({color:'#bd4834',roughness:.86}),
  food:new THREE.MeshStandardMaterial({color:'#fffefe',roughness:.89,vertexColors:true}),
  cloth:new THREE.MeshStandardMaterial({color:'#ffffff',map:merchantPrintTexture(root),roughness:1,vertexColors:true}),
  lamp:new THREE.MeshBasicMaterial({color:'#fffdf9',map:merchantPrintTexture(root),vertexColors:true,toneMapped:false}),
  labels:new THREE.MeshStandardMaterial({color:'#ffffff',map:labelTexture(),roughness:.88})
 };
 const surfaceLibrary=materials?.architecturalSurfaceLibrary;
 if(surfaceLibrary?.getMaps){
  const timber=surfaceLibrary.getMaps('timber'),plaster=surfaceLibrary.getMaps('plaster');
  Object.assign(palette.timber,timber);palette.timber.color.set('#e9c7a8');palette.timber.bumpScale=.002;
  palette.plaster.bumpMap=plaster.bumpMap;palette.plaster.roughnessMap=plaster.roughnessMap;palette.plaster.bumpScale=.0007;
 }
 const batches=new Map(),pending=[],lightPositions=[];
 const put=(g,m,tint)=>{
  const geom=g.index?g.toNonIndexed():g;if(g!==geom)g.dispose();
  if(surfaceLibrary?.getMaps&&(m===palette.timber||m===palette.plaster)){
   applyMetricUVs(geom);const uv=geom.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.5,uv.getY(i)*1.5);
  }
  if(!geom.attributes.color&&(m===palette.cloth||m===palette.lamp))applyMerchantPrint(geom);
  if(m===palette.lamp&&!tint)tint='#ffe7b5';
  if(m.vertexColors&&!geom.attributes.color){const c=new THREE.Color(tint??(m===palette.food?'#ca9c53':'#ffffff')),colors=new Float32Array(geom.attributes.position.count*3);for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b;}geom.setAttribute('color',new THREE.BufferAttribute(colors,3));}
  if(!batches.has(m))batches.set(m,[]);batches.get(m).push(geom);
 };
 const box=(w,h,d,x,y,z,mat,yaw=0,tint)=>{if(w<=0||h<=0||d<=0)return;const g=new THREE.BoxGeometry(w,h,d);g.rotateY(yaw);g.translate(x,y,z);put(g,mat,tint);};
 for(const [storeIndex,s]of stores.entries()){
  const {points,width:w,height:h,floor,at,yaw,kind}=s;
  const fb=(bw,bh,bd,u,y,v,mat,tint)=>{const [x,z]=at(u,v);box(bw,bh,bd,x,floor+y,z,mat,yaw,tint);};
  const blocker=(bw,bd,u,v,y0,y1,tag)=>{const [x,z]=at(u,v);pending.push({type:'box',args:[x,z,bw/2,bd/2,yaw,floor+y0,floor+y1,tag]});};
  const shaped=(geometry,u,y,v,mat,tint)=>{const [x,z]=at(u,v);geometry.rotateY(yaw);geometry.translate(x,floor+y,z);put(geometry,mat,tint);};
  // The existing projection is retained; the cloth now falls away from the
  // wall instead of reading as a thick horizontal slab. No clearance changes.
  const awning=(bw,u,back,front,backY,frontY,tint,material=palette.cloth)=>{
   const depth=front-back,g=new THREE.BoxGeometry(bw,.035,depth),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const f=(depth/2-p.getZ(i))/depth;p.setY(i,p.getY(i)+backY+(frontY-backY)*f);}
   g.computeVertexNormals();shaped(g,u,0,(back+front)/2,material,tint);
   fb(bw,.16,.035,u,frontY-.075,front,material,tint);
   fb(bw,.045,.045,u,backY-.04,back,palette.dark);
   for(const du of [-bw/2+.05,bw/2-.05]){
    const rib=new THREE.BoxGeometry(.025,.025,Math.hypot(depth,backY-frontY));rib.rotateX(-Math.atan2(backY-frontY,depth));
    shaped(rib,u+du,(backY+frontY)/2-.035,(back+front)/2,palette.stone);
   }
  };
  const foundation=Math.min(floor-.2,...points.map(p=>p[1]-.2));
  // Preserve the complete source footprint; only the observed street edge is
  // open. The shallow display recess is backed and cannot reveal invented rooms.
  for(let i=0;i<points.length;i++){
   if(i===s.edge)continue;
   const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
   box(len,floor+h-foundation,.14,(a[0]+b[0])/2,(floor+h+foundation)/2,(a[2]+b[2])/2,palette.plaster,angle);
   if(kind==='red-awning-row'&&i===3)put(terraceRear(a,b,floor,h),palette.cloth);
   pending.push({type:'box',args:[(a[0]+b[0])/2,(a[2]+b[2])/2,len/2,.07,angle,foundation,floor+h,'keihan_store_wall']});
  }
  const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();
  put(new THREE.ExtrudeGeometry(shape,{depth:floor-foundation,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,foundation,0),palette.stone);
  put(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,floor+h,0),palette.dark);
  if(kind.endsWith('-row')){
   const green=kind==='green-awning-row',bay=w/3,openBay=green?0:2;
   s.machineRecess={uMin:openBay*bay+.12,uMax:(openBay+1)*bay-.12,depth:1.30};s.interpretiveOpenBay=true;
   fb(w,h-2.65,.14,w/2,(h+2.65)/2,-.07,palette.plaster);
   for(let i=0;i<3;i++){
    const u=bay*(i+.5),bw=bay-.18,d=merchantDisplay(at(u,0),s.n,floor);
    if(i===openBay||i===1){
     // An interpretive open service bay occupies the existing parcel. It is
     // backed, floored and bounded; no new business identity is implied.
     fb(bw,2.65,.10,u,1.325,-1.35,palette.dark);blocker(bw,.10,u,-1.35,0,2.65,'keihan_row_recess_back');
     for(const du of [-bw/2,bw/2]){fb(.09,2.65,1.35,u+du,1.325,-.675,palette.plaster);blocker(.09,1.35,u+du,-.675,0,2.65,'keihan_row_recess_jamb');}
     const extra=i===1,caseW=extra?bw-.18:bw-1.35,caseU=extra?u:green?u+.55:u-.55;
     fb(caseW,.87,.64,caseU,.435,-.54,palette.timber);fb(caseW+.06,.055,.69,caseU,.90,-.54,palette.stone);blocker(caseW,.69,caseU,-.54,0,1.10,'keihan_row_food_case');
     serviceCounter(d,bw,u-caseU,caseW,green,extra);
     fb(bw-.26,.07,.12,u,2.49,-.22,palette.lamp);
     const [lx,lz]=at(u,-.38);lightPositions.push([lx,floor+2.35,lz]);
     for(const du of [-bw*.35,bw*.35]){
      fb(.017,.34,.017,u+du,2.506,-.13,palette.dark);
      shaped(new THREE.CylinderGeometry(.11,.11,.26,10),u+du,2.22,-.13,palette.lamp);
      for(const y of [2.07,2.37])fb(.17,.035,.17,u+du,y,-.13,palette.dark);
     }
    }else{
     fb(bay,2.65,.14,u,1.325,-.07,palette.plaster);blocker(bay,.14,u,-.07,0,2.65,'keihan_observed_row_front');
     fb(bw,2.28,.05,u,1.27,.015,i===2?palette.dark:palette.stone);
     d.panel(0,1.27,.048,bw,2.28,i===2?'lattice':'shutter',i===2?'#a89273':'#b6b6ac');
    }
    for(const du of [-bw/2,bw/2])fb(.055,2.38,.07,u+du,1.27,.045,palette.stone);
    awning(bw,u,-.05,.48,2.94,2.66,green?'#537568':'#a94736');
    fb(bw,.25,.075,u,3.14,-.005,palette.timber);
    for(const yy of [3.02,3.26])fb(bw,.025,.09,u,yy,.01,palette.food);
    for(const du of [-bw/2,bw/2])fb(.085,2.45,.085,u+du,1.3,.015,palette.timber);
    d.panel(0,4.43,.041,bw-.20,.96,i===1?'window':'glass');
    for(let j=-3;j<=3;j++)d.block(j*(bw-.25)/6,4.43,.05,.04,1.02,.055,'#765233','board','post');
    for(const y of [3.94,4.92])d.block(0,y,.05,bw-.12,.04,.06,'#765233','board','rail');
    // Openwork upper-storey guards echo the photographed street's balconies.
    for(const y of [4.11,4.69])d.block(0,y,.12,bw-.12,.035,.045,'#292f2d','paper','rail');
    for(let j=-3;j<=3;j++)d.block(j*(bw-.20)/6,4.40,.12,.025,.60,.035,'#292f2d','paper','post');
    put(d.finish(),palette.cloth);
   }
   if(green){
    fb(w,.10,.54,w/2,3.14,.17,palette.stone);
    for(let i=0;i<27;i++){const tile=new THREE.CylinderGeometry(.06,.06,.55,6,1,true);tile.rotateX(Math.PI/2);shaped(tile,w*i/26,3.21,.17,palette.dark);}
   }
   continue;
  }
  fb(w,2.65,.14,w/2,1.325,-1.43,palette.dark);blocker(w,.14,w/2,-1.43,0,2.65,'keihan_store_display_back');
  const detail=merchantDisplay(at(w/2,0),s.n,floor);
  foodFront(detail,w,kind);
  if(kind==='soft-serve')softServeDispenser(w,detail,fb,shaped,palette);
  put(detail.finish(),palette.cloth);
  fb(w,h-2.65,.15,w/2,(h+2.65)/2,-.075,palette.plaster,kind==='senbei'?'#ffb1aa':'#ffffff');
  for(const u of [.11,w-.11]){fb(.22,2.7,.34,u,1.35,-.17,palette.plaster);blocker(.22,.34,u,-.17,0,2.7,'keihan_store_jamb');}
  // Each canopy is above walking clearance. Products and cases remain inside
  // the mapped property instead of narrowing the public street with props.
  awning(w+.18,w/2,-.19,.72,3.02,2.83,kind==='soft-serve'?'#708572':'#e4cfa5',kind==='senbei'?palette.dark:palette.cloth);
  if(kind==='senbei')for(const v of [.02,.16,.30,.44,.58]){
   const y=3.02-(3.02-2.83)*(v+.19)/.91;
   fb(w+.12,.018,.025,w/2,y+.02,v,palette.stone);
  }
  for(const u of [.14,w-.14])fb(.065,2.56,.075,u,1.30,-.025,palette.timber);
  fb(w-.24,.12,.10,w/2,2.64,-.035,palette.timber);
  if(kind!=='grill'){
   const sign=new THREE.PlaneGeometry(kind==='senbei'?2.25:1.25,kind==='senbei'?.66:.75),uv=sign.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+storeIndex)/4,.195+uv.getY(i)*.805);
   const sw=kind==='senbei'?2.25:1.25,sh=kind==='senbei'?.66:.75;
   fb(sw+.18,sh+.16,.08,w/2,3.54,-.022,palette.timber);
   for(const yy of [3.54-sh/2-.025,3.54+sh/2+.025])fb(sw+.14,.045,.09,w/2,yy,.015,palette.food);
   sign.rotateY(Math.PI);shaped(sign,w/2,3.54,.035,palette.labels);
  }
  // One light strip is geometry only; no per-store light or shadow capture.
  fb(w-.35,.035,.04,w/2,2.562,-.141,palette.lamp);
  const caseData=kind==='senbei'?[[.90,1.35],[w-.90,1.35]]:kind==='soft-serve'?[[.94,1.40],[w-.83,1.21]]:[];
  // Interpretive stock and equipment inside the recess, using existing batches.
  // Keep the doorway and public street clear; these are not inventory claims.
  for(const [u,bw] of caseData){
   for(const y of [1.58,2.05]){
    fb(bw-.12,.045,.32,u,y,-1.12,palette.timber);
    for(const du of [-bw*.35,bw*.35])fb(.035,.18,.25,u+du,y-.10,-1.15,palette.stone);
    // Kyozuan uses the printed stock in dessertCounter on these same shelves.
    if(kind==='senbei')stockBackShelf(u,y+.0225,y>2,{fb,shaped,palette});
   }
  }
  for(const [slot,[u,bw]]of caseData.entries()){
   fb(bw,.68,.68,u,.34,-.43,kind==='senbei'?palette.timber:palette.plaster);blocker(bw,.68,u,-.43,0,1.25,'keihan_store_display_case');
   // Fill the gap over the cabinet. Cut the vertical trim between the
   // sill and cap so their visible side faces cannot fight for depth.
   const sill=.7625,cap=1.17;
   fb(bw,sill-.68,.74,u,(.68+sill)/2,-.43,palette.dark);
   fb(bw,.06,.62,u,cap+.03,-.42,palette.plaster);
   if(kind==='senbei'){
    // Association photograph: the two separate timber cases have angled
    // glazed display lids, with multiple narrow framed panes.
    const lid=new THREE.BoxGeometry(bw-.09,.48,.025);lid.rotateX(-.38);shaped(lid,u,.99,-.16,palette.glass);
    for(let pane=0;pane<5;pane++){
     const frame=new THREE.BoxGeometry(.025,.50,.035);frame.rotateX(-.38);
     shaped(frame,u-(bw-.09)/2+pane*(bw-.09)/4,.99,-.14,palette.timber);
    }
   }else fb(bw-.09,.40,.035,u,.98,-.085,palette.glass);
   for(const du of [-bw/2+.025,bw/2-.025])fb(.05,cap-sill,.63,u+du,(cap+sill)/2,-.42,palette.timber);
   stockFoodCase(kind,u,bw,slot,{fb,shaped,palette});
   if(kind==='senbei')stockGiftBoxes(slot,u,bw,{fb,shaped,palette});
  }
  if(kind==='senbei'){
   // The photograph shows a shallow tiled eave, not a new main-roof shape.
   fb(w+.22,.10,.63,w/2,3.14,.17,palette.stone);
   for(let i=0;i<19;i++){const tile=new THREE.CylinderGeometry(.055,.055,.64,6,1,true);tile.rotateX(Math.PI/2);shaped(tile,w*i/18,3.20,.17,palette.dark);}
   // The source photograph shows wood panelling at the right of the recess.
   fb(w*.56,2.28,.014,w*.32,1.32,-1.355,palette.timber);
   for(let i=0;i<16;i++)fb(.035,2.30,.025,.30+i*(w-.60)/15,1.30,-1.345,palette.timber);
   // Timber shop entrance surround and the dark recessed workshop visible in
   // the merchant-association photograph. Dimensions remain approximate.
   for(const u of [.24,w-.24])fb(.11,2.40,.12,u,1.30,-1.27,palette.timber);
   fb(w-.42,.13,.13,w/2,2.53,-1.27,palette.timber);
   for(const u of [.35,w-.35])fb(.08,.19,.28,u,2.76,.12,palette.dark);
   // Source-visible framed lower counter shelf and central door opening.
   for(const u of [.35,w-.35])fb(.20,.40,.05,u,1.98,-.04,palette.food);
  }else if(kind==='soft-serve'){
   // Readable original category boards sit beside the confirmed shop name. The
   // exact arrangement is inferred, rather than a claim about today's menu.
   for(let i=0;i<2;i++){
    const u=i?.94:w-.83,board=new THREE.PlaneGeometry(1.15,.42),uv=board.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+2+i)/4,.195+uv.getY(j)*.805);
    board.rotateY(Math.PI);shaped(board,u,3.54,.035,palette.labels);
    fb(1.21,.48,.035,u,3.54,-.022,palette.timber);
   }
   // The photographed strip is printed and set behind dark mullions.
   fb(w-.28,.37,.045,w/2,2.43,-.018,palette.dark);
   for(let i=0;i<8;i++){
    const panelW=(w-.30)/8,board=new THREE.PlaneGeometry(panelW-.024,.307),uv=board.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,menuPrintU(i,uv.getX(j)),.005+uv.getY(j)*.168);
    board.rotateY(Math.PI);shaped(board,.15+(i+.5)*panelW,2.43,.008,palette.labels);
   }
   for(const center of [1.00,w-1.0]){
    fb(1.44,.95,.06,center,4.64,-.015,palette.dark);
    for(let i=0;i<10;i++)fb(.035,1.04,.09,center-.68+i*.15,4.64,.04,palette.timber);
    for(const y of [4.18,5.08])fb(1.52,.045,.10,center,y,.045,palette.dark);
   }
   // Large soft-serve model is observed at the left case. Inset placement
   // retains a passable pavement despite uncertain centimeter positioning.
   const coneU=.35,coneV=-.29;
   shaped(new THREE.CylinderGeometry(.19,.20,.12,10),coneU,.06,coneV,palette.plaster);
   shaped(new THREE.ConeGeometry(.17,.45,12).rotateZ(Math.PI),coneU,.34,coneV,palette.food);
   // Tapered piped coil, with its center filled so the model is not a spring.
   const coil=[];for(let i=0;i<=72;i++){const t=i/72,r=.135*(1-t),a=t*Math.PI*8;coil.push(new THREE.Vector3(Math.cos(a)*r,.59+t*.50,Math.sin(a)*r));}
   shaped(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil),72,.052,6,false),coneU,0,coneV,palette.plaster);
   shaped(new THREE.ConeGeometry(.14,.49,12),coneU,.825,coneV,palette.plaster);
   blocker(.43,.45,coneU,coneV,0,1.20,'keihan_store_soft_serve_model');
  }else{
   // Observed October 2024 food counter: cream awning, dark wood, red
   // lanterns and a metal grill. All equipment stays behind the parcel edge.
   fb(w-.44,.94,.72,w/2,.47,-.47,palette.timber);
   fb(w-.36,.08,.80,w/2,.98,-.47,palette.stone);
   blocker(w-.44,.80,w/2,-.47,0,1.10,'keihan_food_counter');
   for(let i=0;i<16;i++)fb(.045,.87,.025,.29+i*(w-.58)/15,.49,-.095,palette.dark);
   fb(w-.50,.60,.06,w/2,2.20,-.03,palette.dark);
   // Display panels use food silhouettes, with no invented menu or prices.
   for(let i=0;i<3;i++){
    const u=.65+i*(w-1.30)/2;fb(.62,.43,.025,u,2.20,.013,palette.timber);
    fb(.022,.30,.018,u,2.17,.035,palette.food);
    for(let j=0;j<3;j++)shaped(new THREE.SphereGeometry(.048,8,4),u,2.12+j*.072,.053,palette.food);
   }
   for(const u of [.30,w-.30]){
    shaped(new THREE.CylinderGeometry(.14,.14,.33,10),u,2.31,-.20,palette.red);
    for(const y of [2.12,2.50])shaped(new THREE.CylinderGeometry(.11,.11,.045,10),u,y,-.20,palette.dark);
   }
   fb(w-.57,.035,.042,w/2,2.77,.39,palette.dark);
   for(let i=0;i<7;i++){
    const u=.34+i*(w-.68)/6;
    fb(.025,.124,.025,u,2.722,.39,palette.dark);
    shaped(new THREE.SphereGeometry(.049,8,4),u,2.64,.39,palette.lamp);
   }
   for(const u of [w*.32,w*.67])fb(.74,.07,.42,u,1.055,-.42,palette.dark);
   // One upper window is visible above the awning; the rest remains plain.
   fb(1.50,1.18,.04,w/2,4.43,-.04,palette.dark);
   for(const du of [-.72,0,.72])fb(.045,1.22,.07,w/2+du,4.43,.005,palette.stone);
   for(const y of [3.84,5.02])fb(1.50,.045,.07,w/2,y,.005,palette.stone);
  }
 }
 const alley=oicyAlley(features,surfaces);
 if(alley){
  for(const g of alley.fixtures)put(g,palette.cloth);
  for(const g of alley.lanterns)put(g,palette.lamp);
 }
 for(const [material,parts]of batches){const geometry=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());const mesh=new THREE.Mesh(geometry,material);mesh.name='Keihan food storefront material';mesh.castShadow=!material.transparent&&material!==palette.lamp;mesh.receiveShadow=material!==palette.lamp;group.add(mesh);}
 const publicStores=stores.map(({at,...s})=>s);
 const surfaceHeight=(x,z)=>{
  for(const s of stores){if(!s.publicRecess&&!s.machineRecess)continue;const a=s.points[s.edge],dx=x-a[0],dz=z-a[2],u=dx*s.t[0]+dz*s.t[1],v=dx*s.n[0]+dz*s.n[1];if(s.machineRecess&&u>=s.machineRecess.uMin&&u<=s.machineRecess.uMax&&v<=0&&v>=-s.machineRecess.depth)return s.floor;if(s.publicRecess&&u>=.22&&u<=s.width-.22&&v<=0&&v>=-s.publicRecess)return s.floor;}
  return alley?.surfaceHeight(x,z)??null;
 };
 group.userData={built:true,builtIds:stores.map(s=>s.id),storefronts:publicStores,lightPositions,alleyEmitters:alley?.emitters??[],openServiceBays:4,surfaceHeight,collidersAdded:pending.length,materialBatches:group.children.length,drawBatches:group.children.length,triangles:group.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),sources:['https://www.youtube.com/watch?v=pzqrZKD0eR8&t=156s','https://www.fushimiinarioicyvillage.com/','https://www.youtube.com/watch?v=K0UC5GkHbaU&t=35s','https://inari-kyoto.com/hogyokudo','https://inari-kyoto.com/kyozuan','Street View October 2024 panorama jdt_0bBLBQcMoedhCMDVJA','Street View November 2020 panorama 6ki716lGb157sL6O6f-Gqw'],provenance:'Named OSM footprints 305213552/305213538 and merchant-association photos. North-side counter appearance from October 2024 Street View; parcel 305213554 is photo-inferred. Anonymous rows 305213533/305213560 interpret observed November 2020 facade classes. The independently mapped OICY courtyard includes the pair of passage walls observed in the March 2026 walk.',inferred:'Six-metre envelopes retain the existing default two-storey massing. Counter dimensions, upper elevations outside the crop and exact product positions are inferred. Public-road fronts remain clear. Four open anonymous service bays are interpretive additions requested for the expanded experience, not observed operating-status claims. No claim of current inventory or surveyed dimensions. Cloth seams, sloped canopies and piped soft-serve/product forms use the user video as typological reference; its edited sequence does not establish these exact parcel details.'};
 group.userData.productDetails={source:'https://inari-kyoto.com/kyozuan',categories:['tofu-soft-serve','matcha-tofu-soft-serve'],boards:2,caseProducts:['soy-milk doughnuts','soy-milk pudding'],menuSource:'https://kyouzuan-hushimiinariten.take-eats.jp/',inferred:'Original product-category typography, colors and board placement; not a current menu or stock claim.'};
 group.userData.hogyokudoDetails={source:'https://inari-kyoto.com/hogyokudo',photo:'https://inari-kyoto.com/wp/wp-content/uploads/2021/12/hogyokudo_main.jpg',features:['paired angled glazed timber cases','rigid ribbed lower eave beneath tiled ledge','recessed timber surround and panel','fox and bell senbei silhouettes'],inferred:'Case and canopy dimensions, framing, workshop depth and product placement are approximate; no current stock claim.'};
 root.add(group);colliders.push(...pending);return {group,...group.userData};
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
