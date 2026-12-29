import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {buildShopStock,collectShopStock,stockKinds} from './shop-stock.mjs';

const shop=()=>merchantDisplay([10,20],[0,1],3);

test('a shop built alone keeps its painted shelf',()=>{
 const d=shop();d.panel(0,1.4,-.9,2,1.6,'bottles');
 assert.ok(d.finish().attributes.position.count>=6);
});

test('the assembled street turns painted shelves into one merged stock mesh',()=>{
 collectShopStock();
 for(const kind of stockKinds){const d=shop();d.shelfStock=kind;assert.equal(d.panel(0,1.4,-.9,2,1.6,'bottles'),true);assert.equal(d.finish(),null);}
 for(const id of ['shelf','kitchen'])assert.equal(shop().panel(0,1.4,-.9,2,1.6,id),true);
 const root=new THREE.Group(),built=buildShopStock(root);
 // Every shop above shares a frame, so repeated panels count as one shelf.
 assert.equal(built.count,1);assert.equal(built.group.children.length,1);
 const mesh=built.group.children[0],box=new THREE.Box3().setFromObject(mesh);
 assert.ok(box.min.z>19&&box.max.z<19.4,'stock stands on the shelf and stays behind the counter');
 assert.ok(box.min.y>=3.5&&box.max.y<5.4);assert.equal(mesh.material.transparent,false);
 for(const a of Object.values(mesh.geometry.attributes))for(const v of a.array)assert.ok(Number.isFinite(v));
 const color=mesh.geometry.attributes.color,shares=new Set();for(let i=0;i<color.count;i++)shares.add(color.getW(i));
 assert.ok([...shares].every(v=>v===0||v===1),'alpha only tells liquid from solid');
 for(const mode of ['day','gold','night'])built.setMode(mode);
});

test('each kind of stock fits its shelf and counter cups are drawn once collected',()=>{
 for(const [i,kind]of stockKinds.entries()){
  collectShopStock();const d=merchantDisplay([i*3,0],[0,1],0);d.shelfStock=kind;d.panel(0,1.4,-.9,1.8,1.6,'bottles');
  const built=buildShopStock(new THREE.Group()),box=new THREE.Box3().setFromObject(built.group);
  assert.ok(box.min.x>=i*3-.95&&box.max.x<=i*3+.95,kind);assert.ok(built.triangles<9000,kind+' '+built.triangles);
 }
 assert.equal(shop().cup(0,.95,-.2,'#ffffff'),false);
 collectShopStock();assert.equal(shop().cup(0,.95,-.2,'#ffffff'),true);
 assert.ok(buildShopStock(new THREE.Group()).triangles>300);
});

test('counter gifts are modelled boxes that stay inside their own footprint',()=>{
 const gift=style=>({x:0,y:.95,z:-.2,w:.3,h:.2,d:.19,tint:'#d9a441',style});
 assert.equal(shop().gift(gift('box')),false,'a shop built alone keeps the simple box');
 for(const style of ['box','paper','cloth','plain']){
  collectShopStock();assert.equal(shop().gift(gift(style)),true);
  const built=buildShopStock(new THREE.Group()),b=new THREE.Box3().setFromObject(built.group);
  assert.ok(b.min.x>9.84&&b.max.x<10.16&&b.min.y>3.94&&b.max.y<4.22&&b.min.z>19.70&&b.max.z<19.92,style+JSON.stringify(b));
  assert.ok(built.triangles<500,style+' '+built.triangles);
 }
});

test('a front hangs one lamp per bay, and shops drawn at the origin hang none',()=>{
 collectShopStock();shop().recess(6.4);merchantDisplay([0,0],[0,1],0).recess(6.4);
 const {lamps}=buildShopStock(new THREE.Group());
 assert.equal(lamps.length,2);for(const p of lamps)assert.ok(Math.abs(p[1]-5.2)<1e-6&&Math.abs(p[2]-19.58)<1e-6);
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
