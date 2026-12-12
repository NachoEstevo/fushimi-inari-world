import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {byakkoCourt,buildByakkoCourt} from './byakko-court.mjs';
import {byakkoFrame} from './byakko-frame.mjs';
import {byakkoRoof} from './byakko-roof.mjs';
import {byakkoBell} from './byakko-bell.mjs';

// Complete signature required before exchanging the six illustrative boxes.
// The wall mesh owns the inspector, audio callback and journal identity.
const blocks=[
  [4.6,.45,4.2,.225],[3.4,2.65,3,1.78],[3.48,1.05,3.08,.98],
  [4.1,.15,3.6,.68],[5.4,.62,5,3.35],[5.6,.24,.38,3.76]
];
function inherited(owner){
  const items=blocks.map(([w,h,d,y])=>owner.children.find(o=>{
    const p=o.geometry?.parameters;
    return o.geometry?.type==='BoxGeometry'&&p.width===w&&p.height===h&&p.depth===d&&o.position.y===y;
  }));
  return items.every(Boolean)&&items[1].userData.interactable?.onTrigger?items:null;
}

export function buildByakkoShrine(root,legacy,features,surfaces){
  const cage=root.getObjectByName('Byakko photographed granite pedestal and fox case');
  const owner=cage?.parent,report=owner?.userData.byakkoDetails;
  if(owner?.userData.zone!=='byakko'||!report||report.seated||owner.userData.kasuga)return null;
  const items=inherited(owner);
  if(!items||!legacy.colliders.some(c=>c.type==='box'&&c.args.at(-1)==='byakkosha'))return null;
  const layout=byakkoCourt(features,surfaces);
  if(!layout)return null;
  const center=owner.getWorldPosition(new THREE.Vector3()),e=owner.matrixWorld.elements;
  const yaw=-Math.PI/2-Math.atan2(e[8],e[10]);
  const temple=new THREE.Group(),m=legacy.materials;
  temple.name='Byakko-sha · one-bay Kasuga portico';
  temple.position.copy(owner.worldToLocal(new THREE.Vector3(center.x,layout.top+.22,center.z)));
  temple.rotation.y=yaw;owner.add(temple);
  for(const old of items)old.removeFromParent();
  const p=precinctPanels(),out=staticParts(temple);
  byakkoFrame(p,out,m);byakkoRoof(p,out,m);
  const bell=byakkoBell(temple,items[1],out,m);
  const frame=p.finish(temple,m,'Byakko-sha · lacquer, balustrades and screens');
  const fittings=out.flush();
  const court=buildByakkoCourt(root,temple,layout,m);
  // Photo IMG_6959_20210312 shows the case across the forecourt on the
  // visitor's left. Translate before seatByakkoDetails samples its corners.
  const guard=new THREE.Vector3(layout.west+1.438,layout.top,layout.north+1.435);
  cage.position.copy(owner.worldToLocal(guard));cage.rotation.y=yaw;
  report.localPosition=cage.position.toArray();
  report.placementRisk='Position inferred at the left of the west approach inside the enclosure. Elevation and dimensions approximate.';
  delete report.proposedLocalCollider;
  const stats={source:'https://kunishitei.bunka.go.jp/heritage/detail/102/00004720',
    views:['04_byakkosha_shrine.jpg','https://jinjafan.jp/2601658/spots/426/'],
    originalBoxes:items.length,frame,fittings,court};
  owner.userData.kasuga=stats;
  // Local +Z faces west. Close only the gallery and porch, leaving the
  // apron, visible side steps and full width of the approach accessible.
  function adaptCollider(colliders){
    const solid=colliders.find(c=>c.type==='box'&&c.args.at(-1)==='byakkosha');
    if(!solid)return;
    const y=layout.top;
    solid.args=[center.x+.55,center.z,1.54,1.603,-Math.PI/2,y,y+4.96,'byakkosha'];
    colliders.push({type:'box',args:[center.x-1.53,center.z,1.045,.529,-Math.PI/2,y,y+3.37,'byakko_porch']});
  }
  return {stats,bell,adaptCollider};
}
