import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {integratedTerrainTriangles} from './terrain-triangles.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {isMountainPathSegment} from './mountain-path-layout.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {pathFootprint} from './path-frame.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));

test('the actual west ascent retains its levels while both rims clear the triangulated bank',()=>{
  const terrain=load('terrain'),path=load('features').paths.find(p=>p.id==='way/1052553394');
  const network=makePathSurfaces({paths:[path]},(x,z)=>heightAt(terrain,x,z));
  const segments=network.segments,before=structuredClone(segments);
  const bed=mountainPathBed(network);
  assert.deepEqual(segments,before);assert.equal(bed.steps,segments.length);
  assert.ok(bed.vertices>0&&bed.vertices<300);
  const floor=y=>makeShoulderTriangleHeight(integratedTerrainTriangles(
    {cols:8,rows:8,xmin:720,zmin:-280,step:10},[],()=>({distance:0}),y));
  const old=floor(network.terrainHeight),now=floor(bed.height);
  let conflicts=0;
  for(const [i,s] of segments.entries()){
    const [a,b,c,d]=pathFootprint(segments,i);
    for(let t=0;t<=8;t++)for(let u=0;u<=16;u++){
      const v=j=>((a[j]*(8-t)+b[j]*t)*(16-u)+(d[j]*(8-t)+c[j]*t)*u)/128;
      const x=v(0),z=v(1),value=now(x,z);assert.notEqual(value,null);
      if(old(x,z)>s.ya)conflicts++;
      assert.ok(value<=s.ya-.0249,'buried tread '+i+' at '+x+', '+z);
    }
  }
  assert.ok(conflicts>0);
  for(const [x,z] of [[726,-266],[737.12,-270.41],[790,-240],[0,0]]){
    assert.equal(bed.height(x,z),network.terrainHeight(x,z));
  }
});

test('already clear paths, Senbon and non-mountain steps retain the unmodified terrain',()=>{
  const s={a:[500,0,0],b:[501,0,0],id:'test',stair:true,kind:'stone',width:2,ya:90,yb:90};
  for(const [segment,y] of [[s,89],[{...s,id:'way/377968455'},92],[{...s,stair:false,kind:'earth'},92],[{...s,ya:32},92]]){
    const bed=mountainPathBed({segments:[segment],terrainHeight:()=>y});
    assert.equal(bed.vertices,0);assert.equal(bed.height(500,0),y);
  }
});

test('both planes of a sloping mitre stay clear at Kyōya and on an outer trail',()=>{
  const terrain=load('terrain'),features=load('features');
  for(const [id,anchor] of [['way/1372838159',[586,-317]],['way/1148288542',[893,-616]]]){
    const path=features.paths.find(v=>v.id===id);
    const network=makePathSurfaces({paths:[path]},(x,z)=>heightAt(terrain,x,z));
    const {segments}=network,bed=mountainPathBed(network);
    assert.ok(bed.slopes>2);
    const [cx,cz]=anchor;
    const floor=y=>makeShoulderTriangleHeight(integratedTerrainTriangles(
      {cols:5,rows:5,xmin:Math.floor(cx/10)*10-20,zmin:Math.floor(cz/10)*10-20,step:10},
      [],()=>({distance:0}),y));
    const before=floor(network.terrainHeight),after=floor(bed.height);
    let conflicts=0,samples=0;
    for(const [i,s] of segments.entries()){
      if(!isMountainPathSegment(s)||Math.hypot(s.a[0]-cx,s.a[2]-cz)>10)continue;
      const rim=pathFootprint(segments,i);
      for(let k=0;k<4;k++)rim[k].push(k===1||k===2?s.yb:s.ya);
      for(const [a,b,c] of [[rim[0],rim[1],rim[2]],[rim[0],rim[2],rim[3]]]){
        for(let u=0;u<=12;u++)for(let v=0;v<=12-u;v++){
          const at=k=>(a[k]*(12-u-v)+b[k]*u+c[k]*v)/12;
          const x=at(0),z=at(1),y=at(2);
          if(before(x,z)>y)conflicts++;
          assert.ok(after(x,z)<=y-.0248,'bank over '+id+' at '+x+', '+z);
          samples++;
        }
      }
    }
    assert.ok(samples>250);
    if(id==='way/1372838159')assert.ok(conflicts>0);
  }
});
