import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createBasinStrip,BASIN_PLATE,KYOTO_BASIN_URL} from './kyoto-basin.mjs';
import {SKY_SCATTER_URL,skyPoint,paintSkyLight} from './sky-scattering.mjs';
import {SUN_DIRECTIONS} from './atmosphere-profile.mjs';

test('the west-facing strip registers with the GSI projection at each time of day',()=>{
 const map=new THREE.Texture(),basin=createBasinStrip(map);
 const {width,height,level,radius,segments}=BASIN_PLATE;
 const {geometry,material}=basin.mesh;
 assert.equal(material.side,THREE.BackSide);
 assert.ok(!material.depthWrite&&!material.fog&&!basin.mesh.castShadow);
 assert.equal(geometry.index.count/3,160);
 const {position,uv}=geometry.attributes;
 assert.equal(map.colorSpace,THREE.SRGBColorSpace);
 for(let i=0;i<=segments;i++){
   const angle=(i/segments-.5)*Math.PI;
   const p=new THREE.Vector3().fromBufferAttribute(position,i);
   assert.ok(Math.abs(p.x/radius+Math.cos(angle))<1e-6);
   assert.ok(Math.abs(p.z/radius-Math.sin(angle))<1e-6);
   assert.ok(Math.abs(p.y*width/(Math.PI*radius)-level)<1e-4);
   assert.ok(Math.abs(uv.getX(i)-i/segments)<1e-6);
 }
 for(const [mode,band] of [['day',2],['night',0],['gold',1],['unknown',2]]){
   basin.setMode(mode);
   const base=(band*height+1)/(height*3);
   assert.equal(map.offset.y,base);
   assert.ok(map.offset.y+map.repeat.y<(band+1)/3);
   assert.ok(map.offset.y>band/3);
 }
 const root=new THREE.Group();root.add(basin.mesh);
 let released=0;
 for(const resource of [map,material,geometry])resource.addEventListener('dispose',()=>released++);
 basin.dispose();assert.equal(released,3);assert.equal(root.children.length,0);
});

test('sky halo and moon wrap across the dome seam, following the same light as the shadows',()=>{
 const point=skyPoint(SUN_DIRECTIONS.gold);
 assert.ok(Math.abs(point[0]-2048*Math.atan2(35,65)/(2*Math.PI))<1e-9);
 assert.ok(point[1]>490&&point[1]<495);
 const base=skyPoint([-1,0,0]);assert.deepEqual(base,[0,512]);
 const halos=[],discs=[];
 const ctx={createRadialGradient(x,y,r0,x2,y2,r){if(r>50)halos.push([x,y]);return {addColorStop(){}};},
   fillRect(){},beginPath(){},fill(){},ellipse(x,y,r){if(r>5)discs.push([x,y]);}};
 paintSkyLight(ctx,SUN_DIRECTIONS.night,'night');
 assert.equal(halos.length,2);assert.deepEqual(halos,discs);
 assert.deepEqual(halos[0],skyPoint(SUN_DIRECTIONS.night));
 assert.equal(halos[1][0]-halos[0][0],2048);
});

test('shipped sky plates use their bounded raster sizes and compressed budgets',()=>{
 for(const [url,width,height,budget]of [[SKY_SCATTER_URL,2048,512,165000],[KYOTO_BASIN_URL,2048,960,550000]]){
   const file=readFileSync(new URL(url));
   assert.ok(file.length<budget);
   const chunk=file.indexOf('VP8 ');
   assert.ok(chunk>0);assert.equal(file.readUInt16LE(chunk+14),width);
   assert.equal(file.readUInt16LE(chunk+16),height);
 }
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
