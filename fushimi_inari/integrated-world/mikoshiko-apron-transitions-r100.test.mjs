import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {prepareMikoshikoApronTransitionsR100,subtractApronPrismsR100} from './mikoshiko-apron-transitions-r100.mjs';
const rect=(x0,x1,z0,z1,y)=>[[[x0,y,z0],[x1,y,z0],[x0,y,z1]],[[x1,y,z0],[x1,y,z1],[x0,y,z1]]];
const area=p=>p.slice(1,-1).reduce((sum,_,i)=>sum+new THREE.Vector3(...p[i+1]).sub(new THREE.Vector3(...p[0])).cross(new THREE.Vector3(...p[i+2]).sub(new THREE.Vector3(...p[0]))).length()/2,0);
function fixture(){const root=new THREE.Group(),miko=new THREE.Group();miko.name='Mikoshiko precinct R93';miko.position.set(77,44,12);miko.userData={built:true,width:8,depth:16,floor:44,foundationBottom:43.85,courtBoundsLocal:[-5.05,-4,-8,8]};root.add(miko);
 const face=[-5.05,.09,-8,-5.05,-.15,-8,-5.05,.09,8,-5.05,.09,8,-5.05,-.15,-8,-5.05,-.15,8],other=[0,1,0,0,2,0,1,1,0],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...face,...other],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:18},(_,i)=>i/10),2));g.computeVertexNormals();const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial());miko.add(mesh);
 const apron=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({side:THREE.DoubleSide}));apron.name='Mapped sanctuary side approach aprons';apron.geometry.setAttribute('position',new THREE.Float32BufferAttribute(rect(70,73,4,12,44.105).flat(2),3));root.add(apron);return {root,miko,mesh,apron,other};}

test('3D half-plane clipping preserves partially exposed vertical triangles with degenerate XZ projection',()=>{const source=[[0,0,0],[0,2,0],[0,2,2]],out=subtractApronPrismsR100(source,rect(-1,1,.5,1.5,1));assert.ok(out.length>0);const total=out.reduce((n,p)=>n+area(p),0);assert.ok(total>0&&total<area(source));for(const p of out)for(const v of p){assert.equal(v[0],0);assert.ok(v[1]>=0&&v[1]<=2);}assert.deepEqual(subtractApronPrismsR100(source,rect(4,5,4,5,1)),[source]);});

test('only existing west court face under actual apron is removed; all unrelated attributes remain exact',()=>{const f=fixture(),old=f.mesh.geometry,material=f.mesh.material,report=prepareMikoshikoApronTransitionsR100(f.root);assert.equal(report.built,true);assert.ok(report.report.courtRemovedArea>1.8&&report.report.courtRemovedArea<2);assert.equal(f.mesh.material,material);assert.equal(f.root.children.length,2);const p=f.mesh.geometry.attributes.position;assert.deepEqual(Array.from(p.array.slice(-9)),f.other);assert.deepEqual(Array.from(f.mesh.geometry.attributes.uv.array.slice(-6)),Array.from(old.attributes.uv.array.slice(-6)));assert.equal(p.count,f.mesh.geometry.attributes.uv.count);assert.equal(f.miko.userData.floor,44);assert.equal(report.report.walkingChanged,false);});

test('curb hook clips real boundary fragments but preserves stairs, unregistered sources and other levels',()=>{const f=fixture(),r=prepareMikoshikoApronTransitionsR100(f.root),source={id:'way/751194635',stair:false},wedge=[71,43.8,5,71,44.165,5,71,44.165,15],out=r.partitionEdges(wedge,source);assert.ok(out.length>0);assert.ok(r.report.removedCurbArea>0);assert.ok(out.some((v,i)=>i%3===2&&v>=12));assert.equal(r.partitionEdges(wedge,{...source,stair:true}),wedge);assert.equal(r.partitionEdges(wedge,{id:'unrelated'}),wedge);const other=wedge.map((v,i)=>i%3===1?v+1:v);assert.deepEqual(r.partitionEdges(other,source),other);const outside=wedge.map((v,i)=>i%3===0?v+100:v);assert.deepEqual(r.partitionEdges(outside,source),outside);assert.throws(()=>r.partitionEdges([NaN],source),/finite/);});

test('missing or changed apron level refuses before mutating source geometry',()=>{for(const kind of ['missing','level']){const f=fixture(),old=f.mesh.geometry;if(kind==='missing')f.apron.removeFromParent();else f.apron.position.y=1;assert.equal(prepareMikoshikoApronTransitionsR100(f.root).built,false);assert.equal(f.mesh.geometry,old);}});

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
