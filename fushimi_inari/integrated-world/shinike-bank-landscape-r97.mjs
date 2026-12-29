import * as THREE from 'three';
import {buildShinikeShore} from './shinike-shore.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {forestLeafMaterial,woodlandCrownGeometry} from './forest-leaves.mjs';
import {insideRing as inside,segmentDistance as distance} from './forest-floor.mjs';
const NAME='Shin-ike opposite bank layered woodland R97';
// Explicit opposite-bank arc, excluding the photographed open shrine/west shore.
export function shinikeBankStationsR97(ring){const trees=[],shrubs=[];let along=0,nextTree=1.5,nextShrub=.7;for(let i=3;i<18;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(!len)continue;let nx=-dz/len,nz=dx/len;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inside(mx+nx*.1,mz+nz*.1,ring)){nx=-nx;nz=-nz;}for(const [list,key,step,setback]of [[trees,'tree',6.5,2.0],[shrubs,'shrub',3.2,1.35]]){let next=key==='tree'?nextTree:nextShrub;while(next<along+len){const t=(next-along)/len;list.push({point:[a[0]+dx*t+nx*setback,a[1]+dz*t+nz*setback],edge:i,station:next});next+=step;}if(key==='tree')nextTree=next;else nextShrub=next;}along+=len;}return{trees:trees.slice(0,18),shrubs:shrubs.slice(0,45)};}
function dampBank(root,waterLevel){
 const bank=root.getObjectByName('Shin-ike bounded inward natural bank collar R97');
 if(!bank)return;
 const g=bank.geometry,p=g.attributes.position;
 // The viewer assigns its streamed soil maps later. Bake colour variation
 // into the existing collar so neither UV density nor support heights change.
 const colors=new THREE.BufferAttribute(new Uint8Array(p.count*3),3,true);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=p.getY(i)-waterLevel;
  const dapple=Math.cos(x*.71+z*.39)*Math.sin(z*1.63+x*.32);
  const wet=1-THREE.MathUtils.smoothstep(h,.08,.81+.18*dapple);
  const moss=THREE.MathUtils.smoothstep(dapple+Math.sin(x*.96+z*1.66+h)*.38,-.75,.68);
  const shade=(.85+dapple*.14)*(1-wet*.69);
  colors.setXYZ(i,shade*(1-.69*moss),shade*(.87+.12*moss),shade*(.95-.44*moss));
 }
 g.setAttribute('color',colors);
 bank.material.vertexColors=true;
 return makeShoulderTriangleHeight(p.array);
}
// Both banks have dry, steeply sloping soil inside the original mapped ring.
// Fit trailing foliage on the *rendered* dry shoulder, with no new tree
// solids. Use the mature foliage batch so no additional draws are required.
function cascadingGrowth(ring,soil,level,clearLand,put){
 const growth=[];
 if(!soil)return growth;
 const middle=new THREE.Vector2();
 for(const [x,z]of ring)middle.add(new THREE.Vector2(x,z));
 middle.divideScalar(ring.length);
 for(let edge=0;edge<18;edge++){
  if(edge===1||edge===2)continue;
  const a=ring[edge],b=ring[edge+1],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const near=edge===0;
  for(let i=0,d=.4;d<length&&growth.length<90;i++,d+=near?.64:1.99+.36*Math.cos(13*d)){
   const x=a[0]+dx*d/length,z=a[1]+dz*d/length;
   if(near&&(x>540.4||x<533.3))continue;
   const inward=new THREE.Vector2(middle.x-x,middle.y-z).normalize(),seed=d*8.19+edge*13.03;
   const base=near?.33:i%2?.37:.69,minimum=level+(near?.036:.22);
   const radius=near?.69+.12*Math.sin(seed):2.05+.61*Math.sin(seed);
   let u,v,y;
   for(let depth=base*(near?.85:4);depth>.04;depth*=.75){
    u=x+inward.x*depth;v=z+inward.y*depth;y=soil(u,v);
    if(y>minimum)break;
   }
   if(!(y>minimum)||!clearLand(u,v,radius*1.03))continue;
   const h=near?.58+.16*Math.cos(seed):2.37+.83*Math.cos(seed);
   put(1,u,y+h*.21,v,radius,h,.81*radius,seed);
   growth.push({root:[u,y,v],edge});
  }
 }
 return growth;
}
// Behind the waterline the original tree crowns are high enough to see
// straight through to the slope. Seat a second storey on the actual hill.
// Keep every clump within the same low-growth batch and off all routes.
function hillside(ring,sample,clear,put,base){
 const patches=[];
 for(let edge=4;edge<17;edge++){
  const a=ring[edge],b=ring[edge+1],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  for(let d=.78;d<length&&patches.length<29;d+=3.93){
   const angle=12.76*edge+d*7.48,t=7.64+3.76*Math.sin(angle);
   const x=a[0]+(dx*d+dz*t)/length,z=a[1]+(dz*d-dx*t)/length;
   const w=3.55+.98*Math.sin(1.32*angle),h=w*(1.26+.37*Math.cos(angle));
   if(!clear(x,z,w*1.09)||patches.some(p=>Math.hypot(x-p.x,z-p.z)<2.72))continue;
   const y=sample(x,z);
   if(!Number.isFinite(y))continue;
   const foot=sample(x+2*dz/length,z-2*dx/length);
   if(!Number.isFinite(foot)||Math.abs(foot-y)>1.81)continue;
   const bottom=Math.min(y,foot)-.16;
   put(2,x,bottom-base*h,z,w,h,w*.92,angle);
   patches.push({x,y,z,bottom,w,h});
  }
 }
 return patches;
}
export function buildShinikeBankLandscapeR97(root,features,network,legacy,colliders,options={}){
 const old=root.getObjectByName(NAME);if(old)return old.userData;const water=options.water,source=options.terrainPositions,trunk=legacy.foliage?.[0];
 if(!water?.built||!water.ring||!source?.length||!trunk?.geometry||!trunk.material)return{built:false,reason:'Built Shin-ike owner, actual terrain triangles and source trunk required'};
 const nearby=[];for(let i=0;i<source.length;i+=9)if(Math.max(source[i],source[i+3],source[i+6])>530&&Math.min(source[i],source[i+3],source[i+6])<585&&Math.max(source[i+2],source[i+5],source[i+8])> -162&&Math.min(source[i+2],source[i+5],source[i+8])< -62)for(let j=0;j<9;j++)nearby.push(source[i+j]);const sample=makeShoulderTriangleHeight(nearby),ring=water.ring,plan=shinikeBankStationsR97(ring);
 const routes=(network.segments?.length?network.segments:features.paths.flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b,width:pathWidth(p.tags??{})})))).filter(s=>Math.max(s.a[0],s.b[0])+s.width>530&&Math.min(s.a[0],s.b[0])-s.width<585&&Math.max(s.a[2],s.b[2])+s.width> -162&&Math.min(s.a[2],s.b[2])-s.width< -62);
 const junctions=[];for(const segment of network.segments??[]){const p=segment.accessJunctionTriangles??[];for(let i=0;i<p.length;i+=9)junctions.push([[p[i],p[i+2]],[p[i+3],p[i+5]],[p[i+6],p[i+8]]]);}
 const roofs=features.buildings.map(b=>[Math.min(...b.points.map(p=>p[0]))-1.25,Math.max(...b.points.map(p=>p[0]))+1.25,Math.min(...b.points.map(p=>p[2]))-1.25,Math.max(...b.points.map(p=>p[2]))+1.25]);
 const clearLand=(x,z,r)=>!routes.some(s=>distance(x,z,[s.a[0],s.a[2]],[s.b[0],s.b[2]])<s.width/2+r+.2)&&!junctions.some(t=>inside(x,z,t)||t.some((a,i)=>distance(x,z,a,t[(i+1)%3])<r+.2))&&!roofs.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
 const clear=(x,z,r,waterRadius=r)=>!inside(x,z,ring)&&ring.every((a,i)=>distance(x,z,a,ring[(i+1)%ring.length])>=waterRadius+.08)&&clearLand(x,z,r);
 const occupied=(x,z,r)=>colliders.some(c=>{const a=c.args;if(c.type==='cylinder')return Math.hypot(x-a[0],z-a[1])<a[2]+r+.15;if(c.type!=='box')return false;const dx=x-a[0],dz=z-a[1],q=a[4]??0;return Math.abs(dx*Math.cos(q)-dz*Math.sin(q))<a[2]+r+.15&&Math.abs(dx*Math.sin(q)+dz*Math.cos(q))<a[3]+r+.15;});
 const soil=dampBank(root,water.waterLevel);
 const crown=woodlandCrownGeometry(22);crown.computeBoundingBox();
 const lists=[[],[],[]],trees=[],growth=[],skipped=[],pending=[],dummy=new THREE.Object3D();const put=(list,x,y,z,sx,sy,sz,yaw)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();lists[list].push(dummy.matrix.clone());};
 for(const [i,station]of plan.trees.entries()){const[x,z]=station.point,y=sample(x,z),yaw=i*2.399;if(!Number.isFinite(y)||y<=water.waterLevel+.2||!clear(x,z,3.1,1.0)||occupied(x,z,1.0)){skipped.push({...station,kind:'tree',reason:'Unsupported/water/route/roof/prior solid'});continue;}const support=[[-.65,-.65],[-.65,.65],[.65,-.65],[.65,.65]].map(([dx,dz])=>sample(x+dx,z+dz));if(!support.every(Number.isFinite)||Math.max(...support)-Math.min(...support)>.85)continue;const bottom=Math.min(y,...support)-.2,scale=.95+(i%4)*.065;put(0,x,bottom,z,.72*scale,.92*scale,.72*scale,yaw);for(let layer=0;layer<3;layer++){const a=yaw+layer*2.4,cx=x+Math.cos(a)*.58,cz=z+Math.sin(a)*.58;
   const sy=2.86+.51*Math.sin(a*5),width=2.24+.16*Math.cos(a*5.3);
   put(1,cx,y+(3.45+layer*2.18+.47*Math.sin(a*13))*scale,cz,width,sy*scale,width*.96,a);}trees.push({root:[x,y,z],support,bottom,edge:station.edge,scale});pending.push({type:'cylinder',args:[x,z,.40*scale,bottom,y+8.8*scale,'shinike_bank_r97_tree']});}
 // Stagger the same number of shrubs between the shore and the slope
 // behind the tree trunks. Reject unsupported corners and keep paths clear.
 function plantShrub(i,station,back){
  let [x,z]=station.point;
  const radius=back?2.14+.37*Math.cos(i*4.26):.95;
  if(back){
   const a=ring[station.edge],b=ring[station.edge+1];
   const depth=(4.9+2.43*Math.cos(14.8*i))/Math.hypot(b[0]-a[0],b[1]-a[1]);
   x+=(b[1]-a[1])*depth;z-=(b[0]-a[0])*depth;
  }
  const y=sample(x,z);
  if(!Number.isFinite(y)||y<=water.waterLevel+.15||!clear(x,z,radius*1.13)||occupied(x,z,.65))return false;
  const support=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([dx,dz])=>sample(x+dx*radius,z+dz*radius));
  if(!support.every(Number.isFinite)||Math.min(...support)<=water.waterLevel+.08||Math.max(...support)-Math.min(...support)>.85)return false;
  const lowBase=Math.min(y,...support)-.08;
  const height=back?2.27+.49*Math.sin(i*4.14):1.06+.51*Math.cos(i*2.13);
  put(2,x,lowBase-crown.boundingBox.min.y*height,z,radius,height,radius*.93,i*2.4);
  growth.push({root:[x,y,z],support,lowBase,edge:station.edge,back});
  return true;
 }
 for(const [i,station]of plan.shrubs.entries()){
  if(i%3===1&&plantShrub(i,station,true))continue;
  plantShrub(i,station,false);
 }
 const cascades=cascadingGrowth(ring,soil,water.waterLevel,clearLand,put);
 const hillsidePatches=soil?hillside(ring,sample,clear,put,crown.boundingBox.min.y):[];
 // Small groups of broad leaves spill past the line of sedges. Stay
 // on the uncut, dry side of the shoulder and leave the view to the pier.
 if(soil){
  const [[x,z],[u,v]]=ring,len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
  for(const [d,t,w] of [[16,.21,.53],[19,.44,.59],[20,.06,.7],[21.5,.18,.4],
    [23.2,.41,.63],[24.9,.23,.41],[25.3,.28,.7],[26,.31,.46],[28.4,.17,.75],[29,.26,.67]]){
   const ax=x+dx*d+dz*t,az=z+dz*d-dx*t,y=sample(ax,az);
   if(y>water.waterLevel&&clearLand(ax,az,w))put(2,ax,y+w*.13,az,w,w*.87,.69*w,d*2.41);
  }
 }
 const group=new THREE.Group();group.name=NAME;const leaves=forestLeafMaterial(),assets=[[trunk.geometry,trunk.material],[crown,leaves],[crown,leaves]];let triangles=0;
 for(let k=0;k<3;k++){if(!lists[k].length)continue;const mesh=new THREE.InstancedMesh(...assets[k],lists[k].length);lists[k].forEach((m,i)=>{
   mesh.setMatrixAt(i,m);
   if(k){
    const hue=Math.sin(i*7.13),light=(k===1?1.02:.91)+.26*Math.cos(i*.91);
    mesh.setColorAt(i,new THREE.Color(light*(.98+.22*hue),light,light*(1-.18*hue)));
   }
  });mesh.name=['Shin-ike bank source trunks R97','Shin-ike bank mature crowns R97','Shin-ike bank low growth R97'][k];mesh.castShadow=k!==2;mesh.receiveShadow=true;mesh.userData.nearForest=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();triangles+=(assets[k][0].index?.count??assets[k][0].attributes.position.count)/3*lists[k].length;group.add(mesh);}
 const shore=buildShinikeShore(water,soil,clearLand,sample);
 if(shore){triangles+=shore.userData.triangles;group.add(shore);}
 group.userData={built:group.children.length>0,shore:shore?.userData,seed:9717,trees,growth,cascades,hillsidePatches,skipped,triangles,drawBatches:group.children.length,newColliders:pending.length,source:'DSC_0009_20190202 actual opposite/side-bank dense woodland; P3600707_20190210 dense forest behind pond',limits:'Inferred bank stations/root/crown dimensions, not surveyed trees. Tree roots use rendered terrain. Cascading shrubs use exposed soil on the rendered collar. Foliage can overhang water. Conservative crown envelopes exclude routes/roofs, low growth checks actual footprint support. West shrine-facing shore left open except for low groundcover. Existing tree solids suppress duplicates; no architecture, bank profile or water level change.'};if(group.userData.built){root.add(group);colliders.push(...pending);}return group.userData;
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
