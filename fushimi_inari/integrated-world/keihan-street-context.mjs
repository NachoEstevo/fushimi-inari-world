import * as THREE from 'three';
import {createKeihanContextMaterials,applyMetricUVs} from './keihan-context-materials.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {KEIHAN_BUILDING_IDS,KEIHAN_PLATFORM1,KEIHAN_PLATFORM2,insideKeihanPolygon} from './keihan-station-spec.mjs';
import {keihanFrontageIds} from './keihan-frontages.mjs';
import {applyMerchantPrint,merchantPrintTexture} from './keihan-merchant-print.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {streetMerchant,streetShop} from './keihan-merchant-street.mjs';
import {streetReturn,inariSides} from './keihan-merchant-returns.mjs';
import {hommachiFront,hommachiReturn} from './keihan-merchant-hommachi.mjs';
import {hommachiMachines,hommachiNorth,northHeight,parkingWall} from './hommachi-north.mjs';
import {crossingFacade} from './keihan-merchant-crossing.mjs';
import {bridgeParcel,bridgeFacade} from './keihan-bridge.mjs';
import {stationSide as stationSideDetails,marketCanopy} from './keihan-market-street.mjs';
import {stationParcel} from './keihan-street-survey.mjs';
import {bridgeBank} from './keihan-bridge-bank.mjs';
import {inariTerrace} from './keihan-bridge-terrace.mjs';
import {streetEaves} from './keihan-street-eaves.mjs';

const streets=['way/946510942','way/79699849','way/79699850'];
// Mapped east-gate alley and the canal-bank approach around the bridge.
// These bounds match the walked portions of the existing ground treatment;
// they do not promote the full northbound traces into authored context.
const pedestrianBounds={'way/777222941':[-122,-86],'way/118027062':[-161,-121],'way/790920573':[-160,-68]};
export const PARKING_REAR_FINISH_IDS=['way/768795455','way/1544363240'];
function parkingRearFace(id,points,ground){
 if(!PARKING_REAR_FINISH_IDS.includes(id))return null;
 const facing=[-303,-100];let best=null;
 for(let edge=0;edge<points.length;edge++){
  const a=points[edge],b=points[(edge+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,t=Math.max(0,Math.min(1,((facing[0]-a[0])*dx+(facing[1]-a[2])*dz)/(length*length))),distance=Math.hypot(a[0]+dx*t-facing[0],a[2]+dz*t-facing[1]);
  if(length<3||Math.abs(dx/length)<.95||z<facing[1]||distance>18)continue;
  if(!best||distance<best.distance)best={edge,distance,kind:'parking-rear-finish',road:{id:null,x:facing[0],z:facing[1],y:ground(x,z),direction:[dx/length,dz/length]}};
 }
 return best;
}
// These shells remain owned by the entrance-neighborhood builder. Only their
// previously plain Hommachi-facing finish is added here, never new walls.
export const HOMMACHI_FINISH_IDS=['way/305214379','way/305214381','way/305214941','way/305214944','way/305214945','way/795552054','way/795552055'];
function nearest(segments,x,z){
 let best=null;
 for(const s of segments){const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length2=dx*dx+dz*dz;if(length2<1e-8)continue;
  const t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/length2)),px=s.a[0]+t*dx,pz=s.a[2]+t*dz,d=Math.hypot(x-px,z-pz);
  if(!best||d<best.d)best={d,x:px,z:pz,y:s.ya+(s.yb-s.ya)*t,id:s.id,direction:[dx/Math.sqrt(length2),dz/Math.sqrt(length2)]};
 }return best;
}

function streetFaces(points,segments){
 const candidates=[];
 for(const id of [...new Set(segments.map(s=>s.id))]){
  const roadSegments=segments.filter(s=>s.id===id);let best=null;
  for(let edge=0;edge<points.length;edge++){
   const a=points[edge],b=points[(edge+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<2)continue;
   const road=nearest(roadSegments,(a[0]+b[0])/2,(a[2]+b[2])/2);
   const reach=pedestrianBounds[id]?6:15;
   if(road&&road.d<reach&&Math.abs((dx*road.direction[0]+dz*road.direction[1])/length)>.60&&(!best||road.d<best.distance))best={edge,distance:road.d,road};
  }
  if(best&&!candidates.some(c=>c.edge===best.edge))candidates.push(best);
 }
 return candidates.sort((a,b)=>a.distance-b.distance).slice(0,2);
}

// Permanent, source-footprint context is necessary at walking distance. The
// aerial chunks intentionally disappear nearby and cannot own these streets.
export function buildKeihanStreetContext(root,features,surfaces,materials={},colliders=[]){
 const name='Mapped Keihan street neighborhood',old=root.getObjectByName(name);if(old)return {group:old,...old.userData};
 const segments=surfaces?.segments?.filter(s=>streets.includes(s.id))??[];
 if(!segments.length||typeof surfaces.terrainHeight!=='function')return {built:false,builtIds:[],reason:'Mapped street datum unavailable'};
 const pedestrianSegments=surfaces.segments.filter(s=>{const bounds=pedestrianBounds[s.id],z=(s.a[2]+s.b[2])/2;return bounds&&z>=bounds[0]&&z<=bounds[1];});
 const entranceLayout=entranceNeighborhoodLayout(features),excluded=new Set([...KEIHAN_BUILDING_IDS,...keihanFrontageIds,'way/795552041','way/952687107',...entranceLayout.records.map(b=>b.id)]);
 for(const owner of root.children){for(const id of [...(owner.userData.builtIds??[]),...(owner.userData.sourceIds??[])])excluded.add(id);if(owner.userData.sourceFeature)excluded.add(owner.userData.sourceFeature);}
 const records=[],north=[],northRoad=surfaces.segments.filter(s=>s.id==='way/57832384'&&s.a?.[2]>-148&&s.b?.[2]<-95);
 for(const b of features.buildings){
  if(excluded.has(b.id)||b.tags?.building==='roof'||b.tags?.religion||b.tags?.building==='shrine')continue;
  const points=b.points.slice(0,-1);if(points.length<3||!points.flat().every(Number.isFinite))continue;
  const cx=points.reduce((n,p)=>n+p[0],0)/points.length,cz=points.reduce((n,p)=>n+p[2],0)/points.length;
  if(cx>=-160&&cx< -120&&cz< -96&&cz> -146&&northRoad.length){
   const height=northHeight(b,points),road=height&&nearest(northRoad,cx,cz);
   if(road&&road.d<21&&Number.isFinite(road.y))north.push({id:b.id,points,center:[cx,cz],floor:road.y,height,
    heightSource:'PLATEAU 2025 LoD1 vertical span',frontage:null,frontages:[]});
  }
  if(cx<-360||cx>=-160||cz<-320||cz>35)continue;
  const road=nearest(segments,cx,cz),pedestrian=nearest(pedestrianSegments,cx,cz),stationSide=cx>=-350&&cx<=-280&&cz>=-310&&cz<=-125;
  const parcel=stationParcel(b.id,points);
  if(!road||road.d>45&&!stationSide&&!parcel?.railSide&&(!pedestrian||pedestrian.d>20))continue;
  if(points.some(p=>insideKeihanPolygon(p[0],p[2],KEIHAN_PLATFORM1)||insideKeihanPolygon(p[0],p[2],KEIHAN_PLATFORM2)))continue;
  const explicit=Number.parseFloat(b.tags?.height),levels=Number.parseFloat(b.tags?.['building:levels']);
  const bridge=bridgeParcel(b.id,points);
  const measured=northRoad.length?northHeight(b,points):null;
  const height=Number.isFinite(explicit)&&explicit>0?explicit:measured??parcel?.height??(Number.isFinite(levels)&&levels>0?levels*3:bridge?.height??6);
  const frontages=streetFaces(points,[...segments,...pedestrianSegments]);
  const parkingFace=parkingRearFace(b.id,points,surfaces.terrainHeight);
  if(parkingFace&&!frontages.some(f=>f.edge===parkingFace.edge))frontages.push(parkingFace);
  const pedestrianFace=frontages.find(f=>pedestrianBounds[f.road.id]);
  const support=pedestrianFace&&pedestrianFace.distance<road.d?{d:pedestrianFace.distance,y:pedestrianFace.road.y}:road.d>45&&!stationSide&&pedestrian?pedestrian:road;
  const floor=support.d<20?support.y:surfaces.terrainHeight(cx,cz);
  if(!Number.isFinite(floor)||!Number.isFinite(height))continue;
  const heightSource=Number.isFinite(explicit)&&explicit>0?'OSM height':measured?'PLATEAU 2025 LoD1 vertical span':parcel?'PLATEAU 2025 body height':Number.isFinite(levels)&&levels>0?'OSM storeys at estimated 3m':bridge?'PLATEAU envelope and street photograph estimate':'inferred two-storey 6m envelope';
  const record={id:b.id,points,center:[cx,cz],floor,height,heightSource,frontage:frontages[0]??null,frontages};
  if(bridge?.height===height){record.bridgeFinish=bridge.kind;record.bridgeTint=bridge.tint;}
  if(parcel?.height===height){record.storeys=parcel.storeys;record.railSide=parcel.railSide;}
  records.push(record);
 }
 if(!records.length)return {built:false,builtIds:[],reason:'No eligible mapped street footprints'};
 const {palette}=createKeihanContextMaterials(),surfaceLibrary=materials?.architecturalSurfaceLibrary;
 palette.cloth.map=merchantPrintTexture(root);
 if(surfaceLibrary?.getMaps){
  const timber=surfaceLibrary.getMaps('timber'),plaster=surfaceLibrary.getMaps('plaster'),oldPlaster=palette.plaster.bumpMap;
  Object.assign(palette.timber,timber);palette.timber.color.set('#beb3a6');palette.timber.bumpScale=.002;
  palette.plaster.bumpMap=plaster.bumpMap;palette.plaster.roughnessMap=plaster.roughnessMap;palette.plaster.bumpScale=.0007;
  oldPlaster.dispose();
 }
 const batches=new Map(),pending=[],merchantEmitters=[],bridgeParts=[],group=new THREE.Group();group.name=name;
 const existingEntrance=root.getObjectByName('Mapped entrance neighborhood context'),finishRecords=[];
 for(const detail of existingEntrance?.userData.facadeDetails??[]){
  if(detail.merchantLight)merchantEmitters.push(detail.merchantLight);
 }
 for(const spec of entranceLayout.records){
  if(!HOMMACHI_FINISH_IDS.includes(spec.id)||!existingEntrance?.userData.sourceIds?.includes(spec.id))continue;
  const frontages=streetFaces(spec.points,segments.filter(s=>s.id==='way/79699850'));if(!frontages.length)continue;
  const heights=spec.points.map(p=>surfaces.terrainHeight(p[0],p[2])).sort((a,b)=>a-b),oldFloor=heights[Math.floor((heights.length-1)/2)],floor=frontages[0].road.y,height=oldFloor+spec.height-floor;
  if(!Number.isFinite(height)||height<2.8)continue;
  finishRecords.push({...spec,floor,height,frontage:frontages[0],frontages,finishOnly:true,ownerTop:oldFloor+spec.height});
 }
 let northTriangles=0,northOwner=false;
 function part(g,mat,tint='#ffffff'){
  const geo=g.index?g.toNonIndexed():g;if(geo!==g)g.dispose();
  if(northOwner)northTriangles+=geo.attributes.position.count/3;
  if(mat===palette.plaster||mat===palette.shutter||(surfaceLibrary?.getMaps&&mat===palette.timber)){
   applyMetricUVs(geo);
   if(surfaceLibrary?.getMaps&&(mat===palette.plaster||mat===palette.timber)){
    const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.5,uv.getY(i)*1.5);
   }
  }
  if(mat===palette.cloth&&!geo.attributes.color)applyMerchantPrint(geo);
  if(mat.vertexColors&&!geo.attributes.color){const c=new THREE.Color(tint),colors=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b;}geo.setAttribute('color',new THREE.BufferAttribute(colors,3));}
  if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(geo);
 }
 const box=(w,h,d,x,y,z,mat,yaw=0,tint)=>{if(w>0&&h>0&&d>0)part(new THREE.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z),mat,tint);};
 const terrace=inariTerrace(records,features,surfaces,pending);
 if(terrace){
  bridgeParts.push(terrace.stand);
  part(terrace.fence,palette.cloth);part(terrace.apron,palette.cloth);part(terrace.north,palette.cloth);
 }
 const tints=['#d6d0bc','#c5c4b8','#e2dfd0','#bfb6a7','#cfc9b8'];
 for(const [index,s]of [...records,...finishRecords,...north].entries()){
  northOwner=index>=records.length+finishRecords.length;
  if(s===terrace?.stall){s.bridgeFinish='terrace';s.height=2.716;s.heightSource='parked food truck estimate';continue;}
  const {floor,height}=s,top=floor+height,points=s===terrace?.rear?terrace.shell:s.points;
  for(const frontage of s.frontages){
   if(streets.includes(frontage.road.id)){
    const shop=streetMerchant(s,frontage.edge);if(shop)frontage.merchant=shop;
   }
  }
  const tint=s.bridgeTint??s.frontages.find(f=>f.merchant)?.merchant.wall??tints[index%tints.length];
  if(!s.finishOnly){
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<.01)continue;
   const yaw=Math.atan2(-dz,dx),mx=(a[0]+b[0])/2,mz=(a[2]+b[2])/2,base=Math.min(floor-.16,surfaces.terrainHeight(a[0],a[2])-.08,surfaces.terrainHeight(b[0],b[2])-.08,surfaces.terrainHeight(mx,mz)-.08);
   const open=s.frontages.some(f=>f.edge===i&&f.merchant),bottom=open?floor+2.44:base;
   // The roof and foundation cover the wall caps. Spend those triangles
   // on the returns inside the recess, keeping the survey line and blocker.
   const wall=new THREE.BoxGeometry(length,top-bottom,.12);
   wall.setIndex([...wall.index.array.slice(0,12),...wall.index.array.slice(24)]);
   part(wall.rotateY(yaw).translate(mx,(top+bottom)/2,mz),palette.plaster,tint);
   const mid=[mx,mz],normal=[dz/length,-dx/length];
   const bridge=bridgeFacade(s,i,mid,normal,length,merchantEmitters,s===terrace?.rear),crossing=crossingFacade(s,i,mid,normal,length);
   if(bridge)bridgeParts.push(bridge);
   if(bridge||crossing)(s.crossingEdges??=[]).push(i);
   const wrapped=crossing??streetReturn(s,i,mid,normal,length)??hommachiReturn(s,i,mid,normal,length);
   if(wrapped)part(wrapped,palette.cloth);
   if(open){
    box(length,floor+.12-base,.12,mx,(floor+.12+base)/2,mz,palette.roof,yaw);
    box(.116,2.40,.12,mx,floor+1.30,mz,palette.timber,yaw);
   }
   pending.push({type:'box',args:[mx,mz,length/2,.06,yaw,base,top,'keihan_context_'+s.id.split('/')[1]]});
  }
  for(const cap of streetEaves(points,s.frontages,top))part(cap,palette.roof);
  const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();part(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,top+.065,0),palette.roof);
  }
  for(const frontage of s.frontages){
  if(s.crossingEdges?.includes(frontage.edge)||(northRoad.length&&parkingWall(s,frontage.edge)))continue;
  const a=points[frontage.edge],b=points[(frontage.edge+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),t=[dx/length,dz/length],yaw=Math.atan2(-dz,dx),mid=[(a[0]+b[0])/2,(a[2]+b[2])/2];
  let n=[t[1],-t[0]];if((frontage.road.x-mid[0])*n[0]+(frontage.road.z-mid[1])*n[1]<0)n=n.map(v=>-v);
  const fb=(w,h,d,u,y,v,mat,color)=>box(w,h,d,a[0]+t[0]*u+n[0]*v,floor+y,a[2]+t[1]*u+n[1]*v,mat,yaw,color);
  const panel=(w,h,u,y,v,mat)=>part(new THREE.PlaneGeometry(w,h).rotateY(Math.atan2(n[0],n[1])).translate(a[0]+t[0]*u+n[0]*v,floor+y,a[2]+t[1]*u+n[1]*v),mat);
  if(pedestrianBounds[frontage.road.id]||frontage.kind==='parking-rear-finish'){
   const returnFace=stationSideDetails(s,frontage.edge,mid,n,length);
   if(returnFace){part(returnFace,palette.cloth);continue;}
   // Remaining edges establish location and facing only.
   // Restrained wall-bound windows interpret anonymous neighborhood context;
   // no shopfront, awning or equipment projects into the narrow public route.
   const parking=frontage.kind==='parking-rear-finish',count=Math.max(1,Math.min(parking?2:3,Math.floor(length/3))),spacing=length/count;
   for(let i=0;i<count;i++){
    const u=(i+.5)*spacing,w=Math.min(parking?3:1.25,spacing-.5),windowHeight=parking?.55:.95;
    for(const y of parking?[2.1]:[1.7,...(height>4?[Math.min(4.2,height-.85)]:[])]){
     panel(w,windowHeight,u,y,.072,palette.glass);
     for(const offset of [-w/2,0,w/2])panel(.045,windowHeight+.07,u+offset,y,.10,palette.timber);
     for(const offset of [-1,1])panel(w+.08,.055,u,y+offset*(windowHeight/2+.025),.10,palette.timber);
    }
   }
   continue;
  }
  const shop=frontage.merchant,d=merchantDisplay(mid,n,floor);
  if(frontage.road.id==='way/79699850'&&hommachiFront(d,s,frontage,length)){
   if(shop?.kind==='doraimon')merchantEmitters.push([mid[0]+n[0]*.65,floor+2.26,mid[1]+n[1]*.65]);
   part(d.finish(),palette.cloth);continue;
  }
  const customUpper=shop&&streetShop(d,shop,length,height);
  if(shop){
   if(['ramen','uji','pharmacy','sushi'].includes(shop.kind))merchantEmitters.push([mid[0]+n[0]*.97,floor+2.19,mid[1]+n[1]*.97]);
  }
  const bays=Math.max(1,Math.min(4,Math.floor(length/2.25))),bay=length/bays;
  // These are anonymous facade classes seen in 2020/2024 street references,
  // not per-parcel claims about business identity, openings or current stock.
  for(let i=0;!shop&&i<bays;i++){
   const u=(i+.5)*bay,w=bay-.22,x=u-length/2;
   const glazed=frontage.road.id==='way/79699850'?i%3!==2:index%3===0;
   if(!glazed)d.panel(x,1.19,.072,w,2.15,'shutter',index%2?'#bbbcb5':'#a8a29c');
   else{
    d.panel(x,1.19,.072,w,2.15,index%2?'glass':'lattice');
    d.block(x,1.19,.105,.045,2.15,.045,'#564a3c','board','post');
    d.block(x,.78,.105,w,.055,.045,'#564a3c','board','rail');
    d.block(x+.12,1.08,.13,.035,.28,.045,'#c4c4b8');
    if(i===1)d.noren(x,1.98,.12,w*.62,.25,4,'#ccbd99');
   }
   for(const side of [-1,1])d.block(x+side*w/2,1.19,.105,.065,2.24,.065,'#564a3c','board','post');
   d.block(x,2.30,.105,w,.07,.065,'#564a3c','board','rail');
   if(height>3.7){
    const upper=Math.min(4.15,height-.75);
    d.panel(x,upper,.072,w*.85,1.1,(index+i)%3?'window':'glass');
    for(const offset of [-w*.425,0,w*.425])d.block(x+offset,upper,.10,.045,1.18,.045,'#564a3c','board','post');
    for(const y of [upper-.56,upper+.56])d.block(x,y,.10,w*.88,.055,.055,'#564a3c','board','rail');
   }
  }
  if(height>7.25&&s.storeys!==2&&!customUpper){
   const upper=Math.min(height-1.18,7.16),slots=Math.max(1,Math.floor(length/2.94));
   for(let i=0;i<slots;i++){
    const x=((i+.5)/slots-.5)*length,w=Math.min(length/slots-.405,1.86);
    d.panel(x,upper,.082,w,1.14,i%2?'glass':'window');
    for(const sign of [-1,0,1])d.block(x+sign*w/2,upper,.111,.057,1.21,.069,'#4e4941','board','post');
    for(const sign of [-1,1])d.block(x,upper+.60*sign,.15,w+.134,.086,.198,'#45413c','board','rail');
   }
  }
  if(shop||frontage.road.id==='way/79699850'){
   d.block(0,2.566,.189,length,.115,.506,'#50463c','board','rail');
   d.block(0,height-.18,.089,length,.125,.20,'#493e38','board','rail');
   d.block(length*.5-.094,height*.5,.107,.067,height-.2,.08,'#61584f','board','post');
  }
  const profiled=shop&&marketCanopy(d,length,shop);
  part(d.finish(),palette.cloth);
  // Grounded dark skirting and a sloped canopy add depth without moving the
  // wall, inventing an entrance, or extending the existing street envelope.
  panel(length,.13,length/2,.065,.135,palette.roof);
  fb(length,.12,.42,length/2,2.61,.17,palette.roof);
  if(!profiled&&frontage.distance>1.4&&frontage.distance<8){
   const depth=Math.min(.58,frontage.distance-.85),color=shop?.awning??(index%3===0?'#8c5141':index%2?'#526f63':'#b7a58a');
   const canopy=new THREE.BoxGeometry(length,.04,depth),p=canopy.attributes.position;
   const outward=Math.sign(n[0]*Math.sin(yaw)+n[1]*Math.cos(yaw));
   for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+2.90-.18*(outward*p.getZ(i)+depth/2)/depth);
   canopy.computeVertexNormals();
   part(canopy.rotateY(yaw).translate(a[0]+t[0]*length/2+n[0]*depth/2,floor,a[2]+t[1]*length/2+n[1]*depth/2),palette.cloth,color);
   fb(length,.10,.035,length/2,2.67,depth,palette.cloth,color);
  }
  if(!shop&&frontage.road.id==='way/79699850'){
   // Wall-bound service fittings remain behind the public walking envelope.
   fb(.065,Math.min(height-.3,4.0),.065,.15,Math.min(height-.3,4.0)/2,.10,palette.shutter);
   fb(.65,.36,.18,length-.55,2.14,.14,palette.shutter);for(let slot=0;slot<5;slot++)fb(.52,.017,.015,length-.55,2.02+slot*.055,.235,palette.roof);
  }
  }
 }
 records.push(...north);
 northOwner=true;
 for(const g of hommachiNorth(records,finishRecords,northRoad.length?surfaces:null))part(g,palette.cloth);
 if(terrace?.flats)part(terrace.flats,palette.cloth);
 const machines=northRoad.length&&hommachiMachines(root,surfaces);
 if(machines)part(machines.geometry,palette.cloth);
 northOwner=false;
 const slots=inariSides(records);if(slots)part(slots,palette.cloth);
 function append(material,parts,label){
  const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
  const mesh=new THREE.Mesh(geometry,material);
  if(label)mesh.name=label;
  mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  return geometry.attributes.position.count/3;
 }
 let triangles=0;
 for(const [material,parts]of batches)triangles+=append(material,parts);
 // The JR details keep their own bounds and share the existing opaque atlas.
 const pines=bridgeBank(root,group,records,features,surfaces,bridgeParts);
 const leaves=pines?pines.geometry.attributes.position.count*pines.count/3:0;
 const fittings=bridgeParts.length?append(palette.cloth,bridgeParts,'Inari bridge · shopfronts and canal returns'):0;
 triangles+=leaves+fittings;
 const report={built:true,builtIds:records.map(s=>s.id),records,finishRecords,drawBatches:group.children.length,triangles,collidersAdded:pending.length,provenance:'OSM footprints in the Keihan neighbourhood and Hommachi approach. Elevations follow the paved streets, east-gate alley and canal-bank segments. Selected roof heights use PLATEAU Kyoto 2025 mesh 52353661. Facade vocabulary from user Street View October 2024 and November 2020. Selected retail bays reference OSM shop nodes, merchant pages and the March 2026 approach walk. See docs/keihan-merchants.md. Existing station, independent storefront and entrance neighborhood owners excluded from new shells. Selected existing Hommachi entrance shells receive finish-only panels.',inferred:'Default 6m heights, facade colors/window rhythm/shutters and shallow awnings are interpretive. Placement of counters, merchandise and facade details is estimated. Unassigned window panels retain an anonymous residential-scale finish. Closed footprint shells; no walkable interior advertised. Finish-only panels add no walls, roofs, floors or colliders and preserve their entrance-neighborhood owner.'};
 report.parkingRearFinish={ids:records.filter(r=>r.frontages.some(f=>f.kind==='parking-rear-finish')).map(r=>r.id),source:'July 2019 visitor panorama CIHM0ogKEICAgICU_I3zQQ, camera 34.96828,135.76932',inferred:'Low window bands from the former parking view. The rear panels retain the mapped walls and add no retail front, road or collider. The two exposed side elevations of Soleil Inari and its 8.5 m roof combine the listing, GSI and PLATEAU. Window spacing and roof pitches are estimates.'};
 report.merchantEmitters=merchantEmitters;
 report.northTriangles=northTriangles;
 report.hommachiMachines=machines?.slots??[];
 report.jrBridge={ids:records.filter(r=>r.bridgeFinish).map(r=>r.id),drawBatches:group.children.length-batches.size,
  triangles:fittings+leaves,pineInstances:pines?.count??0,provenance:'VIRTUAL KYOTO pzqrZKD0eR8 03:14–04:22 and GSI aerial imagery. PLATEAU 2025 mesh 52353661. Estimated storefronts, roofs, stair and bank planting. See docs/keihan-merchants.md.'};
 group.userData=report;root.add(group);colliders.push(...pending);return {group,...report};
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
