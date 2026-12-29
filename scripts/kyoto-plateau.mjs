// Offline release step. Run `node scripts/kyoto-plateau.mjs` from the project
// root (Python 3.9+, curl). Add --offline to rebuild from .tmp/kyoto-plateau.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {ShapeUtils,Vector2} from 'three';

const threshold=.52;
const cm=n=>Math.round(n*100)/100;
const xz=([x,,z])=>[x,z];
const area=ring=>Math.abs(ShapeUtils.area(ring.map(([x,z])=>new Vector2(x,z))));
export function footprint(p){
 const xs=p.map(([x])=>x),zs=p.map(([,z])=>z);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
 return {p,left,right,top,bottom,x:(left+right)/2,z:(top+bottom)/2,area:area(p)};
}

function edges(p){
 const result=[];
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length];
  if(x!==u)result.push({min:Math.min(x,u),max:Math.max(x,u),x,z,m:(v-z)/(u-x)});
 }
 return result;
}

function sections(lines,x){
 return lines.filter(l=>l.min<x&&x<l.max).map(l=>l.z+(x-l.x)*l.m).sort((a,b)=>a-b);
}

// Between every vertex and boundary intersection the covered length of a
// vertical slice varies linearly. Its midpoint integrates that strip exactly,
// including concave outlines and cases where neither ring has a vertex inside.
function intersection(a,b){
 const lo=Math.max(a.left,b.left),hi=Math.min(a.right,b.right);
 if(hi<=lo||a.top>=b.bottom||b.top>=a.bottom)return 0;
 const A=edges(a.p),B=edges(b.p);
 const cuts=new Set([lo,hi]);
 for(const [x] of [...a.p,...b.p])if(x>lo&&x<hi)cuts.add(x);
 for(const u of A)for(const v of B){
  if(u.m===v.m||u.max<=v.min||v.max<=u.min)continue;
  const x=u.x+(v.z-u.z+(u.x-v.x)*v.m)/(u.m-v.m);
  if(x>u.min&&x>v.min&&x<u.max&&x<v.max)cuts.add(x);
 }
 const sorted=[...cuts].sort((a,b)=>a-b);
 let value=0;
 for(let i=1;i<sorted.length;i++){
  const x=(sorted[i]+sorted[i-1])/2;
  const az=sections(A,x),bz=sections(B,x);
  for(let j=1;j<az.length;j+=2)for(let k=1;k<bz.length;k+=2){
   const length=Math.min(az[j],bz[k])-Math.max(az[j-1],bz[k-1]);
   if(length>0)value+=(sorted[i]-sorted[i-1])*length;
  }
 }
 return value;
}

function indexFootprints(items){
 const bins=new Map();
 function each(bounds,visit){
  for(let x=Math.floor(bounds.left/32);x<=Math.floor(bounds.right/32);x++)
   for(let z=Math.floor(bounds.top/32);z<=Math.floor(bounds.bottom/32);z++)visit(x+','+z);
 }
 for(const item of items)each(item,k=>{
  if(!bins.has(k))bins.set(k,[]);
  bins.get(k).push(item);
 });
 return bounds=>{
  const nearby=new Set();
  each(bounds,k=>bins.get(k)?.forEach(item=>nearby.add(item)));
  return nearby;
 };
}

// The viewer owns the existing OSM footprints. Only transfer an unambiguous
// solid's height, storeys and optional roof class (0 = flat, 1 = pitched).
function existingBuilding(record){
 const {h,n,roof}=record;
 if(!roof)return [h,n];
 let pitched=0,total=0,peak=-Infinity;
 const faces=[];
 for(const [outer,...holes] of roof){
  const ys=outer.map(p=>p[1]),rise=Math.max(...ys)-Math.min(...ys);
  const weight=area(outer.map(xz))-holes.reduce((a,r)=>a+area(r.map(xz)),0);
  total+=weight;
  peak=Math.max(peak,...ys);
  if(rise>.24){pitched+=weight;faces.push({weight,rise,top:Math.max(...ys)});}
 }
 if(!Number.isFinite(peak)||peak<1.5||peak>150||total<=0||Math.abs(total/record.area-1)>.05)return [h,n];
 if(pitched<.15*total)return [peak,n,0];
 // A lower extension or dormer is not the eave of the main structure.
 const crown=faces.filter(f=>f.top>=peak-.35).sort((a,b)=>b.weight-a.weight)[0];
 if(pitched>=.45*total&&crown&&crown.rise<peak-1.5)return [peak,n,1,cm(crown.rise)];
 return [peak,n];
}

function matchBuildings(osm,records){
 const index=indexFootprints(records);
 const selected=new Map();
 for(const parcel of osm){
  const scores=[];
  for(const record of index(parcel)){
   const small=Math.min(parcel.area,record.area),large=Math.max(parcel.area,record.area);
   if(small<threshold*large||small<4)continue;
   const overlap=intersection(parcel,record);
   const score=overlap/(parcel.area+record.area-overlap);
   if(score>=threshold)scores.push({record,score});
  }
  if(scores.length!==1)continue;
  const {record,score}=scores[0];
  if(!selected.has(record)||selected.get(record).score<score)selected.set(record,{id:parcel.id,score});
 }
 const result={};
 for(const [record,{id}] of selected)result[id]=existingBuilding(record);
 return result;
}

export function roofTriangles(roof){
 const result=[];
 for(const poly of roof){
  const rings=poly.map(r=>r.map(p=>p.map(cm)));
  // Three drops repeated endpoints on projection. Remove them before forming
  // the height lookup too, otherwise indices after a closed ring shift.
  for(const ring of rings){
   const first=ring[0],last=ring.at(-1);
   if(ring.length>1&&first[0]===last[0]&&first[2]===last[2])ring.pop();
  }
  const positions=rings.flat();
  const [outer,...holes]=rings.map(r=>r.map(([x,,z])=>new Vector2(x,z)));
  for(const face of ShapeUtils.triangulateShape(outer,holes)){
   const [a,b,c]=face.map(i=>positions[i]);
   const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   if(Math.abs(up)<.00001)continue;
   if(up>0)result.push(...a,...b,...c);
   else result.push(...a,...c,...b);
  }
 }
 return result;
}

export function northBuilding(v){
 const row={x:cm(v.x),z:cm(v.z),h:v.h,n:v.n,p:v.p.map(p=>p.map(cm))};
 if(v.u)row.u=v.u;
 if(!v.roof)return row;
 const r=roofTriangles(v.roof);
 let min=Infinity,max=-Infinity,cover=0;
 for(let i=0;i<r.length;i+=9){
  min=Math.min(min,r[i+1],r[i+4],r[i+7]);
  max=Math.max(max,r[i+1],r[i+4],r[i+7]);
  cover+=((r[i+5]-r[i+2])*(r[i+6]-r[i])-(r[i+3]-r[i])*(r[i+8]-r[i+2]))*.5;
 }
 // Incomplete, implausible or mismatched roofs keep the LOD1 extrusion.
 if(min>=1.5&&max<=150&&Math.abs(cover/v.area-1)<=.05){
  row.r=r;row.h=min;
 }
 return row;
}

export function plan(buildings,records,[west,north,east,south]){
 const osm=buildings.map(b=>({id:b.id,...footprint(b.points.map(xz))}));
 const index=indexFootprints(osm);
 const cells={},base=[];
 let seam=0;
 for(let i=0;i<(east-west)/256;i++)for(let j=0;j<(south-north)/256;j++)cells[`bldg-${i}-${j}.json`]=[];
 for(const value of records){
  const v={...value,...footprint(value.p)};
  if(v.area<3)continue;
  if(v.x>=west&&v.x<east&&v.z>=north&&v.z<south){
   if([...index(v)].some(parcel=>intersection(parcel,v)>.05*Math.min(parcel.area,v.area))){
    seam++;continue;
   }
   const i=Math.floor((v.x-west)/256),j=Math.ceil((south-v.z)/256)-1;
   cells[`bldg-${i}-${j}.json`].push(northBuilding(v));
  }else if(v.bottom>south)base.push(v);
 }
 return {cells,matches:matchBuildings(osm,base),seam};
}

function build(){
 const python=fileURLToPath(new URL('./kyoto_plateau.py',import.meta.url));
 const source=execFileSync('python3',[python,...process.argv.slice(2)],{encoding:'utf8',maxBuffer:32*1024*1024});
 const rows=source.trim().split('\n').map(JSON.parse);
 const survey=rows.shift(),tiles=rows.pop();
 const geo=new URL('../fushimi_inari/geography/',import.meta.url);
 const file=readFileSync(new URL('features.json',geo));
 const {cells,matches,seam}=plan(JSON.parse(file).buildings,rows,survey.north);
 const out=new URL('kyoto/',geo);
 mkdirSync(out,{recursive:true});
 const save=(name,data)=>writeFileSync(new URL(name,out),JSON.stringify(data)+'\n');
 save('buildings.json',matches);
 for(const [name,cell] of Object.entries(cells))save(name,cell);
 const district=Object.values(cells).flat();
 const report={matched:Object.keys(matches).length,roofClass:Object.values(matches).filter(v=>v.length>2).length,
  seamExcluded:seam,north:district.length,roofMeshes:district.filter(o=>o.r).length};
 save('source.json',{
  title:'Kyoto City, Project PLATEAU FY2025, CityGML v5',
  attribution:'© Kyoto City, MLIT Project PLATEAU FY2025. Reprojected, matched to OSM and simplified for this viewer.',
  policy:'https://www.mlit.go.jp/plateau/site-policy/',
  license:'https://creativecommons.org/licenses/by/4.0/',
  osm:'© OpenStreetMap contributors, https://www.openstreetmap.org/copyright',
  matchedDatabaseLicense:'https://opendatacommons.org/licenses/odbl/1-0/',
  featuresSHA256:createHash('sha256').update(file).digest('hex'),
  ...survey,...tiles,minimumIoU:threshold,report,
  heights:'LOD2 roof above median GroundSurface, otherwise LOD1 solid vertical extent. All metres.',
  processing:'node scripts/kyoto-plateau.mjs'
 });
 console.log(report);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)build();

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
