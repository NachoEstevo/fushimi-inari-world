import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {staticParts,stonePalette} from './mountain-landmarks-geometry.mjs';
import {addShinmeHorse} from './shinme-horse-geometry.mjs';
import {shinmeHorseForm} from './shinme-horse-form.mjs';

test('horse faces down the lane and stands on four hooves behind the lattice',()=>{
  const group=new THREE.Group(),parts=staticParts(group),palette=stonePalette({}),z=-.55;
  addShinmeHorse(parts,palette,z);
  const stats=parts.flush();
  const bounds=new THREE.Box3().setFromObject(group);
  assert.ok(bounds.min.x>-.46 && bounds.max.x<.46);
  assert.ok(Math.abs(bounds.min.y-.35)<1e-5 && bounds.max.y<2.73 && bounds.max.y>2.5);
  assert.ok(bounds.min.z>-2 && bounds.max.z<1.63);
  const contacts=new Set();
  group.traverse(o=>{
    if(!o.isMesh)return;
    for(const attribute of Object.values(o.geometry.attributes))for(const n of attribute.array)assert.ok(Number.isFinite(n));
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-.35)<1e-5){
      const x=p.getX(i),dz=p.getZ(i)-z;
      if(Math.abs(x)>.06 && Math.abs(dz)>.31)contacts.add(`${Math.sign(x)},${Math.sign(dz)}`);
    }
  });
  assert.deepEqual([...contacts].sort(),['-1,-1','-1,1','1,-1','1,1']);
  const skin=group.children.find(o=>o.material===palette.paper).geometry.attributes.position;
  const hooves=group.children.find(o=>o.material===palette.shaded).geometry.attributes.position;
  // Each raised pastern must enter its own hoof. Both forelegs are closer
  // to the pane than the hind legs, following the statue's shallow turn.
  for(const [x,d] of [[-.214,-.671],[.1,-.573],[-.10,.503],[.234,.647]]){
    const nearFoot=(p,i,r)=>Math.hypot(p.getX(i)-x,p.getZ(i)-(z+d))<r&&p.getY(i)<.6;
    let legBottom=Infinity,hoofTop=-Infinity;
    for(let i=0;i<skin.count;i++)if(nearFoot(skin,i,.06))legBottom=Math.min(legBottom,skin.getY(i));
    for(let i=0;i<hooves.count;i++)if(nearFoot(hooves,i,.1))hoofTop=Math.max(hoofTop,hooves.getY(i));
    assert.ok(legBottom<=hoofTop+.001,`leg must meet its hoof: ${legBottom} > ${hoofTop}`);
  }
  const muzzle=new THREE.Box3();
  for(let i=0;i<skin.count;i++)if(skin.getZ(i)<z-1.26)muzzle.expandByPoint(new THREE.Vector3().fromBufferAttribute(skin,i));
  assert.ok(muzzle.min.y>1.7&&muzzle.max.y<2.2&&muzzle.max.x<0&&muzzle.min.x>-.28);
  assert.ok(!muzzle.isEmpty()&&muzzle.min.z<z-1.31);
  assert.ok(stats.batches<=5);
  assert.ok(stats.triangles<4350);
});

test('saddle cloth and harness stay on the outside of the sculpture',()=>{
  const group=new THREE.Group(),parts=staticParts(group),p=stonePalette({});
  addShinmeHorse(parts,p,0);
  parts.flush();
  const surfaces=group.children.filter(m=>m.material===p.red||m.material===p.paper);
  const check=(origin,direction)=>{
    const ray=new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...direction));
    const [cloth,body]=ray.intersectObjects(surfaces);
    assert.ok(cloth?.object.material===p.red && body?.object.material===p.paper,origin.join(','));
    assert.ok(body.distance>cloth.distance+.001);
  };
  for(const side of [-1,1])for(const z of [-.28,-.17,-.04,.21])for(const y of [1.53,1.61,1.69]){
    check([side,y,z],[-side,0,0]);
  }
  for(const [x,y] of [[-.055,1.462],[-.055,1.492],[-.14,2.032],[-.196,2.332]]){
    for(const dx of [-.056,-.026,.034,.064])check([x+dx,y,-2],[0,0,1]);
  }
});

test('the carved body is one closed surface',()=>{
  const geometry=shinmeHorseForm(0),index=geometry.index,parents=Array.from({length:geometry.attributes.position.count},(_,i)=>i);
  const root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
  const edges=new Map();
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    parents[root(a)]=root(b);parents[root(b)]=root(c);
    for(const [x,y] of [[a,b],[b,c],[c,a]]){
      const key=x<y?`${x},${y}`:`${y},${x}`;edges.set(key,(edges.get(key)??0)+1);
    }
  }
  assert.equal(new Set(parents.map((_,i)=>root(i))).size,1);
  assert.ok([...edges.values()].every(count=>count===2));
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
