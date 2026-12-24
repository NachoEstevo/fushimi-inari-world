import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {dressMitsurugiAltar} from './mitsurugi-altar.mjs';

function compound(){
 const root=new THREE.Group(),inner=new THREE.Group(),dark=new THREE.MeshStandardMaterial({color:0x3a281d,map:new THREE.Texture()});root.add(inner);
 const put=(g,x,y,z)=>{const m=new THREE.Mesh(g,dark);m.position.set(x,y,z);inner.add(m);return m;};
 put(new THREE.BoxGeometry(1.15,.88,.65),-1.18,1.46,-1.5);put(new THREE.BoxGeometry(1.15,.88,.65),1.18,1.46,-1.5);
 put(new THREE.BoxGeometry(1.45,.68,.82),0,1.36,-.36);const post=put(new THREE.BoxGeometry(.4,3,.4),1.8,2.7,0);
 for(const s of [-1,1])for(const x of [.86,1.18,1.5])put(new THREE.BoxGeometry(.16,.26,.16),s*x,2.03,-1.5);
 root.scale.set(.338,1,.4576);return {root,inner,dark,post};
}

test('the Mitsurugi altar replaces its nine blocks and lightens only its own timber',()=>{
 const {root,inner,dark,post}=compound(),report=dressMitsurugiAltar(root,{});
 assert.equal(report.tables,2);assert.deepEqual(inner.children,[post]);
 assert.notEqual(post.material,dark);assert.equal(post.material.map,null);assert.equal(dark.color.getHex(),0x3a281d);
 const altar=root.getObjectByName('Mitsurugi altar'),box=new THREE.Box3().setFromObject(altar);
 // Offerings stay inside the mapped shrine and stand on the original floor.
 assert.ok(box.min.x>-.72&&box.max.x<.72&&box.min.y>=1.01&&box.max.y<2.35,JSON.stringify(box));
 for(const v of altar.children[0].geometry.attributes.position.array)assert.ok(Number.isFinite(v));
});

test('an unfamiliar compound is left alone',()=>{
 const root=new THREE.Group();root.add(new THREE.Mesh(new THREE.BoxGeometry()));
 assert.equal(dressMitsurugiAltar(root,{}),null);assert.equal(root.children.length,1);
});
