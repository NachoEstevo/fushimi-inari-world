import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildReceptionCounterGoods} from './reception-counter-goods.mjs';
test('amulets rest on both reception terrace counters without entering the service opening',()=>{
 const host=new THREE.Group(),wood=new THREE.MeshStandardMaterial(),paper=new THREE.MeshStandardMaterial(),cloth=new THREE.MeshStandardMaterial();
 const stats=buildReceptionCounterGoods(host,{wood,paper,cloth,levels:{split:11.6,rise:1.4}});
 assert.ok(stats.pouches>0&&stats.tablets>0);assert.equal(stats.batches,3);assert.ok(stats.triangles<18000);
 let low=Infinity,high=Infinity;host.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);assert.ok(x>=.70&&x<29);assert.ok(!(x>1.4&&x<3.1&&z>11),'keep the service opening clear');if(x<11.6)low=Math.min(low,y);else high=Math.min(high,y);}});
 assert.ok(Math.abs(low-1.2575)<1e-5);assert.ok(Math.abs(high-2.6575)<1e-5);
 host.traverse(o=>o.geometry?.dispose());wood.dispose();paper.dispose();cloth.dispose();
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
