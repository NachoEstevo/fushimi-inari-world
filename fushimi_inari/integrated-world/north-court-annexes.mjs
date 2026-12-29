import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {closedReturn,courtStall,officePortal,officeReturn,stockEndBay,tileRun,washroom} from './north-court-frames.mjs';

// The OSM rings own all ground-level walls. Indices run left to right as
// viewed from the court. Reject changed alignments instead of fitting a
// rectangular facade over a new corner, passage or footway.
const fronts=[
 {id:'way/305214357',kind:'closed',left:3,right:2,a:[15.563,-30.969],b:[24.43,-31.637],eave:5.06,rise:1.53},
 {id:'way/305214370',kind:'stall',left:0,right:3,a:[28.599,-34.153],b:[37.639,-35.177],eave:2.99,rise:1.62},
 {id:'way/305214361',kind:'washroom',left:2,right:0,a:[38.697,-37.158],b:[44.143,-37.381],eave:3.70,rise:1.49},
 {id:'way/1263632487',kind:'office',left:1,right:2,a:[47.345,-36.958],b:[59.15,-37.203],eave:3.26,rise:2.94}
];

function axis(a,b){
 const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),ux=dx/w,uz=dz/w;
 const local=p=>[(p[0]-a[0])*ux+(p[2]-a[2])*uz,-(p[0]-a[0])*uz+(p[2]-a[2])*ux];
 const world=([x,z])=>[a[0]+ux*x-uz*z,a[2]+uz*x+ux*z];
 return {w,local,world,display:floor=>merchantDisplay([a[0],a[2]],[-uz,ux],floor)};
}

function washroomRoof(d,w,depth,eave,rise){
 const grey='#646363',cream='#d4cbb7',back=-depth-.33;
 const point=(u,z,h=0)=>[u,eave+rise*(1-Math.abs(u*2/w-1))+h,z];
 d.triangle([w,eave,-depth],[0,eave,-depth],point(w/2,-depth),cream);
 for(const sign of [-1,1]){
  const a=w/2,b=a+sign*(w/2+.377);
  d.quad(point(a,.765),point(b,.765),point(b,back),point(a,back),grey,'tile');
  d.quad(point(a,.765,-.186),point(b,.765,-.186),point(b,back,-.186),point(a,back,-.186),cream,'board');
  d.quad(point(b,.765),point(b,back),point(b,back,-.187),point(b,.765,-.187),grey);
  for(const z of [.765,back]){
   d.quad(point(a,z),point(b,z),point(b,z,-.053),point(a,z,-.053),grey);
   d.quad(point(a,z,-.053),point(b,z,-.053),point(b,z,-.186),point(a,z,-.186),cream);
   d.quad(point(a,z-.022,-.186),point(b,z-.022,-.186),point(b,z-.022,-.224),point(a,z-.022,-.224),'#8c857c');
  }
 }
 d.block(w/2,eave+rise,.22-depth/2,.146,.118,depth+1.17,grey,'tile');
}

function courtRoof(d,w,depth,ring,{kind,eave,rise}){
 if(kind==='washroom'){washroomRoof(d,w,depth,eave,rise);return;}
 // A flat cap follows the intricate rear service returns of the closed
 // store. The visible pitched roof ends at the first deep setback.
 if(kind==='closed'){
  const points=ring.map(([x,z])=>new THREE.Vector2(x,z));
  for(const face of THREE.ShapeUtils.triangulateShape(points,[])){
   d.triangle(...face.map(i=>[ring[i][0],eave-.04,ring[i][1]]),'#696764');
  }
  depth=-ring[4][1];
 }
 const half=depth/2+.41,front=kind==='office'?1.03:.41;
 tileRun(d,w/2,front,w+.71,depth/2+front,eave,rise);
 tileRun(d,w/2,-depth/2,w+.71,half,eave+rise,-rise);
 for(const x of [0,w]){
  const ridge=[x,eave+rise,-depth/2];
  d.triangle([x,eave-.056,.013],[x,eave-.056,-depth],ridge,'#c6b698');
  if(kind==='office'){
   // The projecting counter eave rises before the lower edge meets
   // the wall. Close both long triangular gaps above its side screens.
   for(const [edge,tip]of [[.013,front],[-depth,-depth-.41]]){
    d.triangle([x,eave-.056,edge],[x,eave-.056,tip],ridge,'#c6b698');
    const outer=x<1?-.045:w+.045;
    d.quad([outer,eave-.056,tip],[outer,eave+rise,-depth/2],[outer,eave+rise-.13,-depth/2],[outer,eave-.19,tip],'#583c29','board');
   }
  }
  d.quad([x,eave-.246,0],[x,eave-.246,-depth],[x,eave-.052,-depth],[x,eave-.052,0],'#583c29','board');
 }
 d.block(w/2,eave+rise,-depth/2,w+.784,.159,.192,'#545353','tile');
}

function annex(spec,feature,features,surfaces,colliders){
 const {id,kind,left,right,eave}=spec;
 const ring=feature.points.slice(0,-1);
 if(ring.length<4||!ring[left]||!ring[right]||ring.some(p=>!p.every(Number.isFinite)))return null;
 const a=ring[left],b=ring[right];
 if(Math.hypot(a[0]-spec.a[0],a[2]-spec.a[1],b[0]-spec.b[0],b[2]-spec.b[1])>.025)return null;
 const {w,local,world,display}=axis(a,b);
 const outline=ring.map(local),depth=Math.max(...outline.map(p=>-p[1]));
 if(depth<2||outline.some(p=>p[1]>.03))return null;
 const heights=[0,.25,.5,.75,1].map(t=>surfaces.height(...world([w*t,0])));
 const entry=kind==='washroom'?{center:outline[1][0],half:1.25}:null;
 if(entry){
  const path=features.paths?.find(p=>p.id==='way/1133052425');
  const end=path?.points.find(p=>Math.hypot(p[0]-ring[1][0],p[2]-ring[1][2])<.04);
  if(!end||Math.abs(outline[1][1])>.018||entry.center<1.55||entry.center>w-1.55)return null;
 }
 const floor=entry?surfaces.height(ring[1][0],ring[1][2]):heights[2]+.027;
 const bases=outline.map(p=>surfaces.height(...world(p)));
 if(![...bases,...heights,floor].every(Number.isFinite))return null;
 const d=display(floor);
 function edge(p,q,facade=false){
  const [x,z]=world(p),[tx,tz]=world(q),cx=(x+tx)/2,cz=(z+tz)/2;
  const len=Math.hypot(tx-x,tz-z),yaw=Math.atan2(z-tz,tx-x);
  if(len<.02)return;
  const low=Math.min(floor,surfaces.height(x,z),surfaces.height(tx,tz),surfaces.height(cx,cz))-.45;
  // The counter and tables project over the existing south wall.
  const counter=facade&&kind==='office' ? .319 : 0;
  colliders.push({type:'box',args:[cx+Math.sin(yaw)*counter,cz+Math.cos(yaw)*counter,len/2,.102+counter,yaw,low,floor+eave,'north_annex_'+id.split('/')[1]]});
  const band=(y,h,color,id)=>d.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],color,id,.56,.98);
  band(low-floor,.123,'#8e877b','tile');
  if(facade)return;
  const tile=kind==='washroom',top=tile ? .88 : 1.176;
  band(.123,top,tile?'#aca69c':'#876549',tile?'paper':'board');
  band(top,eave-.257,tile?'#655f68':'#d3c3a8',tile?'tile':'wall');
  band(eave-.257,eave,'#614b36','board');
 }
 for(let i=0;i<outline.length;i++){
  const p=outline[i],q=outline[(i+1)%outline.length];
  if(Math.abs(p[1])>.015||Math.abs(q[1])>.015)edge(p,q);
 }
 if(entry){
  const l=entry.center-entry.half,r=entry.center+entry.half;
  edge([0,0],[l,0],true);edge([r,0],[w,0],true);
  edge([l,0],[l,-1.59],true);edge([r,0],[r,-1.59],true);
  edge([l,-1.59],[r,-1.59],true);
  washroom(d,w,entry);
 }else{
  edge([0,0],[w,0],true);
  if(kind==='closed')closedReturn(d,w);
  if(kind==='stall')courtStall(d,w);
  if(kind==='office')officeReturn(d,w,depth,eave);
 }
 courtRoof(d,w,depth,outline,spec);
 return d.finish();
}

export function buildNorthCourtAnnexes(root,features,surfaces,materials,colliders){
 const name='North court annexes',existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const group=new THREE.Group(),owned=new Set(),initial=colliders.length;
 const report={builtIds:[],meshes:0,triangles:0,collidersAdded:0,stock:false,portal:false};
 let office,shop,finish;
 root.traverse(o=>{
  if(o.userData.sourceFeature)owned.add(o.userData.sourceFeature);
  if(o.name==='Mapped north precinct office context R83')office=o;
  if(o.name==='North court mapped timber building way/305214356')shop=o;
 });
 function append(geometry,label,id){
  if(!geometry)return;
  finish??=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,roughness:.91,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geometry,finish);
  mesh.name=label;mesh.castShadow=mesh.receiveShadow=true;
  if(id){mesh.userData.sourceFeature=id;report.builtIds.push(id);}
  report.triangles+=geometry.attributes.position.count/3;
  report.meshes++;group.add(mesh);
 }
 for(const spec of fronts){
  if(owned.has(spec.id))continue;
  const feature=features.buildings?.find(b=>b.id===spec.id);
  if(!feature?.points)continue;
  append(annex(spec,feature,features,surfaces,colliders),'North court '+spec.kind+' '+spec.id,spec.id);
 }
 const opening=office?.userData.openings?.find(o=>o.sourcePath==='way/105449689');
 if(opening){
  const d=merchantDisplay(opening.point,opening.direction,surfaces.height(...opening.point));
  officePortal(d,opening.width);
  append(d.finish(),'Office entrance trim and curved canopy');report.portal=true;
 }
 const end=shop&&features.buildings?.find(b=>b.id===shop.userData.sourceFeature)?.points;
 if(end?.[9]&&end[8]){
  const face=axis(end[9],end[8]),d=face.display(shop.position.y);
  stockEndBay(d,face.w);
  append(d.finish(),'North court end bay parcels');report.stock=true;
 }
 report.collidersAdded=colliders.length-initial;
 if(report.meshes){group.userData=report;group.name=name;root.add(group);}
 return report;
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
