import * as THREE from 'three';

// Inferred finishes for the remaining map extrusions. One material,
// one tile per face, original footprints. The verified shops,
// shrines and other detailed owners are filtered out by the caller.
const paint=[
 [255,246,227],[223,207,185],[248,249,244],[197,190,179],
 [185,165,149],[245,216,183],[247,230,221],[190,196,195],
 [226,229,222],[188,185,170],[219,200,177],[225,192,155]
];
const exempt=new Set(['roof','shrine','temple','church','cathedral','mosque','canopy','gatehouse']);
const driving=new Set(['unclassified','residential','tertiary','secondary','service','living_street','pedestrian']);
const tileSize=32;
function streets(paths){
 const cells=new Map();
 for(const p of paths){
  if(!driving.has(p.tags?.highway)||p.tags.bridge==='yes'||p.tags.tunnel==='yes')continue;
  for(let i=1;i<p.points.length;i++){
   const [x,,z]=p.points[i-1],[bx,,bz]=p.points[i],dx=bx-x,dz=bz-z;
   const den=dx*dx+dz*dz;if(!den)continue;
   const road={x,z,dx,dz,den};
   for(let u=Math.floor((Math.min(x,bx)-14)/tileSize);u<=Math.floor((Math.max(x,bx)+14)/tileSize);u++){
    for(let v=Math.floor((Math.min(z,bz)-14)/tileSize);v<=Math.floor((Math.max(z,bz)+14)/tileSize);v++){
     const k=u*65536+v;
     if(!cells.has(k))cells.set(k,[]);
     cells.get(k).push(road);
    }
   }
  }
 }
 return cells;
}

// Prefer long, parallel walls facing the nearest street. Score only the
// outward side of the ring, including the reverse winding in the source.
function streetEdge(p,area,grid){
 let edge=-1,score=0;
 for(let i=0;i<p.length;i++){
  const [x,,z]=p[i],[b,,c]=p[(i+1)%p.length],mx=(b+x)*.5,mz=(c+z)*.5;
  const nearby=grid.get(Math.floor(mx/tileSize)*65536+Math.floor(mz/tileSize));
  if(!nearby)continue;
  const dx=b-x,dz=c-z,w=Math.sqrt(dx*dx+dz*dz);
  if(w<3.24)continue;
  for(const r of nearby){
   const t=Math.min(1,Math.max(0,((mx-r.x)*r.dx+(mz-r.z)*r.dz)/r.den));
   const u=r.x+t*r.dx-mx,v=r.z+t*r.dz-mz,d2=u*u+v*v;
   const out=Math.sign(area)*(dz*u-dx*v);
   if(d2>196||out<=0||out*out<.55*d2*w*w)continue;
   const s=out/w/(d2+1)*Math.min(w,7);
   if(s>score){score=s;edge=i;}
  }
 }
 return edge;
}

function seedOf(id){
 let s=67;
 for(let i=0;i<id.length;i++)s=Math.imul(s^id.charCodeAt(i),16777619);
 return (s^s>>>16)>>>0;
}
// A single finish continues around corners and up the stepped terraces.
// Codes from PLATEAU suggest a use. The actual glazing is illustrative.
function upperStorey(profile,seed,storeys){
 if(!profile?.modern||storeys<3)return 13;
 const choice=seed>>>10;
 switch(profile.use){
  case '403':return choice%4===0?18:16;
  case '401':return [17,19,17,16,18][choice%5];
  case '402':case '404':return [17,18,19][choice%3];
  case '412':case '414':return [12,13,12,18,16][choice%5];
  default:return [13,17,16,18][choice%4];
 }
}
const lightRoof=[238,232,221],blueRoof=[176,190,221];
const order=[0,1,2,0,2,3];
const plainWall=[178,157,133];

// In the existing map we know the roof rise but keep the authored footprint.
// Only fit a ridge to a near-rectangular plan. The long edges are the eaves.
function gableStart(ring,rise,h){
 if(ring.length!==4||!Number.isFinite(rise)||rise<.16||h-rise<2.1)return -1;
 const length=[];
 for(let i=0;i<4;i++){
  const a=ring[i],b=ring[(i+1)%4],c=ring[(i+2)%4];
  const x=b[0]-a[0],z=b[2]-a[2],u=c[0]-b[0],v=c[2]-b[2];
  const w=Math.hypot(x,z);
  if(w<2||Math.abs(x*u+z*v)>.15*w*Math.hypot(u,v))return -1;
  length.push(w);
 }
 if(rise>Math.min(...length)*.65)return -1;
 return length[0]+length[2]>=length[1]+length[3]?0:1;
}

function gable(vertex,ring,start,eave,peak,tint,color,key,area){
 const middle=(a,b)=>[(a[0]+b[0])*.5,0,(a[2]+b[2])*.5];
 const span=(a,b)=>Math.hypot(b[0]-a[0],b[2]-a[2]);
 for(let i=start;i<start+4;i+=2){
  const a=ring[i],b=ring[(i+1)%4],c=ring[(i+2)%4],d=ring[(i+3)%4];
  const l=middle(a,d),r=middle(b,c);
  const u=Math.min(31,span(a,b)/6.4),v=Math.min(31,Math.hypot(span(b,r),peak-eave)/6.4);
  const slope=[a,b,r,l];
  for(const k of order){
   const j=area>0?3-k:k;
   vertex(slope[j],j<2?eave:peak,j===1||j===2?u:0,j<2?v:0,color,key);
  }
  vertex(b,eave,.04,.68,tint,11);
  vertex(c,eave,.29,.68,tint,11);
  vertex(r,peak,.16,.28,tint,11);
 }
}

export function kyotoWalls(paths,{frontage,roofMesh,buffers}={}){
 const grid=streets(paths),positions=[],uv=[],finish=[];
 const stats={buildings:0,fronts:0,bare:0};
 const vertex=buffers?.vertex??function(p,y,u,v,c,key){
  positions.push(p[0],y,p[2]);uv.push(u/32,v/32);
  finish.push(c[0],c[1],c[2],key);
 };
 function append(id,ring,tags,heights,h,sacred,profile){
  if(ring.length<3)return;
  const base=Math.min(...heights)-(profile?.foundation??0),datum=Math.max(...heights);
  const contour=ring.map(([x,,z])=>new THREE.Vector2(x,z));
  const area=THREE.ShapeUtils.area(contour),seed=seedOf(id);
  const blank=sacred||tags.religion||tags.amenity==='place_of_worship'||
   exempt.has(tags.building)||Math.abs(area)<11||h<2.25;
  const start=blank||!profile?.roofRise?-1:gableStart(ring,profile.roofRise,h);
  const wallHeight=start>=0?h-profile.roofRise:h,roof=datum+wallHeight;
  const edge=blank?-1:streetEdge(ring,area,grid);
  // A stepped building's lowest terrace can have fewer floors than its tower.
  const n=profile?.levels,levelHeight=wallHeight/n;
  const floors=Number.isInteger(n)&&levelHeight>=2.08&&levelHeight<=4.65?n:Math.round(wallHeight/3);
  const storeys=Math.max(1,Math.min(48,floors));
  const rows=storeys>2?storeys/2:1;
  const upper=upperStorey(profile,seed,storeys);
  const timber=tags['building:material']==='wood'||(!profile?.modern&&seed%6===0);
  const tint=blank?plainWall:paint[(seed>>>4)%paint.length];
  // Darken the bottom of a street wall in vertex colour. Taller neighbours
  // leave less sky at pavement level. No extra texture or transparent decal.
  const contact=frontage?tint.map(c=>Math.round(c*(.68-Math.min(wallHeight,14)*.012))):tint;
  stats.buildings++;if(edge>=0)stats.fronts++;if(blank)stats.bare++;
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length,a=ring[i],b=ring[j],width=Math.hypot(b[0]-a[0],b[2]-a[2]);
   const side=(seed+i*107)>>>0,front=edge===i;
   const tall=storeys>2;
   // Curved PLATEAU walls are a run of short chords. Give each chord
   // one window bay instead of repeating a black strip at the tile foot.
   const halfBay=!blank&&tall&&profile?.roof&&width>=1.42&&width<2.83;
   const plain=blank||width<2.83&&!halfBay;
   const panel=plain?11:tall?(upper===13&&front?12:upper):
    front?timber?side%2*2+1:width<8||profile?.shop?side%2*2:4+side%2:
    timber?9:6+[0,1,2,4,5][side%5];
   const repeat=Math.min(31,Math.max(1,Math.round(width/(front?6.36:6.92))));
   const lamps=!plain&&(upper>=16||(seed>>>8)%5<2)?32:0;
   // Read the lower half of a pair of floors on single-storey sheds.
   const top=storeys===1?.5:0;
   const rise=roof-Math.min(roof-1,(heights[i]+heights[j])*.5);
   // Apartments use repeating balcony tiles upstairs only. At street level
   // fit a separate doorway or timber storefront under the first lintel.
   const split=frontage&&!plain&&!halfBay&&storeys>1&&(tall||front&&(panel>=4||profile?.shop));
   const entry=!split?panel:!front?[6,7,8,10][side%4]:
    profile.shop||timber?1:[0,2,2,1,2][side%5];
   const seam=split?roof-rise+rise/storeys:base;
   const bottom=Math.min(31,top+(rows-top)*(roof-seam)/rise);
   for(const k of order){
    const end=k===1||k===2;
    const u=plain?(end?.297:.04):end?(halfBay?.49:repeat):0;
    const v=plain&&profile?.roof?(k>=2?.091:.78):k>=2?top:bottom;
    vertex(end?b:a,k>=2?roof:seam,u,v,k>=2||split?tint:contact,panel+lamps);
   }
   if(split){
    const v=Math.min(31,.5+.5*(seam-base)*storeys/rise);
    for(const k of order){
     const end=k===1||k===2;
     vertex(end?b:a,k>=2?seam:base,end?repeat:0,k>=2?.5:v,k>=2?tint:contact,entry+lamps);
    }
   }
   if(front&&frontage)frontage({vertex,a,b,width,area,base,roof,rise,storeys,repeat,panel:entry,seed,shop:profile?.shop});
  }
  const tile=timber||sacred||(!profile?.modern&&seed%4===0);
  const color=seed%3?lightRoof:blueRoof,key=tile?14:15;
  if(start>=0)return gable(vertex,ring,start,roof,datum+h,tint,color,key,area);
  if(profile?.roof&&roofMesh){
   if(roofMesh({vertex,ring,area,datum,roof,tint,seed,key,profile,upper}))return;
  }
  const faces=THREE.ShapeUtils.triangulateShape(contour,[]);
  const x0=Math.min(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[2]));
  for(const face of faces)for(const k of face){
   const p=ring[k],u=Math.min(31,(p[0]-x0)/6.4),v=Math.min(31,(p[2]-z0)/6.4);
   vertex(p,roof,u,v,color,key);
  }
 }
 function geometry(){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('wallFinish',new THREE.Uint8BufferAttribute(finish,4,true));
  positions.length=uv.length=finish.length=0;
  return g;
 }
 return {append,geometry:buffers?.geometry??geometry,stats};
}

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
