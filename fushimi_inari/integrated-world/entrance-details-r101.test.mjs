import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildOmotesandoFrontageR96} from './omotesando-frontage-r96.mjs';
import {buildEntranceDetailsR101} from './entrance-details-r101.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
function fixture(){const root=new THREE.Group(),height=()=>34,colliders=[],apartment=buildOmotesandoFrontageR96(root,features,{height},{},colliders),romon=new THREE.Group();romon.userData={romonWingDetail:{reconstructed:true},romonPrecinctR96:{built:true},centralRoofR95:{built:true,pediments:2}};romon.position.set(-1.878,40.8,.995);romon.rotation.y=1.51;const kairo=new THREE.Group();kairo.name='Romon Kairo facade refinement';kairo.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial()));romon.add(kairo);root.add(romon);return {root,height,colliders,apartment,romon};}
const additions=root=>{const result=[];root.traverse(o=>{if(o.name.startsWith('Entrance architectural equipment R101 /'))result.push(o);});return result;};

test('three source-backed families attach once to existing owners with bounded batch budget',()=>{const f=fixture(),source=JSON.stringify(features),colliders=JSON.stringify(f.colliders),original=[];f.root.traverse(o=>{if(o.isMesh)original.push([o,o.geometry,o.material,Array.from(o.geometry.attributes.position.array)]);});const r=buildEntranceDetailsR101(f.root,features);assert.equal(r.built,true);assert.equal(r.families,3);assert.equal(r.condenserUnits,3);assert.equal(r.upperEaveRails,2);assert.equal(r.hangingRings,16);assert.equal(r.extinguishers,1);assert.equal(r.materialBatches,5);assert.ok(r.triangles<2500);assert.equal(r.walkingChanged,false);assert.equal(r.terrainChanged,false);assert.equal(r.collidersAdded,0);assert.deepEqual(r.builtIds,[]);assert.equal(buildEntranceDetailsR101(f.root,features),r);assert.equal(JSON.stringify(features),source);assert.equal(JSON.stringify(f.colliders),colliders);assert.equal(additions(f.root).length,2);for(const [o,g,m,p]of original){assert.equal(o.geometry,g);assert.equal(o.material,m);assert.deepEqual(Array.from(g.attributes.position.array),p);}for(const group of additions(f.root))for(const o of group.children){assert.equal(o.geometry.attributes.uv.count,o.geometry.attributes.position.count);for(const n of o.geometry.attributes.position.array)assert.ok(Number.isFinite(n));assert.equal(o.isMesh,true);}});

test('apartment details occupy the actual south wall above the hedge and outside mapped circulation',()=>{const f=fixture();buildEntranceDetailsR101(f.root,features);const group=additions(f.root).find(o=>o.parent===f.apartment.group),p=f.apartment.footprint,a=p[1],b=p[2],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),ids=new Set(['way/105449722','way/79699850']);for(const mesh of group.children){const v=mesh.geometry.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i),z=v.getZ(i),inset=((x-a[0])*dz-(z-a[2])*dx)/len;assert.ok(inset<=.02001&&inset>=-.41001);assert.ok(y>=f.apartment.floor+1.74&&y<=f.apartment.floor+2.73);for(const path of features.paths.filter(p=>ids.has(p.id)))for(let j=1;j<path.points.length;j++){const a=path.points[j-1],b=path.points[j],ex=b[0]-a[0],ez=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[2])*ez)/(ex*ex+ez*ez)));assert.ok(Math.hypot(x-a[0]-ex*t,z-a[2]-ez*t)>pathWidth(path.tags)/2+.4);}}}});

test('Romon equipment follows source transform; low bottle stays inside existing north gallery collider',()=>{const f=fixture(),before=f.romon.matrix.clone();buildEntranceDetailsR101(f.root,features);const group=additions(f.root).find(o=>o.parent===f.romon);f.root.updateMatrixWorld(true);assert.equal(group.parent,f.romon);for(const mesh of group.children){const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<3){assert.ok(x>=-18.9&&x<=-6.1);assert.ok(Math.abs(z)<=2.1);assert.ok(y>=2.0499);}else{assert.ok(y>9.2&&y<9.90);assert.ok(Math.abs(x)<7.81);assert.ok(Math.abs(z)<5.11);}}}assert.equal(f.romon.position.x,-1.878);assert.equal(f.romon.rotation.y,1.51);});

test('missing, ambiguous or changed source owners refuse before either owner receives geometry',()=>{for(const kind of ['apartment','romon','ambiguous','footprint','roof','roof-unbuilt','facade']){const f=fixture();if(kind==='apartment')f.apartment.group.removeFromParent();if(kind==='romon')f.romon.removeFromParent();if(kind==='ambiguous')f.root.add(f.romon.clone(true));if(kind==='footprint')f.apartment.group.userData.footprint=f.apartment.footprint.map(p=>[p[0]+1,p[1],p[2]]);if(kind==='roof')f.romon.userData.centralRoofR95.pediments=0;if(kind==='roof-unbuilt')f.romon.userData.centralRoofR95.built=false;if(kind==='facade')f.apartment.group.userData.facades.find(p=>p.edge===1).bays=7;assert.equal(buildEntranceDetailsR101(f.root,features).built,false,kind);assert.equal(additions(f.root).length,0,kind);}});


test('malformed source polygon or facade record fails without creating partial equipment',()=>{for(const kind of ['map','facades']){const f=fixture(),input=kind==='map'?{...features,buildings:features.buildings.map(b=>b.id==='way/305214938'?{...b,points:b.points.slice(0,2)}:b)}:features;if(kind==='facades')f.apartment.group.userData.facades={};assert.equal(buildEntranceDetailsR101(f.root,input).built,false);assert.equal(additions(f.root).length,0);}});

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
