import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildKeihanStationDetailPolish,KEIHAN_DETAIL_BOARDS} from './keihan-station-detail-polish.mjs';

test('station decoration fails closed without station ownership',()=>{
 assert.equal(buildKeihanStationDetailPolish({root:new THREE.Group()}).built,false);
});
test('official platform directions remain distinct and canopy signs clear head height',()=>{
 const station={built:true,group:new THREE.Group(),spec:{platformFloor:31}},assembly={keihanStation:station};
 const before=JSON.stringify(station.spec),report=buildKeihanStationDetailPolish(assembly);
 assert.equal(report.built,true);assert.equal(report.records.length,3);
 assert.equal(KEIHAN_DETAIL_BOARDS[0].number,'2');assert.match(KEIHAN_DETAIL_BOARDS[0].subtitle,/Osaka/);
 assert.equal(KEIHAN_DETAIL_BOARDS[1].number,'1');assert.match(KEIHAN_DETAIL_BOARDS[1].subtitle,/Kyoto/);
 for(const r of report.records.slice(0,2))assert.ok(r.position[1]-r.height/2>33.4);
 assert.equal(report.stats.colliders,0);assert.equal(JSON.stringify(station.spec),before);
 assert.equal(buildKeihanStationDetailPolish(assembly),report);assert.equal(station.group.children.length,1);
 const faces=[];report.group.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry')faces.push(o);});
 assert.equal(faces.length,3);assert.equal(new Set(faces.map(o=>o.material)).size,1);
 for(const face of faces){assert.equal(face.material.isMeshBasicMaterial,true);assert.equal(face.material.toneMapped,false);assert.ok(Math.abs(face.geometry.parameters.width/face.geometry.parameters.height-6)<1e-8);}
 for(const face of faces){const uv=face.geometry.attributes.uv;for(let i=0;i<uv.count;i++)assert.ok(uv.getY(i)>=0&&uv.getY(i)<=1);}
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
