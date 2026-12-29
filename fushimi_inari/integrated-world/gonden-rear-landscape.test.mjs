import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildGondenRearLandscape} from './gonden-rear-landscape.mjs';
function fixture(){const root=new THREE.Group(),shrine=new THREE.Group();root.add(shrine);shrine.userData.zone='gonden';shrine.position.set(73.5,47,-22);shrine.rotation.y=-Math.PI/2+.06;
 const y=(x,z)=>48+.13*x-.04*z,points=[[60,y(60,-35),-35],[60,y(60,-10),-10],[90,y(90,-35),-35],[90,y(90,-35),-35],[60,y(60,-10),-10],[90,y(90,-10),-10]];
 return {root,shrine,y,surfaces:{segments:[]},colliders:[],materials:{stoneMat:new THREE.MeshStandardMaterial(),roofMat:new THREE.MeshStandardMaterial()},options:{terrainPositions:new Float32Array(points.flat())}};}
const build=f=>buildGondenRearLandscape(f.root,{},f.surfaces,f.materials,f.colliders,f.options);
test('bounded static rear gap and roots seat on actual rendered terrain planes',()=>{const f=fixture(),r=build(f);assert.equal(r.built,true);assert.equal(r.trees.length,5);assert.ok(r.groundTriangles>0);assert.ok(r.drawBatches<=3);assert.equal(r.fence.length,2);for(const t of r.trees)assert.ok(Math.abs(t.root[1]-f.y(t.root[0],t.root[2]))<1e-5);const group=f.root.getObjectByName('Gonden bounded rear service landscape R93'),ground=group.children.find(o=>o.material===f.materials.stoneMat),a=ground.geometry.attributes.position;for(let i=0;i<a.count;i++)assert.ok(Math.abs(a.getY(i)-f.y(a.getX(i),a.getZ(i))-.018)<1e-5);assert.equal(build(f),r);assert.equal(f.colliders.length,6);assert.ok(group.children.every(m=>!m.isLight));});
test('public corridor remains empty including mineral overlay and boundary',()=>{const f=fixture();f.surfaces.segments=[{a:[60,0,-22],b:[90,0,-22],width:30}];const r=build(f);assert.equal(r.trees.length,0);assert.equal(r.fence.length,0);assert.equal(r.groundTriangles,0);assert.equal(f.colliders.length,0);});
test('does not duplicate an existing tree solid',()=>{const f=fixture();f.shrine.updateMatrixWorld();const p=new THREE.Vector3(0,0,-4.65).applyMatrix4(f.shrine.matrixWorld);f.colliders.push({type:'cylinder',args:[p.x,p.z,.2,0,99,'existing_tree']});const r=build(f);assert.equal(r.trees.length,4);assert.equal(r.skipped.length,1);});
test('missing terrain sampler or unsupported tilt cannot mutate scene',()=>{const f=fixture();delete f.options.terrainPositions;assert.equal(build(f).built,false);assert.equal(f.root.children.length,1);f.options.terrainPositions=new Float32Array([0,0,0]);f.shrine.rotation.x=.1;assert.throws(()=>build(f),/upright/);assert.equal(f.colliders.length,0);});


test('mineral texture uses world metre UVs and foliage uses cutout spray UV/color attributes',()=>{const f=fixture();build(f);const g=f.root.getObjectByName('Gonden bounded rear service landscape R93'),ground=g.children.find(o=>o.material===f.materials.stoneMat),p=ground.geometry.attributes.position,uv=ground.geometry.attributes.uv;assert.equal(uv.count,p.count);for(let i=0;i<p.count;i++){assert.equal(uv.getX(i),p.getX(i));assert.equal(uv.getY(i),p.getZ(i));}const crowns=g.children.find(o=>o.geometry.attributes.color);assert.ok(crowns);assert.equal(crowns.geometry.attributes.uv.count,crowns.geometry.attributes.position.count);assert.ok(crowns.geometry.attributes.position.count<7000);});

test('a wide route outside the strip still reaches its tree roots while distant paths need only one pass',()=>{
 const first=fixture(),second=fixture();
 const crossing={a:[79.52,0,-70],b:[79.52,0,10],width:1.8};
 first.surfaces.segments=[crossing];
 let reads=0;
 const far=Array.from({length:128},(_,i)=>({a:[-150,0,i],b:[-160,0,i],get width(){reads++;return 4;}}));
 second.surfaces.segments=[...far,crossing];
 const result=build(first);
 assert.ok(result.trees.length>0&&result.trees.length<5);
 assert.deepEqual(build(second),result);
 assert.deepEqual(second.colliders,first.colliders);
 assert.ok(reads<=far.length*2);
});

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
