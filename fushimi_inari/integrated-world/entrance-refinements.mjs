import {buildReceptionCounterGoods,buildWestCounterGoods} from './reception-counter-goods.mjs';
import {receptionCounters,westCounter} from './reception-layout.mjs';
import {receptionFinishes} from './reception-finishes.mjs';
import {buildReceptionWing} from './reception-wing.mjs';
import {createBasinWaterAppearance} from './water-appearance.mjs';
import {receptionLevels} from './reception-levels.mjs';
import {sculptEntranceFoxes} from './precinct-life.mjs?v=32';
import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {basinGranite,bambooGrain,bambooNodes} from './temizuya-textures.mjs';
import {addHishaku} from './temizuya-hishaku.mjs';
import {basinSurface,graniteTrough} from './temizuya-basin.mjs';
import {refineTemizuyaCanopy} from './temizuya-canopy.mjs?v=69';

// Refinements use the authored metre coordinates and preserve interaction roots.
export function refineEntranceObjects(object,materials){
  if(object.isGroup&&object.children.some(o=>o.geometry?.parameters?.width===4.8&&o.geometry.parameters.depth===8.8)){
    refineWestCounter(object,materials);
  }
  if(object.userData.zone==='temizuya'&&object.isGroup){
    const basin=refineBasin(object);
    refineTemizuyaCanopy(object,materials);
    return basin;
  }
  if(object.userData.zone==='entrance'){
    if(object.isGroup)sculptEntranceFoxes(object);
    const shops=[];object.traverse(g=>{
      if(g.isGroup&&g.children.some(m=>m.geometry?.parameters?.width===6.2&&m.geometry.parameters.height===3.2))shops.push(g);
    });
    for(const shop of shops)refineShop(shop,materials);
  }
}
function box(w,h,d,x,y,z,material,parent){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;
}
function refineBasin(g){
  const basin=g.children.find(o=>o.geometry?.parameters?.width===2.2&&o.geometry.parameters.height===.86);
  if(!basin)return;
  const map=basinGranite();
  basin.geometry=graniteTrough();
  basin.material=new THREE.MeshStandardMaterial({color:'#b2aead',map,bumpMap:map,bumpScale:.008,roughnessMap:map,roughness:.87});
  const water=g.children.find(o=>o.geometry?.type==='PlaneGeometry');
  if(water){
    const impact=[.68,.11];
    water.geometry=basinSurface(new THREE.PlaneGeometry(1.884,.934,26,12),impact,.06,.263,.011);
    water.userData.temizuyaBasin=true;water.position.y=.96;
    water.material=createBasinWaterAppearance(null,{impact});
    water.castShadow=false;
  }
  const rack=staticParts(g);
  const wet=new THREE.MeshStandardMaterial({color:'#6a7060',roughness:.57});
  for(const x of [-1.17,1.17])rack.box(.10,.035,1.43,x,.30,0,wet);
  rack.box(2.45,.035,.10,0,.30,.72,wet);
  // The pole under the cups sits lower than the one under the handles.
  const bamboo=new THREE.MeshStandardMaterial({color:'#efcc92',map:bambooGrain(),roughness:.36});
  const node=new THREE.MeshStandardMaterial({color:'#a47243',roughness:.49});
  const binding=new THREE.MeshStandardMaterial({color:'#4f3b2d',roughness:.91});
  const pole=(r,length,offset)=>{
    const g=new THREE.CylinderGeometry(r,r,length,12),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+offset,.5+(uv.getY(i)-.5)*length/2.45);
    return g;
  };
  const hoop=(radius,w)=>new THREE.CylinderGeometry(radius,radius,w,10,1,true);
  for(const z of [-.42,-.068,.496]){
    const r=z===-.068?.028:.036,y=z===-.068?1.171:1.174;
    rack.put(pole(r,2.45,z).rotateZ(Math.PI/2).translate(0,y,z),bamboo,false);
    for(const side of [-1,1]){
      rack.put(new THREE.CircleGeometry(r*.78,12).rotateY(side*Math.PI/2).translate(side*1.226,y,z),binding);
      for(const u of bambooNodes)rack.put(hoop(r+.002,.009).rotateZ(Math.PI/2).translate(u*side,y,z),node);
    }
    for(const x of [-.94,0,.94])for(const side of [-1,1]){
      // The two lashings wrap opposite diagonals of the touching cylinders.
      const loop=[];
      for(let j=0;j<10;j++){
        const upper=j<5,a=(j%5)*Math.PI/4+(upper?0:Math.PI),c=Math.cos(a);
        // One cord rides over the other at the top and bottom crossings.
        const lift=side>0?.009*Math.pow(Math.sin(a),4):0;
        const h=(upper?y:1.111)+((upper?r+.004:.036)+lift)*Math.sin(a);
        loop.push(new THREE.Vector3(x+side*.036*c,h,z+(r+.004)*c));
      }
      rack.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true),16,.0045,4,true),binding);
    }
  }
  for(const x of [-.94,0,.94]){
    rack.put(pole(.032,1.13,x*.31).rotateX(Math.PI/2).translate(x,1.111,0),bamboo,false);
    for(const side of [-1,1]){
      rack.put(new THREE.CircleGeometry(.024,12).rotateY(side<0?Math.PI:0).translate(x,1.111,.566*side),binding);
      rack.put(hoop(.034,.009).rotateX(Math.PI/2).translate(x,1.111,.34*side),node);
    }
  }
  const guide=sign('手水 · Rinse your hands',.86,.20);guide.position.set(0,1.50,-.47);g.add(guide);
  rack.box(.89,.228,.033,0,1.50,-.489,binding);
  for(const x of [-.30,.30])rack.box(.025,.38,.025,x,1.29,-.49,bamboo);
  rack.put(pole(.037,.624,.14).rotateX(Math.PI/2+.109).translate(.68,1.254,-.48),bamboo,false);
  for(const z of [-.74,-.425,-.40,-.246]){
    rack.put(hoop(.04,.016).rotateX(Math.PI/2+.109).translate(.68,1.22-(z+.17)*.109,z),z<-.5||z>-.3?node:binding);
  }
  rack.flush();
  addHishaku(g);
  return basin;
}
function materialsWood(){return new THREE.MeshStandardMaterial({color:'#615f50',roughness:.85});}
function sign(text,w,h){
  const c=document.createElement('canvas');c.width=1024;c.height=Math.max(64,Math.round(1024*h/w));const ctx=c.getContext('2d');ctx.fillStyle='#ded6bd';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#2d2c26';ctx.font=`${Math.round(c.height*.52)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2,c.width*.92);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:1}));
}
function refineShop(g,m){
  const wood=materialsWood(),dark=new THREE.MeshStandardMaterial({color:'#292b27',roughness:.95});
  box(5.4,1.12,.035,0,1.5,2.12,dark,g);
  box(5.65,.09,.48,0,1.03,2.30,wood,g);
  for(let i=0;i<17;i++)box(.035,1.10,.045,-2.6+i*.325,1.62,2.17,wood,g);
  for(const x of [-1.8,0,1.8]){
    box(.70,.055,.35,x,1.12,2.30,m.vermilionMat,g);
    for(let i=0;i<4;i++)box(.12,.15,.08,x-.24+i*.16,1.22,2.30,m.plasterMat,g);
  }
}

// Replace solid shrub shells with small bent leaves at their existing surfaces.
export function refineRomonShrubs(mesh){
  const geo=mesh.geometry,p=geo.attributes.position,index=geo.index,n=geo.attributes.normal,vertices=[],colors=[];
  const core=geo.clone(),cp=core.attributes.position;
  for(let i=0;i<cp.count;i++)cp.setXYZ(i,cp.getX(i)-n.getX(i)*.045,cp.getY(i)-n.getY(i)*.045,cp.getZ(i)-n.getZ(i)*.045);
  const inner=new THREE.Mesh(core,new THREE.MeshStandardMaterial({color:'#253b21',roughness:1}));inner.receiveShadow=true;mesh.add(inner);
  const count=index?.count??p.count;
  for(let i=0,stride=Math.max(3,Math.ceil(count/18000)*3);i<count;i+=stride){
    const ids=[0,1,2].map(j=>index?index.getX(i+j):i+j);if(ids.some(k=>k>=p.count))break;
    const center=new THREE.Vector3();ids.forEach(k=>center.add(new THREE.Vector3().fromBufferAttribute(p,k)));center.multiplyScalar(1/3);
    const normal=new THREE.Vector3().fromBufferAttribute(n,ids[0]);if(normal.y<-.25)continue;
    const tangent=new THREE.Vector3(0,1,0).cross(normal).normalize();if(tangent.lengthSq()<.01)tangent.set(1,0,0);
    const across=new THREE.Vector3().crossVectors(normal,tangent).normalize(),r=.14+(i%17)*.004;
    const a=center.clone().addScaledVector(tangent,r),b=center.clone().addScaledVector(across,r*.55),c=center.clone().addScaledVector(tangent,-r),d=center.clone().addScaledVector(across,-r*.55);
    center.addScaledVector(normal,.035);
    for(const v of [a,b,center,b,c,center,c,d,center,d,a,center]){vertices.push(v.x,v.y,v.z);const shade=.74+(i%13)*.04;colors.push(.085*shade,.18*shade,.035*shade);}
  }
  const leaves=new THREE.BufferGeometry();leaves.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));leaves.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));leaves.computeVertexNormals();
  mesh.geometry=leaves;mesh.material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9});mesh.castShadow=false;
}

// Earlier interactive Juyosho. Its position and counter are part of the
// original scene. Only replace the two plain slabs when all three agree.
function refineWestCounter(object,materials){
  const find=(w,h,d)=>object.children.find(o=>{
    const p=o.geometry?.parameters;
    return p?.width===w&&p?.height===h&&p?.depth===d;
  });
  const body=find(4.8,3.4,8.8),roof=find(6,.65,9.8),counter=find(.6,1.05,8.2);
  if(!body||!roof||!counter||counter.position.x!==2.4||counter.position.y!==.55||counter.position.z!==0)return;
  const g=new THREE.Group();g.name='West Juyosho display';g.rotation.y=Math.PI/2;
  const finishes=receptionFinishes(materials);
  buildReceptionWing(g,finishes,westCounter);
  g.userData.counterGoods=buildWestCounterGoods(g,finishes.goods,westCounter);
  object.remove(body,roof);object.add(g);
  body.geometry.dispose();roof.geometry.dispose();
}

// Mapped Juyosho footprint OSM way/105449708. The animated demonstration
// keeps its original opening on the lower terrace. See docs/precinct-reception.md.
export function buildReception(root,features,ground,m,colliders){
  const footprint=features.buildings.find(b=>b.id==='way/105449708');if(!footprint)return null;
  const p=footprint.points,a=p[1],b=p[2],yaw=-Math.atan2(b[2]-a[2],b[0]-a[0]);
  const levels=receptionLevels(a,yaw,ground),finishes=receptionFinishes(m);
  const g=new THREE.Group();g.name='Mapped shrine reception';g.position.set(a[0],levels.base,a[2]);g.rotation.y=yaw;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,y,z)=>[a[0]+c*x+s*z,levels.base+y,a[2]-s*x+c*z];
  const [low,high]=receptionCounters(levels);
  for(const wing of [low,high])buildReceptionWing(g,finishes,wing);
  // Keep the three existing volumes separate so the stepped return remains
  // traversable and the same actor and stamp are retained by scene batching.
  for(const [x,z,w,d,rise]of [[5.8,3.9,11.6,7.8,0],[20.46,3.9,17.72,7.8,levels.rise],[5.8,9.73,11.6,3.86,0]]){
    const [cx,,cz]=at(x,0,z);
    colliders.push({type:'box',args:[cx,cz,w/2,d/2,yaw,g.position.y,g.position.y+rise+4.2,'shrine_reception']});
  }
  g.userData.counterGoods=buildReceptionCounterGoods(g,{...finishes.goods,levels});
  g.userData.receptionLevels=levels;root.add(g);
  const merchantEmitters=[at(3.42,2.56,low.z+1.07),at(8.56,2.56,low.z+1.07),at(20.2,high.rise+2.56,high.z+1.07)];
  return {id:footprint.id,levels,merchantEmitters,setMode:finishes.setMode,detail:'Inferred counter layout on mapped footprint'};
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
