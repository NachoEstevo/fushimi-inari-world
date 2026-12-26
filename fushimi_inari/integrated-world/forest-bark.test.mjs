import test from 'node:test';
import assert from 'node:assert/strict';
import {mountainTrunk} from './forest-bark.mjs';

test('cedar preserves its proxy bounds, topology budget and deterministic surface',()=>{
  const tree=mountainTrunk(),copy=mountainTrunk();
  tree.computeBoundingBox();
  const {min,max}=tree.boundingBox;
  const bounds=[-.8400762,-1.65,-.7521573,.6291616,9.8,.7691203];
  [...min.toArray(),...max.toArray()].forEach((value,i)=>assert.ok(Math.abs(value-bounds[i])<1e-5));
  assert.equal(tree.attributes.position.count,134);
  assert.equal(tree.index.count/3,208);
  for(const name of ['position','normal','color','uv']){
    assert.deepEqual(tree.attributes[name].array,copy.attributes[name].array);
  }
});

test('grain climbs a single root tile and remains continuous across the cylindrical seam',()=>{
  const {position,normal,uv,color}=mountainTrunk().attributes;
  const stride=15;
  for(let row=0;row<8;row++){
    const first=row*stride,last=first+stride-1;
    for(const attr of [position,normal,color]){
      assert.deepEqual(attr.array.slice(first*3,first*3+3),attr.array.slice(last*3,last*3+3));
    }
    assert.ok(Math.abs(uv.getX(last)-uv.getX(first)-1)<1e-6);
    const widths=[];
    for(let i=first;i<=last;i++){
      const v=3*uv.getY(i);
      assert.ok(v>0&&v<1);
      if(row)assert.ok(v>3*uv.getY(i-stride));
      if(i===last)continue;
      const du=uv.getX(i+1)-uv.getX(i);
      assert.ok(du>0);
      widths.push(Math.hypot(position.getX(i+1)-position.getX(i),position.getZ(i+1)-position.getZ(i))/du);
    }
    assert.ok(Math.max(...widths)/Math.min(...widths)<1.65,'limit stretching across flutes');
  }
});

test('root shoulders break the horizontal ring and recesses retain damp shade',()=>{
  const {position:p,color:c}=mountainTrunk().attributes;
  const shoulders=Array.from({length:14},(_,i)=>p.getY(45+i));
  assert.ok(Math.max(...shoulders)-Math.min(...shoulders)>.2);
  const collar=Array.from({length:14},(_,i)=>i+30);
  const radius=i=>Math.hypot(p.getX(i),p.getZ(i));
  collar.sort((a,b)=>radius(a)-radius(b));
  const hollow=collar[0],ridge=collar.at(-1);
  assert.ok(c.getX(hollow)<.8*c.getX(ridge));
  assert.ok(c.getY(hollow)/c.getX(hollow)>c.getY(ridge)/c.getX(ridge));
});
