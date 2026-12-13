import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {senbonCrossing} from './senbon-crossing.mjs';
import {buildSenbonGuardians} from './senbon-guardians.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';

test('carved valances leave daylight under the four feet and the bottom courses meet both elbows',()=>{
  const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
  const dem=read('terrain');
  const paths=read('features').paths.filter(p=>p.points.some(([x,,z])=>x>182&&x<200&&z>10&&z<31));
  const n=makePathSurfaces({paths},(x,z)=>heightAt(dem,x,z));
  const {toes,walls}=senbonCrossing(n);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(walls,3));
  const cheek=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  n.renderedFloor=(x,z)=>n.terrainHeight(x,z)-.06;
  const root=new THREE.Group(),colliders=[];
  const stats=buildSenbonGuardians(root,n,colliders);
  assert.equal(colliders.length,2);assert.ok(stats.triangles<10000);
  const group=root.children[0],carving=group.children[0],ray=new THREE.Raycaster();
  const through=(u,h,z,dx,dy,dz,far)=>{
    ray.set(new THREE.Vector3(u,h,z),new THREE.Vector3(dx,dy,dz));ray.far=far;
    return ray.intersectObject(carving,false);
  };
  for(const sign of [-1,1]){
    const x=sign*2.3;
    assert.equal(through(x,1.804,1,0,0,-1,2).length,0);
    assert.equal(through(x-1,1.804,0,1,0,0,2).length,0);
    assert.ok(through(x+.401,1.804,1,0,0,-1,2).length);
    assert.ok(through(x,1.883,1,0,0,-1,2).length);
    assert.ok(through(x-1,1.883,0,1,0,0,2).length);
    const [edge,joint]=toes[sign===1?1:0];
    // 6 mm below the top at the elbow and along the back of the plinth.
    const lane=sign===1?n.segments.find(s=>s.id==='way/260121328'):
      n.segments.filter(s=>s.id==='way/377968455').at(-1);
    const [from,to]=sign===1?[lane.a,lane.b]:[lane.b,lane.a];
    const normal=new THREE.Vector3(from[0]-joint[0],0,from[2]-joint[2]).normalize();
    const tangent=new THREE.Vector3(to[0]-from[0],(sign===1?lane.yb:lane.ya)-joint[1],to[2]-from[2]);
    for(const d of [.05,.17,.32,.48,.56]){
      const corner=new THREE.Vector3(...joint).addScaledVector(tangent,d);corner.y-=.006;
      ray.set(corner.clone().addScaledVector(normal,-.03),normal);ray.far=.06;
      const [hit]=ray.intersectObject(cheek,false);
      assert.ok(hit&&hit.point.distanceTo(corner)<.00003);
    }
    const v=new THREE.Vector3().fromArray(joint).lerp(new THREE.Vector3().fromArray(edge),.43);
    v.sub(group.position).applyAxisAngle(new THREE.Vector3(0,1,0),-group.rotation.y);
    const top=through(v.x+sign*.049,.18,v.z,0,-1,0,.35)[0];
    assert.ok(top&&Math.abs(top.point.y+.029)<1e-5);
    assert.equal(through(v.x-sign*.049,.18,v.z,0,-1,0,.35).length,0);
  }
  // Every closed course has a finite area and a finite normal.
  const {position,normal}=carving.geometry.attributes,idx=carving.geometry.index;
  const p=new THREE.Vector3(),a=p.clone(),b=p.clone();
  for(let i=0;i<idx.count;i+=3){
    p.fromBufferAttribute(position,idx.getX(i));a.fromBufferAttribute(position,idx.getX(i+1));b.fromBufferAttribute(position,idx.getX(i+2));
    assert.ok(a.sub(p).cross(b.sub(p)).lengthSq()>1e-14);
    assert.ok(p.fromBufferAttribute(normal,idx.getX(i)).lengthSq()>.99);
  }
});
