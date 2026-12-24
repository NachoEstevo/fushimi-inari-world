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
