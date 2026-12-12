import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {okumiyaApproach} from './okumiya-flight.mjs';
import {tamayamaAccessFeatures} from './tamayama-access-width.mjs';
import {refineTamayamaOkumiyaAccess} from './tamayama-okumiya-access.mjs';
import {okumiyaApron} from './okumiya-apron.mjs';
import {shinmeCourt} from './shinme-court.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {finishOkumiyaApproach} from './okumiya-lamps.mjs';
import {buildTamayamaStairLandscape} from './tamayama-stair-landscape.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features');
const ground=(x,z)=>heightAt(terrain,x,z);
const n=okumiyaApproach(tamayamaAccessFeatures(features),ground);
refineTamayamaOkumiyaAccess(n,features);
const a=okumiyaApron(n),court=shinmeCourt(n,a,features);

test('Shinme joins the side path, stair shoulders and the two mouths diagonally without holes',()=>{
  const boxes=[[93.41,100.24,-29.15,-24.5],[93.59,100.24,-31.27,-29.28],
    [97.49,100.71,-32.94,-31.5],[93.11,95,-13,-9.16],[99.18,100.83,-35.599,-34.54]];
  for(const [x0,x1,z0,z1] of boxes){
    const d=.049;
    for(let x=x0;x<x1;x+=d)for(let z=z0;z<z1;z+=d){
      const h=n.sample(x,z)?.height;
      assert.ok(Number.isFinite(h),`missing support at ${x}, ${z}`);
      const next=n.sample(x+d,z+d)?.height;
      if(next!==undefined)assert.ok(Math.abs(h-next)<.14,`jump at ${x}, ${z}`);
    }
  }
  // No invitation onto the bank or below the raised pavilion.
  assert.equal(n.sample(91.916,-27.902),null);
  assert.equal(court.surface(94.566,-7.06),null);
  assert.equal(court.courses.length,2);
  assert.equal(shinmeCourt(n,null,features),null);
  assert.equal(shinmeCourt(n,a,{...features,buildings:[]}),null);
});

test('rendered one-metre terrain grid clears the stone and gravel, including the diagonal fold',()=>{
  const bed=mountainPathBed(n,a);
  const floor=(x,z)=>{
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
    const h=bed.height;
    return (u+v<=1?h(i,j)*(1-u-v)+h(i+1,j)*u+h(i,j+1)*v:
      h(i+1,j+1)*(u+v-1)+h(i+1,j)*(1-v)+h(i,j+1)*(1-u))-terrainSkinDepth;
  };
  for(const path of [a.stone,a.gravel])for(let j=0;j<path.length;j+=9){
    const [x,y,z,u,v,w,l,h,k]=path.slice(j,j+9);
    assert.ok((u-x)*(k-z)-(w-z)*(l-x)<1e-9);
    for(const [s,t] of [[0,0],[1,0],[0,1],[.5,0],[0,.5],[.5,.5],[1/3,1/3]]){
      const X=x+(u-x)*s+(l-x)*t,Z=z+(w-z)*s+(k-z)*t,Y=y+(v-y)*s+(h-y)*t;
      assert.ok(floor(X,Z)<Y-.02);
      assert.ok(Number.isFinite(n.sample(X,Z)?.height));
    }
  }
});

test('footsteps follow gravel and stone, including the narrow west ramp and both low steps',()=>{
  for(const [x,z,k] of [[93.878,-28,'stone'],[95.312,-27.9,'gravel'],[97.3,-27.9,'stone'],
    [99.842,-22.764,'gravel'],[94.522,-10.422,'stone'],[94.35,-14.504,'gravel']]){
    const {height,segment}=n.sample(x,z);
    assert.equal(segment.kind,k);
    assert.equal(n.height(x,z),height);
  }
});

test('granite lantern and terrace rail retain the draw budget and leave the ramp open',()=>{
  const m=Object.fromEntries(['lanternGlowMat','entryStoneMat','precinctPaving','gravelMat']
    .map(k=>[k,new THREE.MeshStandardMaterial()]));
  const root=new THREE.Group(),cols=[];
  const r=finishOkumiyaApproach(root,m,a,n,cols,court);
  assert.equal(r.batches,6);assert.ok(r.triangles<6500);
  assert.equal(r.lights.length,6);
  const bank=buildTamayamaStairLandscape(root,features,n,m,cols);
  assert.equal(bank.drawBatches,6);assert.ok(bank.triangles<18000);
  assert.equal(bank.lantern.point[1],n.height(93.183,-28.9));
  root.traverse(o=>{
    if(!o.isMesh)return;
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  });
  const fence=cols.find(c=>c.args.at(-1)==='tamayama_terrace_fence');
  assert.ok(fence.args[0]+fence.args[2]<93.05);
  assert.ok(cols.every(c=>c.args[0]<93.1||c.args[0]>94.2||c.args[1]<-29.3||c.args[1]>-20));
});
