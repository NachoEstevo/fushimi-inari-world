import {sharpPrint} from './sharp-prints.mjs';
import {buildCabinets,compactDisplay,streetMachines} from './vending-cabinets.mjs';
import {coaster} from './keihan-dessert-counter.mjs';
import {paintSauces,sauceBottles} from './keihan-grill-counter.mjs';
import {drawFoodFinish,foodUV,servingCaddy} from './keihan-food-finish.mjs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {inaSite,inaTray} from './ina-matcha-counter.mjs';
import {yataiSite,yataiWorktop,grillTurner} from './keihan-yatai-grill.mjs';
import {appendStreetFood,STREET_FOOD_ITEMS} from './keihan-street-food.mjs';
import {DRINK_PRODUCTS,createDrinkVesselResources} from './drink-vessels.mjs';
import {createVendingSelectionLamp,drawVendingAtlas,setVendingSelectionLamp} from './vending-face.mjs';
import {markGlazing} from './glazing-mark.mjs';

export const STREET_DRINKS=DRINK_PRODUCTS;

// Small, explicit machine interaction: selection, release, collection. There
// is no payment, stock persistence or network service in this scene prop.
export function createDrinkMachineState(onChange=()=>{}){
 const state={selected:0,phase:'ready',collected:0};
 const report=()=>state.phase==='dispensed'?`${STREET_DRINKS[state.selected].name} is in the collection tray.`:`Selected: ${STREET_DRINKS[state.selected].name}.`;
 return {state,select(){if(state.phase==='dispensed')return 'Collect the drink before choosing another.';state.selected=(state.selected+1)%STREET_DRINKS.length;onChange(state);return report();},
  selectIndex(index){if(state.phase==='dispensed')return 'Collect the drink before choosing another.';if(!Number.isInteger(index)||index<0||index>=STREET_DRINKS.length)return 'Choose an available drink.';state.selected=index;onChange(state);return report();},
  dispense(){if(state.phase==='dispensed')return 'Your drink is already in the tray.';state.phase='dispensed';onChange(state);return report();},
  collect(){if(state.phase!=='dispensed')return 'Choose a drink and press Dispense first.';const name=STREET_DRINKS[state.selected].name;state.phase='ready';state.collected++;onChange(state);return `${name} collected.`;},report};
}

// A typed completion follows collection, never dispensing or a proximity visit.
export function createDrinkCollectionAction(controller,machineId){
 return ()=>{
  if(controller.state.phase!=='dispensed')return controller.dispense();
  const drink=STREET_DRINKS[controller.state.selected],message=controller.collect();controller.select();
  return {message,event:{type:'drink.collected',drink:drink.name,color:drink.color,productId:drink.id,machineId}};
 };
}

function atlasTexture(){
 if(typeof document==='undefined'){const t=new THREE.DataTexture(new Uint8Array([235,230,208,255]),1,1);t.needsUpdate=true;return t;}
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;const context=canvas.getContext('2d');
 if(!context)return null;
 paintCommerceSheet(context);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 return sharpPrint(t,paintCommerceSheet);
}

// Two hand-lettered boards: the grill's menu and what is on the bars today.
function skewer(c,x,y,scale,tone){
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.42);
 c.fillStyle='#d9bd86';c.fillRect(-70,-2.5,150,5);
 for(let i=0;i<3;i++){
  const g=c.createRadialGradient(-42+i*34,-7,2,-42+i*34,0,19);
  g.addColorStop(0,tone[0]);g.addColorStop(.62,tone[1]);g.addColorStop(1,tone[2]);
  c.fillStyle=g;c.beginPath();c.arc(-42+i*34,0,18,0,Math.PI*2);c.fill();
  c.fillStyle='#4a210f66';c.fillRect(-50+i*34,-4,16,3);c.fillRect(-49+i*34,5,13,3);
 }
 c.restore();
}

function paintGrillMenu(c){
 const tones={sauce:['#e8a552','#a85a22','#6d3212'],soy:['#e9c589','#b98245','#875326'],bean:['#8c5a5c','#5b3037','#381a20'],green:['#c9d68b','#87a04b','#5a7030']};
 c.fillStyle='#22372f';c.fillRect(512,0,512,512);
 c.strokeStyle='#b99d6c';c.lineWidth=5;c.strokeRect(526,14,484,484);
 c.fillStyle='#f4e8c4';c.font='bold 58px serif';c.fillText('お品書き',768,62);
 c.font='21px serif';c.fillStyle='#c9b27f';c.fillText('CHARCOAL-GRILLED DANGO',768,107,430);
 for(const [i,[ja,en,tone]]of [['みたらし団子','Sweet soy glaze','sauce'],['焼きだんご','Soy sauce','soy'],['あんだんご','Red bean paste','bean'],['よもぎ団子','Mugwort','green']].entries()){
  const y=172+i*82;skewer(c,612,y+4,.86,tones[tone]);
  c.textAlign='left';c.fillStyle='#f7edcf';c.font='bold 40px serif';c.fillText(ja,694,y-8,285);
  c.fillStyle='#c9b27f';c.font='21px serif';c.fillText(en,696,y+25,280);c.textAlign='center';
  if(i<3){c.fillStyle='#b99d6c55';c.fillRect(552,y+44,432,2);}
 }
 c.fillStyle='#faf0da';c.fillRect(512,512,512,512);
 c.fillStyle='#a7301f';c.fillRect(512,512,465,76);
 c.fillStyle='#fff3d6';c.font='bold 44px serif';c.fillText('本日のおすすめ',744,552,420);
 skewer(c,640,690,1.35,tones.sauce);skewer(c,840,690,1.35,tones.green);
 c.fillStyle='#4b2417';c.font='bold 33px serif';c.fillText('みたらし',636,776);c.fillText('よもぎ',842,776);
 c.fillStyle='#a7301f';c.font='bold 31px serif';c.fillText('炭火で一本ずつ焼いています',744,828,430);
 c.fillStyle='#6b5239';c.font='21px serif';c.fillText('Grilled over charcoal, one by one',744,865,420);
}

function paintCommerceSheet(c){
 c.fillStyle='#e9e8de';c.fillRect(0,0,1024,1024);c.textAlign='center';c.textBaseline='middle';
 drawVendingAtlas(c);
 paintGrillMenu(c);
 paintSauces(c);
 drawFoodFinish(c);
}

function geometryBatch(group,palette,shift){
 const parts=new Map();
 function put(g,key,color){
  if(shift)g.translate(shift.x,shift.y,shift.z);
  if(palette[key].userData.food)foodUV(g);
  const geometry=g.index?g.toNonIndexed():g;
  if(geometry!==g)g.dispose();
  if(palette[key].vertexColors&&!geometry.hasAttribute('color')){
   const c=new THREE.Color(color??'#ffffff'),values=new Float32Array(geometry.attributes.position.count*3);
   for(let i=0;i<values.length;i+=3){values[i]=c.r;values[i+1]=c.g;values[i+2]=c.b;}
   geometry.setAttribute('color',new THREE.BufferAttribute(values,3));
  }
  if(!parts.has(key))parts.set(key,[]);
  parts.get(key).push(geometry);
 }
 return {put,box(w,h,d,x,y,z,key,color){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);put(g,key,color);},
  cylinder(r1,r2,h,x,y,z,key,color,segments=10){const g=new THREE.CylinderGeometry(r1,r2,h,segments);g.translate(x,y,z);put(g,key,color);},
  finish(){for(const [key,geometries]of parts){const g=mergeGeometries(geometries,false);geometries.forEach(p=>p.dispose());const m=new THREE.Mesh(g,palette[key]);m.name=group.name+' · '+key;m.castShadow=key!=='print'&&key!=='glass'&&key!=='drinkLabel';m.receiveShadow=key!=='glass';group.add(m);}parts.clear();}
 };
}

// Local centre of the wrapper holder inside the staff recess.
const senbeiHolder={u:1.692,v:-.78,base:.86};
export function planKeihanCommerce(assembly){
 const stores=assembly?.keihanFrontages?.storefronts??[],machines=[],vendorStations=[],sites=[];
 const platformFloor=assembly?.keihanStation?.spec?.platformFloor;
 if(Number.isFinite(platformFloor))for(const [i,z]of [-169,-170.25].entries())machines.push({id:`keihan-platform-machine-${i+1}`,position:[-299.65,platformFloor,z],yaw:-Math.PI/2,existingCollider:true,color:i?'#24394b':'#20374d'});
 for(const s of stores){
  if(!Number.isFinite(s.floor)||!Number.isFinite(s.width)||!s.points?.[s.edge]||!s.t?.every(Number.isFinite)||!s.n?.every(Number.isFinite))continue;
  const a=s.points[s.edge],at=(u,v)=>[a[0]+s.t[0]*u+s.n[0]*v,s.floor,a[2]+s.t[1]*u+s.n[1]*v];
  if(['senbei','soft-serve','grill'].includes(s.kind)){
   const vendorPosition=at(s.width/2,-1.12),u=s.kind==='senbei'?.90:s.kind==='soft-serve'?.94:s.width/2;
   // Inner rear corner of the first glazed case. This leaves the display
   // tray and open gift boxes clear and stays within the attendant's reach.
   const counterPosition=s.kind==='senbei'?at(1.508,-.661):
    s.kind==='soft-serve'?at(1.538,-.667):at(u-.094,-.64);
   counterPosition[1]+=s.kind==='grill'?1.02:1.23;
   vendorStations.push({id:s.id,kind:s.kind,position:vendorPosition,yaw:Math.atan2(s.n[0],s.n[1])});
   // The approach point is on the pavement. Aim at the opening above the
   // glazed counter, shared by the attendant and the prepared serving.
   const [nx,nz]=s.n;
   const focus={x:counterPosition[0],y:s.floor+1.4,z:counterPosition[2],nx,nz,halfWidth:.65,halfHeight:.52};
   const site={id:s.id,kind:s.kind,name:s.name,position:at(u,.65),counterPosition,vendorPosition,focus};
   if(s.kind==='senbei'){
    site.stockPosition=at(senbeiHolder.u,senbeiHolder.v);
    site.stockPosition[1]+=senbeiHolder.base;
   }
   if(s.kind==='soft-serve'||s.kind==='grill'){
    const cold=s.kind==='soft-serve';
    site.stockPosition=at(s.width/2-.338,cold?-.81:-.784);
    site.stockPosition[1]+=cold?.86:1.06;
   }
   sites.push(site);
  }
  if(s.kind.endsWith('-row')&&s.machineRecess){const p=at(s.kind==='red-awning-row'?s.width-.70:.70,-.43);machines.push({id:`${s.id}-drink-machine`,position:p,yaw:Math.atan2(s.n[0],s.n[1]),existingCollider:false,color:s.kind==='red-awning-row'?'#bd3d31':'#e3ded0'});}
 }
 machines.push(...streetMachines(assembly));
 for(const stand of [yataiSite(assembly),inaSite(assembly)])if(stand){
  sites.push(stand);
  vendorStations.push({id:stand.id,kind:stand.kind,position:stand.vendorPosition,yaw:Math.atan2(stand.focus.nx,stand.focus.nz)});
 }
 return {machines,vendorStations,sites};
}

export function installKeihanStreetCommerce(assembly){
 const root=assembly?.root;if(!root||!assembly?.legacy?.interactables||!Array.isArray(assembly.colliders))return {built:false,reason:'Street owners unavailable'};
 const existing=root.getObjectByName('Keihan commerce r104');if(existing)return existing.userData.runtime;
 const plan=planKeihanCommerce(assembly);if(!plan.machines.length&&!plan.sites.length)return {built:false,reason:'No supported commerce positions'};
 const group=new THREE.Group();group.name='Keihan commerce r104';
 const texture=atlasTexture(),drinkResources=createDrinkVesselResources(),borrowedDrinkGeometry=new Set(),palette={
  color:new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.64}),
  metal:new THREE.MeshStandardMaterial({color:'#aab2af',roughness:.32,metalness:.7}),
  dark:new THREE.MeshStandardMaterial({color:'#17252a',roughness:.65}),
  white:new THREE.MeshStandardMaterial({color:'#e9e5d8',roughness:.72}),
  glaze:new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.28,map:texture}),
  print:new THREE.MeshStandardMaterial({map:texture,roughness:.65,emissive:'#b8d1c7',emissiveIntensity:.10}),
  drinkLabel:drinkResources.materials.drinkLabel,
  drinkBacklit:drinkResources.materials.drinkBacklit,
 };
 const servingPalette={...palette,color:palette.color.clone()};
 servingPalette.color.map=texture;
 servingPalette.color.userData.food=true;palette.glaze.userData.food=true;
 const machinePalette={...palette,
  color:new THREE.MeshPhysicalMaterial({color:'#ffffff',vertexColors:true,roughness:.42,metalness:.02,clearcoat:.18,clearcoatRoughness:.30}),
  print:new THREE.MeshStandardMaterial({map:texture,roughness:.45,alphaTest:.1,emissive:'#e3f3ed',emissiveIntensity:.38}),
  glass:markGlazing(new THREE.MeshPhysicalMaterial({color:'#b9d7d5',transparent:true,opacity:.085,depthWrite:false,roughness:.12,ior:1.5,envMapIntensity:.7}),'clear','Food service case glass')
 };
 // Keep dark ink dark on the station machines while the backlit drinks,
 // labels and price strips retain their colour after dusk.
 const stationPalette={...machinePalette,print:machinePalette.print.clone()};
 stationPalette.print.emissiveMap=texture;stationPalette.print.emissiveIntensity=.62;
 const detailGroups=[],machines=[],colliders=[];
 const draw=(owner,station,shift)=>geometryBatch(owner,station?stationPalette:machinePalette,shift);
 const displays=buildCabinets(plan.machines,group,detailGroups,draw,drinkResources,STREET_DRINKS);
 const machineGroups=detailGroups.length;
 for(const {owner,spec,productButtons,collectionTarget}of displays){
  const lamp=createVendingSelectionLamp();owner.add(lamp);
  const can=new THREE.Group();can.position.set(.025,.333,.42);can.rotation.z=Math.PI/2;can.visible=false;can.name='Dispensed drink in collection tray';owner.add(can);
  for(const [i,drink] of STREET_DRINKS.entries()){const model=drinkResources.create(drink.id);model.visible=i===0;model.traverse(o=>{if(o.isMesh)borrowedDrinkGeometry.add(o.geometry);});can.add(model);}
  const controller=createDrinkMachineState(state=>{can.visible=state.phase==='dispensed';can.children.forEach((model,i)=>{model.visible=i===state.selected;});setVendingSelectionLamp(lamp,state.selected);});
  owner.userData.interactable={language:'en',title:spec.existingCollider&&!spec.finish?'Platform drink machine':'Street drink machine',description:'Choose a drink, dispense it, then collect it from the lower tray.',note:'Interactive scene prop · no payment required.',actions:[{label:'Next drink',run:()=>controller.select()},{label:'Dispense',run:()=>controller.dispense()},{label:'Collect drink',run:()=>controller.collect()}]};
  const nx=Math.sin(spec.yaw),nz=Math.cos(spec.yaw),[x,y,z]=spec.position;
  Object.assign(owner.userData.interactable,{proximity:true,cooldownMs:650,
   focus:{x:x+nx*.41,y:y+1.2,z:z+nz*.41,nx,nz,halfWidth:.48*owner.scale.x,halfHeight:.85},
   directAction:createDrinkCollectionAction(controller,spec.id??owner.name)});
  Object.defineProperty(owner.userData.interactable,'prompt',{get:()=>controller.state.phase==='dispensed'?'Collect drink':'Get a drink',enumerable:true});
  if(!spec.existingCollider)colliders.push({type:'box',args:[spec.position[0],spec.position[2],.52,.35,spec.yaw,spec.position[1],spec.position[1]+1.85,'keihan-street-vending']});
  machines.push({group:owner,spec,controller,can,lamp,productButtons,collectionTarget,trayAt:null,lastPhase:null});
 }
 const ina=plan.sites.find(s=>s.kind==='ina');
 if(ina){
  const owner=new THREE.Group(),{x,y,z,height}=assembly.keihanStreetContext.inaKiosk;
  owner.name='Counter details '+ina.id;owner.position.set(x,y+height,z);owner.rotation.y=Math.PI/2;
  owner.userData.detailRadius=26;group.add(owner);detailGroups.push(owner);
  const b=geometryBatch(owner,palette);
  servingCaddy(b,owner,ina);inaTray(b,owner,ina);b.finish();compactDisplay(owner);
 }
 const yatai=plan.sites.find(s=>s.kind==='yatai');
 if(yatai){
  const owner=new THREE.Group(),{x,y,z,height}=assembly.keihanStreetContext.grill;
  owner.name='Counter details '+yatai.id;owner.position.set(x,y+height,z);
  owner.userData.detailRadius=26;group.add(owner);detailGroups.push(owner);
  const b=geometryBatch(owner,servingPalette);
  yataiWorktop(b);
  servingCaddy(b,owner,yatai);
  b.finish();
  const tool=new THREE.Group();tool.name='Yatai · turner';
  tool.rotation.y=Math.PI;tool.visible=false;owner.add(tool);
  const blade=geometryBatch(tool,palette);grillTurner(blade);blade.finish();
 }
 // Details stay on existing counters and upper facades. In particular, the
 // attendant strip v=-1.12 is reserved and public centerlines remain clear.
 for(const s of assembly.keihanFrontages?.storefronts??[]){
  if(!['senbei','soft-serve','grill'].includes(s.kind))continue;
  const a=s.points[s.edge],owner=new THREE.Group();owner.name=`Counter details ${s.id}`;owner.position.set(a[0],s.floor,a[2]);owner.rotation.y=s.yaw;owner.userData.detailRadius=32;group.add(owner);detailGroups.push(owner);
  const b=geometryBatch(owner,s.kind==='soft-serve'?servingPalette:palette);
  const box=(w,h,d,u,y,v,key,color)=>b.box(w,h,d,u,y,-v,key,color);
  const onCounter=s.kind==='grill'?1.02:1.235;
  if(s.kind==='grill'){
   // On the two existing grills: three actual bamboo skewers each, with
   // individually rounded and lightly toasted dango resting on the bars.
   for(const [side,u] of [s.width*.32,s.width*.67].entries()){
    for(let row=0;row<4;row++)for(const du of [-.215,.02])
     appendStreetFood(b,'grill','dango',{position:[u+du,1.141,.275+row*.093],pose:'horizontal'});
    // Live charcoal between the bars. Values above one keep it glowing in
    // the shade of the awning without another light.
    for(let i=0;i<16;i++){
     const coal=new THREE.IcosahedronGeometry(.026+.008*(i*7%3),0).scale(1.2,.34,1);
     const heat=(i*5+side)%4,tint=new THREE.Color(heat?1.4+heat*.9:.10,heat?.22+heat*.22:.08,heat?.05:.07);
     b.put(coal.rotateY(i*1.7).translate(u-.29+(i%8)*.083,1.093,.33+(i>>3)*.17+.02*(i%3)),'color',tint);
    }
   }
   // Finished portions wait on a lacquered tray, already dipped in sauce.
   const tray=s.width*.5;
   box(.34,.018,.24,tray,onCounter+.10,-.40,'color','#3a1712');
   for(let row=0;row<4;row++)appendStreetFood(b,'grill','dango',{position:[tray-.10,onCounter+.134,.325+row*.05],pose:'horizontal'});
  }else for(let j=0;j<2;j++){
   const isWafer=s.kind==='senbei',edgeOffset=isWafer?.90:j?.83:.94;
   const u=j?s.width-edgeOffset:edgeOffset,trayY=onCounter+.0175;
   box(.64,.035,.31,u,onCounter,-.30,'metal');
   if(isWafer){
    // The shop makes two sizes of pressed mask. Show their sloping brow in
    // profile as well as a small face-up stack like the association photograph.
    for(const [du,scale] of [[-.21,1],[.21,.82]]){
     appendStreetFood(b,'senbei','fox-senbei',{position:[u+du,trayY,.246],pose:'rack',scale,variant:j*3+du*4});
     const support=new THREE.BoxGeometry(.045,.075*scale,.009);
     support.rotateX(.56);support.translate(u+du,trayY+.039*scale,.246+.028*scale);
     b.put(support,'metal');
    }
    appendStreetFood(b,'senbei','fox-senbei',{position:[u,trayY,.21],pose:'stack',variant:j+1});
   }else{
    // Two legible servings per tray. The old blank upright block hid the cup
    // lip from pavement height. The storefront's own signs identify the shop.
    for(const [du,item] of [[-.12,j?'matcha':'tofu'],[.12,j?'tofu':'matcha']]){
     b.put(coaster(item).translate(u+du,trayY,.30),'color');
     appendStreetFood(b,'soft-serve',item,{position:[u+du,trayY+.016,.30]});
    }
   }
  }
  // Cooking equipment and the grill menu belong only to the food counter,
  // not the named senbei or tofu/soft-serve merchants.
  if(s.kind==='grill'){
  const side=.27;
  b.cylinder(.066,.055,.15,side,onCounter+.075,.36,'color','#533d2b');
  for(let i=0;i<7;i++)box(.009,.24,.009,side-.04+i*.012,onCounter+.18,-.36,'color','#cfb98e');
  sauceBottles(b,s.width,onCounter);
  for(let i=0;i<4;i++)b.cylinder(.045,.036,.045,s.width-.30,onCounter+.025+i*.035,.58,'white',undefined,8);
  for(const side of [-1,1]){
   const arm=new THREE.BoxGeometry(.012,.018,.156).rotateY(-side*.159);
   b.put(arm.translate(.519+side*.013,onCounter+.009,.175),'metal');
  }
  // Printed menu hangs above head clearance, facing the public street.
  const menu=new THREE.PlaneGeometry(.50,.66);const uv=menu.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)*.5,.5+uv.getY(i)*.5);menu.rotateY(Math.PI);menu.translate(.45,s.kind==='grill'?1.62:1.80,-.025);b.put(menu,'print');
  const today=new THREE.PlaneGeometry(.50,.404),tuv=today.attributes.uv;for(let i=0;i<tuv.count;i++)tuv.setXY(i,(512+tuv.getX(i)*465)/1024,1-(512+(1-tuv.getY(i))*376)/1024);
  b.put(today.rotateY(Math.PI).translate(s.width-.45,1.70,-.025),'print');
  for(const u of [s.width*.25,s.width*.5,s.width*.75]){box(.035,.38,.035,u,2.55,.11,'color','#714b30');const g=new THREE.SphereGeometry(.12,10,6);g.scale(1,1.32,1);g.translate(u,2.36,-.11);b.put(g,'color','#b94730');for(const y of [2.18,2.53])b.cylinder(.08,.08,.03,u,y,-.11,'dark',undefined,8);}
  }else if(s.kind==='senbei'){
   // The inner wooden lip hides the portion until the attendant lifts it.
   // The back stays open to the seller. Everything is behind the glazing.
   const {u,v,base}=senbeiHolder;
   box(.234,.018,.132,u,base-.009,v+.037,'color','#805138');
   box(.232,.214,.017,u,base+.107,v+.098,'color','#733724');
   box(.012,.176,.124,u+.11,base+.088,v+.035,'color','#67331e');
   box(.234,.017,.022,u,base+.207,v+.098,'color','#d4995d');
   box(.205,.089,.003,u,base+.126,v+.108,'color','#b16a42');
   for(const du of [-.079,.079])box(.012,.012,.005,u+du,base+.126,v+.11,'color','#e9be77');
   // Merchant-association photo: slim ceiling strips, no red lantern row.
   for(const u of [s.width*.26,s.width*.5,s.width*.74])box(.025,.025,.75,u,2.53,-.70,'white');
  }
  if(s.kind!=='senbei')servingCaddy(b,owner,plan.sites.find(site=>site.id===s.id));
  // Small visible shutter-box, drainpipe and service fittings add depth to
  // the upper store without replacing its registered architecture.
  box(.08,3.0,.08,s.width-.10,3.60,.09,'metal');box(.68,.38,.23,s.width-.55,3.33,.13,'white');
  for(let i=0;i<7;i++)box(.53,.018,.015,s.width-.55,3.20+i*.04,.253,'dark');
  b.finish();
 }
 root.add(group);assembly.colliders.push(...colliders);assembly.legacy.interactables.push(...machines.map(m=>m.group));group.updateMatrixWorld(true);
 const drinkMaterials=new Set(Object.values(drinkResources.materials));
 const ownedGeometry=new Set(),ownedMaterials=new Set([...Object.values(palette),...Object.values(machinePalette),stationPalette.print].filter(m=>!drinkMaterials.has(m)));
 let triangles=0,batches=0;
 group.traverse(o=>{if(o.isMesh){if(!borrowedDrinkGeometry.has(o.geometry))ownedGeometry.add(o.geometry);if(!drinkMaterials.has(o.material))ownedMaterials.add(o.material);}});
 group.traverseVisible(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;batches++;}});
 // Templates are prepared once; served/held clones borrow their geometries
 // and materials. The commerce owner alone releases those resources.
 ownedMaterials.add(servingPalette.color);
 const servingTemplates=new Map();let servingTriangles=0;
 for(const [kind,items] of Object.entries(STREET_FOOD_ITEMS))for(const item of items){
  if(kind==='yatai'&&!yatai||kind==='ina'&&!ina)continue;
  const template=new THREE.Group();template.name=`Street serving ${item}`;
  const bites=kind==='senbei'?2:3,batchesByStage=[];
  for(let stage=0;stage<=bites;stage++){const part=new THREE.Group();part.name=`Food portion ${stage}`;part.userData.stage=stage;template.add(part);batchesByStage.push(geometryBatch(part,servingPalette));}
  appendStreetFood({put(geometry,key,color,stage){batchesByStage[stage].put(geometry,key,color);}},kind,item,{packaged:true});
  for(const batch of batchesByStage)batch.finish();
  if(kind==='ina')for(const part of template.children)compactDisplay(part);
  template.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;ownedGeometry.add(o.geometry);servingTriangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  servingTemplates.set(`${kind}:${item}`,{template,bites});
 }
 const stats={machines:machines.length,foodCounters:detailGroups.length-machineGroups,drawBatches:batches,triangles,servingTriangles,collidersAdded:colliders.length,textureAtlases:2,pointLights:0};
 let disposed=false;
 const runtime={built:true,group,detailGroups,machines,vendorStations:plan.vendorStations,sites:plan.sites,stats,
  createServing(kind,item){
   const entry=disposed?null:servingTemplates.get(`${kind}:${item}`);if(!entry)return null;
   const model=entry.template.clone(true),parts=model.children;model.userData.bites=entry.bites;
   model.userData.preparationRoots=parts.slice();
   model.userData.setBitesRemaining=value=>{const remaining=Math.max(0,Math.min(entry.bites,Math.floor(Number(value)||0)));for(const part of parts)part.visible=part.userData.stage===0||(kind==='senbei'?part.userData.stage===remaining:part.userData.stage<=remaining);};
   model.userData.setBitesRemaining(entry.bites);
   return model;
  },
  createDrink(productId){return disposed?null:drinkResources.create(productId);},
  update(camera,time){if(disposed)return;for(const m of machines){if(!m.group.visible||Math.hypot(camera.position.x-m.spec.position[0],camera.position.z-m.spec.position[2])>22)continue;const phase=m.controller.state.phase;if(phase!==m.lastPhase){m.lastPhase=phase;m.trayAt=phase==='dispensed'?time:null;m.lamp.material.color.setHex(phase==='dispensed'?0xffdb85:0xc7f0a2);}
   const age=m.trayAt===null?1:Math.max(0,time-m.trayAt),settling=age<.65?Math.exp(-age*13):0;m.can.position.y=.333+.055*settling*Math.abs(Math.cos(age*10));m.can.rotation.x=settling?.08*settling*Math.sin(age*12):0;}},dispose(){
  if(disposed)return;disposed=true;group.removeFromParent();
  for(const {group:owner}of machines){const i=assembly.legacy.interactables.indexOf(owner);if(i!==-1)assembly.legacy.interactables.splice(i,1);}
  for(const collider of colliders){const i=assembly.colliders.indexOf(collider);if(i!==-1)assembly.colliders.splice(i,1);}
  for(const geometry of ownedGeometry)geometry.dispose();for(const material of ownedMaterials)material.dispose();texture?.dispose();drinkResources.dispose();servingTemplates.clear();
 }};
 group.userData.runtime=runtime;return runtime;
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
