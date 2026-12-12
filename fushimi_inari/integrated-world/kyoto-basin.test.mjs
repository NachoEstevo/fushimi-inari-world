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
