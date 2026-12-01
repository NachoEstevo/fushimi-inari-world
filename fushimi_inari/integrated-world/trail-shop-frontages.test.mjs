import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {appendTrailShop,trailShopFront} from './trail-shop-frontages.mjs';
import {shopPrints,shopPrintUv} from './trail-shop-signs.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';

const read=name=>JSON.parse(fs.readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const ids=['way/301527780','way/301554311','way/301554317'];
const stores=ids.map(id=>features.buildings.find(b=>b.id===id));
const observation=building=>{
 const ring=building.points.slice(0,-1),parts=[];
 const info=appendTrailShop({building,ring,ground,append:(k,p,uv)=>parts.push({k,p,uv})});
 return {parts,info};
};
const area=ring=>Math.abs(ring.reduce((t,p,i)=>{const q=ring[(i+1)%ring.length];return t+p[0]*q[2]-q[0]*p[2];},0))/2;

test('three photographed shop fronts are adjacent source corners and survive winding changes',()=>{
 for(const b of stores){
  const front=trailShopFront(b),reverse={...b,points:[...b.points].reverse()};
  assert.deepEqual(trailShopFront(reverse).a,front.a);
  assert.deepEqual(trailShopFront(reverse).b,front.b);
  assert.equal(observation(reverse).info.facadeWidth,observation(b).info.facadeWidth);
  const invalid={...b,points:b.points.map(p=>[p[0]+.5,p[1],p[2]])};
  assert.equal(trailShopFront(invalid),null);
  assert.equal(trailShopFront({...b,tags:{building:'yes'}}),null);
  assert.equal(observation(invalid).parts.length,0);
 }
});

test('roofs cover exact source footprints in two pitched halves, with space behind the post line',()=>{
 for(const b of stores){
  const {parts,info}=observation(b),{a,b:end}=trailShopFront(b);
  const tx=(end[0]-a[0])/info.facadeWidth,tz=(end[1]-a[1])/info.facadeWidth;
  const depth=p=>(p[0]-a[0])*tz-(p[2]-a[1])*tx;
  const measured=parts.filter(v=>v.k==='glazing');
  assert.ok(measured.length>0&&measured.every(v=>depth(v.p)>.20),'glazing should be recessed from path');
  const coords=parts.flatMap(v=>[...v.p,...v.uv]);assert.ok(coords.every(Number.isFinite));
  const minGrade=Math.min(...b.points.map(([x,,z])=>ground(x,z)));
  assert.ok(info.base<=minGrade);assert.ok(info.roof-info.base<8);
  let roofArea=0,falling=false,rising=false;
  for(let i=0;i<parts.length;i+=3){
   const tri=parts.slice(i,i+3);if(tri[0].k!=='roof')continue;
   const pts=tri.map(v=>v.p);if(pts.some(p=>depth(p)<-.001)||pts.some(p=>p[1]<info.frontFloor+2.35))continue;
   roofArea+=area(pts);
   const step=pts.find(p=>p[1]<info.roof-.02),top=pts.find(p=>Math.abs(p[1]-info.roof)<.001);
   if(step&&top){if(depth(step)<depth(top))rising=true;else falling=true;}
  }
  assert.ok(falling&&rising);
  assert.ok(Math.abs(roofArea-area(b.points))<.001,info.kind+' roof footprint area: '+roofArea+' vs '+area(b.points));
  assert.ok(parts.length/3<1000);
  for(const {k,p} of parts)if(depth(p)<-.005&&k!=='mineral')assert.ok(p[1]>=info.frontFloor+2.16,'low objects must stay inside the frontage');
 }
});

test('only identified shops use bounded atlas patches and the mapped finish owns the whole replacement',()=>{
 const segments=features.paths.filter(p=>['way/60272187','way/649037626'].includes(p.id)).flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b})));
 const result=createMappedBuildingFinishes({buildings:stores,segments,ground});
 assert.deepEqual([...result.detailedIds].sort(),[...ids].sort());assert.equal(result.stats.records.length,3);
 for(const record of result.stats.records){assert.ok(record.distance<2);assert.ok(record.inferredFacade);assert.ok(record.upperCafe?.source.startsWith('https://'));}
 assert.equal(result.stats.perFrameWork,false);assert.equal(result.stats.extraLights,0);
 result.group.traverse(mesh=>{if(mesh.isMesh){assert.equal(mesh.material.transparent,false);assert.equal(mesh.castShadow,false);}});
 result.dispose();
 const rects=Object.keys(shopPrints).map(name=>[shopPrintUv(name,0,0),shopPrintUv(name,1,1)]);
 for(let i=0;i<rects.length;i++){
  const [[u0,v0],[u1,v1]]=rects[i];assert.ok(u0>.25&&u1<.5&&v0>0&&v1<1&&u0<u1&&v0<v1);
  for(const [[x,y],[s,t]] of rects.slice(i+1))assert.ok(u1<x||s<u0||v1<y||t<v0);
 }
});

test('counter merchandise stays on the shop side and a registered path supplies the threshold datum',()=>{
 const ganriki=stores[1],suginoya=stores[2];
 const silhouettes=b=>{
  const {info,parts}=observation(b),{a,b:end}=trailShopFront(b);
  const ux=(end[0]-a[0])/info.facadeWidth,uz=(end[1]-a[1])/info.facadeWidth;
  return parts.map(({k,p})=>({k,h:p[1]-info.frontFloor,u:(p[0]-a[0])*ux+(p[2]-a[1])*uz,v:(p[0]-a[0])*uz-(p[2]-a[1])*ux}));
 };
 const bales=silhouettes(ganriki).filter(p=>p.k==='shop-print'&&p.h>.72&&p.h<1.05&&p.u>2&&p.u<3&&p.v>.28&&p.v<.68);
 assert.ok(bales.length>300,'the bound bale silhouettes occupy the offering counter');
 const cups=silhouettes(suginoya).filter(p=>p.h>.78&&p.h<.88&&['glazing','plaster'].includes(p.k)&&p.v>.37&&p.v<.69);
 assert.ok(cups.some(p=>p.k==='glazing')&&cups.some(p=>p.k==='plaster'),'two distinct wares on the tray');
 assert.ok(cups.some(p=>Math.abs(p.h-.818)<.001),'the cup has a recessed interior floor');
 const path=features.paths.find(p=>p.id==='way/60272187'),segments=path.points.slice(1).map((b,i)=>({a:path.points[i],b}));
 const result=createMappedBuildingFinishes({buildings:[ganriki],segments,ground,walkHeight:()=>148.3});
 assert.equal(result.stats.records[0].upperCafe.frontFloor,148.3+.035);result.dispose();
});

test('shop galleries have seated stone returns, thick counter edges and an open room facing Ōmatsu',()=>{
 for(const building of stores){
  const {parts,info}=observation(building),front=trailShopFront(building),width=info.facadeWidth;
  const ux=(front.b[0]-front.a[0])/width,uz=(front.b[1]-front.a[1])/width;
  const local=parts.map(({k,p})=>({k,y:p[1]-info.frontFloor,u:(p[0]-front.a[0])*ux+(p[2]-front.a[1])*uz,
   v:(p[0]-front.a[0])*uz-(p[2]-front.a[1])*ux}));
  for(const edge of [0,width])assert.ok(local.some(p=>p.k==='mineral'&&Math.abs(p.u-edge)<.001&&p.v>.48&&p.y<-.10),'stone end buried below porch');
  if(info.kind==='hyotei'){
   assert.ok(local.some(p=>p.k==='glazing'&&p.v>2.8),'rear sash lies beyond the open seating area');
   assert.ok(local.some(p=>p.k==='timber'&&p.v>1.5&&Math.abs(p.y-.75)<.001),'low dining tables inside the room');
  }else{
   const top=info.kind==='ganriki'?.72:.78;
   const frontEdge=info.kind==='ganriki'?.26:.24;
   const lip=local.filter(p=>p.k==='timber'&&Math.abs(p.v-frontEdge)<.001);
   assert.ok(lip.some(p=>Math.abs(p.y-top)<.001)&&lip.some(p=>p.y>top-.09&&p.y<top-.07),'the counter has both edges of its solid fascia');
  }
 }
});
