import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {lotUV,lotFinish} from './inari-parking-art.mjs';
import {markBays,visitorParkingLayout} from './inari-parking-bays.mjs';
import {hommachiRoad} from './hommachi-road.mjs';
import {coinLot} from './hommachi-parking.mjs';
import {lotGarden} from './inari-parking-border.mjs';
import {buildParkedVehicles,parkingVehicleSizes} from './jr-parked-vehicles.mjs';
import {parkingMouth} from './inari-parking-entry.mjs';

function anchored(features,asphalt,barriers){
 const ids=asphalt?.userData.ways?.map(w=>w.id);
 if(!ids?.includes('way/1325613474')||!ids.includes('way/626313864'))return false;
 const drive=features.paths.find(p=>p.id==='way/626313863')?.points;
 const office=features.buildings.find(b=>b.id==='way/1325611854')?.points?.[0];
 const wall=barriers?.ways?.find(w=>w.id==='way/1158581157')?.points;
 return !!(drive?.[1]&&office&&wall?.[2]&&
  Math.hypot(drive[0][0]+157.198,drive[0][2]-31.926,drive[1][0]+102.399,drive[1][2]-29.11,
   office[0]+148.148,office[2]-39.107,wall[0][0]+63.684,wall[0][1]-34.175,wall[2][0]+97.756,wall[2][1]-49.782)<.025);
}

// No new paths, lights or update loop. Build in world metres before spatial
// merging so street sectors can disappear independently behind the hill.
export function buildInariParking(root,features,asphalt,barriers,surfaces,maps,colliders){
 if(!anchored(features,asphalt,barriers))return null;
 const ground=makeShoulderTriangleHeight(asphalt.geometry.attributes.position.array);
 const layout=visitorParkingLayout(ground);
 if(!layout)return null;
 const group=new THREE.Group(),pending=[],pools=[];
 group.name='JR Inari · visitor parking and Hommachi verge';
 const fittings=railParts(lotUV),paint=railParts(lotUV),mat=lotFinish();
 parkingMouth(group,fittings,surfaces,maps,pending);
 lotGarden(group,fittings,surfaces,ground,pending,pools);
 const drinkMachine=coinLot(fittings,paint,ground,pending);
 markBays(paint,ground,layout.bays);
 const street=railParts(lotUV);
 const corner=hommachiRoad(street,features,surfaces,pending,pools);
 street.flush(group,mat,'Hommachi · painted walking lanes, utility lines and paired globes');
 pools.push({x:-153.826,z:-12.04,nx:-1,nz:0,w:1.63,power:.82,cool:true});
 fittings.flush(group,mat,'Inari · guard booth, barriers, lamps and railings');
 const stripes=paint.flush(group,mat,'Inari · wheel stops and stall lines');
 stripes.castShadow=false;
 const vehicles=buildParkedVehicles(group,layout.places);
 for(const {x,z,yaw,kind}of layout.places){
  const [w,d]=parkingVehicleSizes[kind],y=ground(x,z);
  pending.push({type:'box',args:[x,z,w/2,d/2,yaw,y-.1,y+1.7,'jr_parked_'+kind]});
 }
 let triangles=0;
 for(const obj of group.children)triangles+=(obj.geometry.index??obj.geometry.attributes.position).count/3*(obj.isInstancedMesh?obj.count:1);
 colliders.push(...pending);root.add(group);
 return {group,drinkMachine,pools,corner,streetMaterial:mat,report:{triangles,vehicles,draws:group.children.length,stalls:layout.bays.reduce((a,b)=>a+b.n,0),solids:pending.length},
  setMode(mode){mat.emissiveIntensity=mode==='night'?2.44:mode==='gold'?1.28:.24;}};
}
