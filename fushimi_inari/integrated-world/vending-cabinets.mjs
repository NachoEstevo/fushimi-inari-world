import {Group,Vector3} from 'three';
import {indexStaticTriangles,packStaticVectors} from './static-vertex-index.mjs';
import {appendVendingFace} from './vending-face.mjs';

export function streetMachines(assembly){
 const result=[];
 function add(m,finish){
  if(!m?.id||!Number.isFinite(m.yaw)||!Array.isArray(m.position)||m.position.length!==3||!m.position.every(Number.isFinite))return;
  if(!result.some(s=>s.id===m.id))result.push({...m,finish});
 }
 add(assembly?.inariParking?.drinkMachine,'coffee');
 add(assembly?.inariStationFrontage?.drinkMachine,'mio');
 for(const item of assembly?.root?.userData?.drinkMachines??[])add(item,'street');
 for(const item of assembly?.hommachiShops?.machines??[])add(item,'street');
 for(const item of assembly?.keihanStreetContext?.hommachiMachines??[])add(item,'twodown');
 return result;
}

export function compactDisplay(group){
 for(const mesh of group.children)if(mesh.isMesh){
  indexStaticTriangles(mesh.geometry);packStaticVectors(mesh.geometry);
 }
}

// Both brands at JR still own their individual display volumes. Only the
// two adjoining, parallel Hommachi shells can share one culling volume.
function northPair(specs){
 const row=specs.filter(m=>m.finish==='twodown');
 if(row.length!==2)return null;
 const [a,b]=row;
 if(Math.abs(a.yaw-b.yaw)>1e-6||a.shell||b.shell)return null;
 const point=new Vector3().fromArray(a.position),end=new Vector3().fromArray(b.position);
 if(point.distanceTo(end)>1.3)return null;
 const bank=new Group();
 bank.position.copy(point).lerp(end,.5);
 bank.rotation.y=a.yaw;bank.scale.z=.8;
 bank.name='Hommachi · paired street cabinets';
 return bank;
}

export function buildCabinets(specs,group,detailGroups,makeBatch,drinks,products){
 function addDisplay(parent){
  parent.userData.detailRadius=34;
  group.add(parent);detailGroups.push(parent);
 }
 const north=northPair(specs),shift=new Vector3();
 const shared=north&&makeBatch(north,true,shift);
 if(north)addDisplay(north);
 const cabinets=[];
 for(const spec of specs){
  const paired=north&&spec.finish==='twodown';
  const owner=new Group();owner.name=spec.id;owner.position.fromArray(spec.position);
  if(paired){
   // Keep targets, lamps and the movable tray local to each separate
   // controller. Offset only the fixed geometry into the shared batch.
   north.worldToLocal(owner.position);north.add(owner);shift.copy(owner.position);
  }else{
   owner.rotation.y=spec.yaw;owner.scale.z=.8;addDisplay(owner);
   if(spec.shell){
    // MIO reuses its frontage shell. Keep the 2 mm mounting reveal.
    owner.scale.set(spec.shell.width/1.04,spec.shell.height/1.85,.78);
    owner.translateZ(spec.shell.depth/2+.002-.35*owner.scale.z);
   }
  }
  const batch=paired?shared:makeBatch(owner,spec.existingCollider||spec.finish);
  const targets=appendVendingFace(batch,spec,drinks,products);
  if(!paired){batch.finish();compactDisplay(owner);}
  cabinets.push({owner,spec,...targets});
 }
 if(shared){shared.finish();compactDisplay(north);}
 return cabinets;
}
