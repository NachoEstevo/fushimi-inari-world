import {hillsideLeaves} from './forest-hillsides.mjs';
import {forestFloor,segmentDistance} from './forest-floor.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {peakCanopy} from './peak-canopies.mjs';
import {peakWorship,connectPeakBell} from './peak-worship.mjs';
import {peakApproach} from './peak-approach.mjs';
import {peakCloth} from './peak-textiles.mjs';
import {peakWaysideRoof} from './peak-wayside-roofs.mjs';

const near=(v,n)=>Math.abs(v-n)<.001;
function box(o,w,h,d){
 const p=o.geometry?.parameters;
 return o.geometry?.type==='BoxGeometry'&&near(p.width,w)&&near(p.height,h)&&near(p.depth,d);
}

// The late pass only accepts one of the three authored assemblies. Mats,
// roof trims and the summit fittings have already been localized. The
// interactables, stone mound, votives, light objects and treads stay owned.
function assembly(owner){
 const zone=owner.userData.zone;
 if(!owner.isGroup||!['summit','ninomine','sannomine'].includes(zone)||owner.userData.peakCourt)return;
 const summit=zone==='summit',san=zone==='sannomine';
 const w=summit?5.2:4.2,d=summit?3.6:3.1,h=summit?3.25:2.95;
 const compound=owner.children.find(o=>o.isGroup&&near(o.position.z,summit?-1.2:-1)&&near(o.position.x,0));
 const canopy=compound?.children.find(o=>o.isGroup&&near(o.position.z,-1.35)&&near(o.position.y,1.02)&&near(o.position.x,0));
 if(!canopy?.userData.interactable?.onTrigger)return;
 const fixtures=canopy.children;
 const curtain=fixtures.find(o=>o.geometry?.type==='PlaneGeometry'&&near(o.geometry.parameters.width,w*.86)&&near(o.geometry.parameters.height,1.08));
 const plaque=fixtures.find(o=>box(o,.62,1.12,.12)&&near(o.position.y,h+.18));
 const bell=fixtures.find(o=>o.geometry?.type==='SphereGeometry'&&near(o.geometry.parameters.radius,.22));
 const rope=fixtures.find(o=>o.geometry?.type==='CylinderGeometry'&&near(o.geometry.parameters.radiusTop,.055));
 const image=curtain?.material?.map?.image;
 if(!curtain||!bell||!rope||(!summit&&(!plaque||!image?.getContext||image.width!==1024||image.height!==320)))return;
 if(summit&&!canopy.getObjectByName('Ichinomine reference details'))return;
 const lamps=compound.children.filter(o=>o.isGroup&&near(Math.abs(o.position.x),summit?3.75:3.15)&&near(o.position.z,2.45));
 if(lamps.length!==2||lamps[0].position.x*lamps[1].position.x>=0)return;
 const sides=compound.children.filter(o=>{
  if(!near(Math.abs(o.position.x),summit?2.76:2.16))return false;
  const p=o.geometry?.parameters;
  return box(o,.68,1.26,2.61)||box(o,.76,.52,.76)||
   (o.geometry?.type==='CylinderGeometry'&&near(p.radiusTop,.28)&&near(p.height,.12))||
   (o.geometry?.type==='SphereGeometry'&&near(p.radius,.32));
 });
 const wood=fixtures.filter(o=>{
  if(o.isGroup)return !summit&&o.children.length===24&&o.children.every(m=>m.geometry?.type==='BoxGeometry'&&near(m.geometry.parameters.width,.075));
  if(o.geometry?.type==='CylinderGeometry'){
   const p=o.geometry.parameters;
   return (near(p.radiusTop,.22)&&near(p.height,.24))||(near(p.radiusTop,.15)&&near(p.height,h))||
    (near(p.radiusTop,.175)&&near(p.height,.12))||(near(p.radiusTop,.05)&&near(p.height,.26));
  }
  return box(o,w+.35,.26,.26)||box(o,w+1.45,.16,d+1.35)||box(o,w+.9,.24,.34)||box(o,.28,.32,.4)||
   box(o,2.35,.16,1.15)||box(o,.55,.34,.12)||box(o,1.45,.68,.82)||box(o,1.15,.88,.65);
 });
 if(wood.length!==(summit?23:30)||sides.length!==8||[...sides,...wood].some(o=>o.userData.interactable))return;
 return {compound,canopy,wood,sides,rope,bell,curtain,plaque,lamps,spec:{zone,summit,san,w,d,h,px:w*.44,pz:d*.42}};
}

// Clusters in the owner's local frame face away from the public approach.
// Tree and shrub sizes are inferred from the walking footage, not surveyed.
function backdrop(owner,root,surfaces,ground,materials,features,colliders){
 const zone=owner.userData.zone,summit=zone==='summit';
 const [x,,z]=owner.position.toArray(),m=owner.matrixWorld.elements;
 const routes=surfaces.segments.filter(({a,b})=>Math.max(a[0],b[0])>x-32&&Math.min(a[0],b[0])<x+32&&Math.max(a[2],b[2])>z-32&&Math.min(a[2],b[2])<z+32)
  .map(({a,b,width})=>({a:[a[0],a[2]],b:[b[0],b[2]],reach:(width??2)*.5}));
 const nearRoute=(a,b,r)=>routes.some(path=>segmentDistance(a,b,path.a,path.b)<r+path.reach);
 const sites=[];
 const place=(u,v,h)=>sites.push([m[0]*u+m[8]*v+m[12],m[2]*u+m[10]*v+m[14],h]);
 const flank=summit?13.6:9.48,back=summit?-15.6:-12.4;
 place(1.293,back-2.14,summit?5.56:9.26);
 for(const s of [-1,1]){
  const valley=zone==='ninomine'&&s>0;
  place(s*6.48,back-1.25,8.35+s*.81);
  // On Ninomine's downhill side the ground drops over four metres in
  // the gap to the ridge. Move one overlapping tree down the slope.
  // Its highest sprays stay below eye level on the public terrace.
  if(valley)place(17,4,4.82);
  else place(s*(flank+.75),back+2.7,9.14-s*.73);
  place(s*(flank+2.3),-5.92,8.9+s*.88);
  const roofSide=zone==='sannomine'&&s<0;
  place(s*flank,roofSide?-5.84:-2.88,4.47-s*.53);
  // Reuse four shrubs from the dense rear clusters. Keep them outside
  // the granite and leave a clear view over the tips towards the valley.
  if(valley)place(7.46,2.44,1.22);
  else place(s*flank,-6.34,3.06);
  if(!roofSide)place(s*(flank+.81),.83,3.47);
  if(valley)place(9.3,6.64,1.28);
  else if(zone==='ninomine')place(-7.56,2.94,1.12);
  else place(s*(flank-.53),back+2.83,2.49);
  if(!roofSide)place(s*(flank-2.07),-2.31,2.28);
  if(valley)place(8.10,4.74,1.51);
  else place(s*(flank-1.31),-4.36,1.48);
  if(summit){
   // Close the near edge through the side walls while keeping the
   // distant ridgelines open from the east and west walking terraces.
   place(s*3.69,-19.226,10.1+s*.69);
   place(s*10.22,-18.982,9.4-s*.88);
   place(s*3.41,-15.54,3.48);
   place(s*7.494,-15.262,3.55);
   place(s*10.123,-14.107,3.23);
   place(s*12.44,-10.424,3.272);
  }
 }
 const timber=precinctPanels(owner),name=owner.userData.zone+' · rear woodland';
 const {plants,triangles}=hillsideLeaves(root,timber.face,ground,nearRoute,sites,name);
 const roof=peakWaysideRoof(zone,features,timber.face,ground,nearRoute,colliders);
 const structure=roof||plants.some(p=>p.height>3.7)?timber.finish(root,materials,name+' trunks and wayside cover'):0;
 return {plants:plants.length,foliage:triangles,structure,roof};
}

export function refinePeakSanctuaries(root,materials,surfaces,terrainPositions,colliders,features){
 const reports={};
 for(const owner of root.children){
  const found=assembly(owner);
  if(!found)continue;
  const {compound,canopy,wood,sides,rope,bell,curtain,plaque,lamps,spec}=found;
  const timber=precinctPanels(),stone=precinctPanels(owner);
  canopy.remove(...wood);compound.remove(...sides);
  peakCanopy(timber,spec);
  peakWorship(timber,spec,canopy,materials,rope);
  const guardians=peakApproach(stone,spec,compound,lamps,materials,colliders);
  if(spec.summit)curtain.position.y=2.472;
  else peakCloth(compound,stone,timber,curtain,plaque,spec.san);
  const connected=connectPeakBell(canopy,bell,rope);
  const worship=timber.finish(canopy,materials,'Haisho · roof, structure and offerings');
  const approach=stone.finish(compound,materials,'Haisho · granite stepsides and lamp trim');
  owner.userData.peakCourt=true;
  owner.updateWorldMatrix(true,false);
  const leaves=terrainPositions?.length&&surfaces?.segments?.length
   ?backdrop(owner,root,surfaces,forestFloor(terrainPositions),materials,features,colliders):null;
  reports[spec.zone]={worship,approach,guardians,connected,...leaves};
 }
 return {builtIds:Object.values(reports).map(o=>o.roof).filter(Boolean),...reports};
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
