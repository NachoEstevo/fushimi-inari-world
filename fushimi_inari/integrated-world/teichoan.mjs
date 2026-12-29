import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

// The architect's approach, pond, terrace and entrance photographs describe
// the two levels of eaves, earth-coloured plaster, shoji and timber gallery.
// https://maniwa.sakura.ne.jp/work/works-pic/wj2017-fishimiteichouan/wj2017-fishimiteichouan.html
// The 2025 Kyoto CityGML solid bldg_4e828219-4e52-46da-9c9b-c016ed9d530f
// has measuredHeight 6.0 m and a 5.08 m LOD1 envelope. The terrace steps
// adapt that scale to the west/east grade of the game's DEM.
// https://inari.jp/sp/map/spot_19/
const id='way/305214613',name='Teichoan on Yashimaga pond';
const along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const vertex=(p,y)=>[p[0],y,p[1]];
const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return [-dz/len,dx/len];};
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function quad(parts,a,b,c,d,material){parts.sheet([...a,...b,...d,...b,...c,...d],material);}

function measuredRing(points){
  const ring=points.slice(0,-1).map(([x,,z])=>[x,z]);
  if(ring.some(p=>!p.every(Number.isFinite)))return;
  const area=ring.reduce((sum,p,i)=>sum+cross(p,ring[(i+1)%ring.length]),0);
  if(area<0)ring.reverse();
  // OSM can rotate or reverse the node sequence without moving a wall.
  // Re-anchor the surveyed wings and decline a genuinely different outline.
  const distance=p=>Math.hypot(p[0]-126.236,p[1]+62.762);
  const first=ring.reduce((best,p,i)=>distance(p)<distance(ring[best])?i:best,0);
  const ordered=ring.slice(first).concat(ring.slice(0,first));
  if(distance(ordered[0])>1.2||Math.hypot(ordered[7][0]-157.134,ordered[7][1]+64.075)>1.5)return;
  return ordered;
}

function insetWalls(ring){
  const faces=ring.map((a,i)=>{
    const b=ring[(i+1)%ring.length],n=normal(a,b),shift=i>=1&&i<=6?.92:.44;
    return {point:[a[0]+n[0]*shift,a[1]+n[1]*shift],line:[b[0]-a[0],b[1]-a[1]]};
  });
  return faces.map((now,i)=>{
    const previous=faces[(i+faces.length-1)%faces.length];
    const offset=[previous.point[0]-now.point[0],previous.point[1]-now.point[1]];
    const denominator=cross(now.line,previous.line);
    if(Math.abs(denominator)<1e-6)return now.point;
    const t=cross(offset,previous.line)/denominator;
    return [now.point[0]+t*now.line[0],now.point[1]+t*now.line[1]];
  });
}

function wallFrame(a,b,parts){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const tx=dx/length,tz=dz/length,nx=tz,nz=-tx,yaw=Math.atan2(-tz,tx);
  const at=(u,out)=>[a[0]+tx*u+nx*out,a[1]+tz*u+nz*out];
  function box(u,out,w,h,d,y,material){
    const [x,z]=at(u,out);
    parts.put(new THREE.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z),material);
  }
  return {length,at,box};
}

function shoji(f,u,w,floor,m){
  f.box(u,.06,w+.16,2.18,.13,floor+1.13,m.wood);
  f.box(u,.14,w,1.46,.04,floor+1.37,m.paper);
  for(let i=0;i<=8;i++)f.box(u+w*(i/8-.5),.18,i===4?.046:.019,1.46,.022,floor+1.37,m.wood);
  for(let i=0;i<=6;i++)f.box(u,.18,w,.025,.022,floor+.64+i*1.46/6,m.wood);
  for(const side of [-1,1])for(let k=1;k<=5;k++)f.box(u+side*w*(k/12),.151,.018,.39,.02,floor+.37,m.wood);
  f.box(u,.12,.90,.23,.055,floor+2.36,m.dark);
}

function glassBay(f,u,w,bottom,top,m){
  const h=top-bottom;
  f.box(u,.035,w+.12,h+.12,.08,(top+bottom)/2,m.wood);
  f.box(u,.085,w,h,.035,(top+bottom)/2,m.glass);
  f.box(u,.115,.05,h,.04,(top+bottom)/2,m.wood);
}

function facade(parts,ring,walls,i,datum,eaves,m,ground,colliders){
  const next=(i+1)%ring.length,a=walls[i],b=walls[next],f=wallFrame(a,b,parts);
  const toe=Math.min(datum,...[a,b,ring[i],ring[next],along(a,b,.5)].map(p=>ground(...p)))-.18;
  const outerA=vertex(ring[i],datum),outerB=vertex(ring[next],datum);
  const innerA=vertex(a,datum),innerB=vertex(b,datum);
  quad(parts,vertex(ring[i],toe),outerA,outerB,vertex(ring[next],toe),m.stone);
  quad(parts,outerA,innerA,innerB,outerB,m.wood);
  f.box(f.length/2,-.04,f.length,eaves-datum,.10,(datum+eaves)/2,m.wall);
  const count=Math.max(1,Math.round(f.length/2.35)),bay=f.length/count;
  const pondSide=i>=1&&i<=6,entry=i===12;
  for(let j=0;j<count;j++){
    const u=bay*(j+.5);
    if(entry&&j===Math.floor(count/2))shoji(f,u,Math.min(1.95,bay*.87),datum,m);
    else if(pondSide&&bay>1.1)glassBay(f,u,bay*.80,datum+.32,eaves-.36,m);
    else if((i===8||i===9||entry)&&bay>1.4){
      const width=bay*.59;
      f.box(u,.06,width,.63,.05,eaves-.78,m.dark);
      for(let k=0;k<=7;k++)f.box(u+width*(k/7-.5),.10,.038,.64,.045,eaves-.78,m.wood);
    }
  }
  for(let j=0;j<=count;j++)f.box(bay*j,.055,.10,eaves-datum,.105,(eaves+datum)/2,m.wood);
  f.box(f.length/2,.06,f.length,.10,.12,eaves-.14,m.wood);
  if(pondSide){
    const rail=wallFrame(ring[i],ring[next],parts),posts=Math.max(1,Math.ceil(rail.length/1.75));
    for(const y of [.42,.88])rail.box(rail.length/2,-.055,rail.length,.075,.096,datum+y,m.wood);
    for(let k=0;k<posts;k++)rail.box(rail.length*k/posts,-.055,.092,.95,.092,datum+.47,m.wood);
    // The covered north terrace is visible from the water. Match the
    // posts besides the gallery without crossing the mapped pond perimeter.
    for(let j=0;j<count;j++)rail.box((j+.5)*rail.length/count,-.20,.105,eaves-datum,.105,(eaves+datum)/2,m.wood);
  }
  const c=along(a,b,.5);
  colliders.push({type:'box',args:[c[0],c[1],f.length/2,.065,Math.atan2(a[1]-b[1],b[0]-a[0]),toe,eaves,'teichoan_perimeter']});
}

function lightRoof(parts,corners,eave,rise,m){
  // Two long, shallow hips meet the splayed west bay. Each leaf is closed
  // underneath so its deep shaded edge reads from both the lane and the pond.
  const [a,b,c,d]=corners.map(p=>vertex(p,eave));
  const edgeA=along(corners[0],corners[3],.5),edgeB=along(corners[1],corners[2],.5);
  const start=vertex(along(edgeA,edgeB,.13),eave+rise),end=vertex(along(edgeA,edgeB,.87),eave+rise);
  // Surveyed rings wind positively in XZ. Reverse that winding on the upper face.
  for(const face of [[a,start,end,b],[b,end,c],[c,end,start,d],[d,start,a]]){
    if(face.length===4)quad(parts,...face,m.roof);else parts.sheet(face.flat(),m.roof);
  }
  const soffit=p=>[p[0],p[1]-.105,p[2]];
  quad(parts,soffit(a),soffit(b),soffit(c),soffit(d),m.wood);
  for(const [left,right] of [[a,b],[b,c],[c,d],[d,a]])quad(parts,left,right,soffit(right),soffit(left),m.dark);
  parts.beam(start,end,.078,m.dark,.078,6);
}

export function buildTeichoan(root,features,surfaces,materials,colliders){
  const previous=root.getObjectByName(name);if(previous)return previous.userData;
  const result={builtIds:[],records:[]};
  const f=features.buildings.find(b=>b.id===id),library=materials.architecturalSurfaceLibrary;
  if(f?.points?.length!==15||f.tags?.name!=='啼鳥菴'||!library||!surfaces?.height)return result;
  const ring=measuredRing(f.points);if(!ring)return result;
  const walls=insetWalls(ring);
  const ground=surfaces.terrainHeight??surfaces.height;
  if(!ring.concat(walls).every(p=>Number.isFinite(ground(...p))))return result;
  const main=surfaces.height(...along(ring[12],ring[13],.45))+.08;
  const west=Math.min(main,surfaces.height(...ring[0])+.10);
  const east=THREE.MathUtils.clamp(surfaces.height(...along(ring[8],ring[10],.55))+.10,main,main+.65);
  if(![main,east,west].every(Number.isFinite))return result;
  const wall=library.get('plaster').clone();wall.color.set('#e6c99f');
  const roof=library.get('roof').clone();roof.color.set('#ad8c82');
  const m={wall,roof,wood:library.get('timber'),dark:materials.blackNemakiMat,glass:library.get('glazing'),
    stone:materials.entryStoneMat??materials.stoneMat,paper:materials.plasterMat};
  const group=new THREE.Group();group.name=name;group.userData.sourceFeature=id;
  const parts=staticParts(group),mainEave=main+3.04,westEave=west+2.70,eastEave=east+2.35;
  for(let i=0;i<ring.length;i++){
    const left=i<3,right=i>=6&&i<=9;
    facade(parts,ring,walls,i,left?west:right?east:main,left?westEave:right?eastEave:mainEave,m,ground,colliders);
  }
  // Reference indices are the three wings of this particular OSM polygon.
  // The main southern entry has the taller ridge; the veranda follows the
  // distinctive angled west portion of the plan. Roofs share their valleys.
  lightRoof(parts,[ring[1],ring[2],ring[4],along(ring[13],ring[0],.55)],westEave,.88,m);
  lightRoof(parts,[ring[0],ring[5],ring[11],ring[13]],mainEave,1.20,m);
  lightRoof(parts,[along(ring[5],ring[6],.7),ring[7],ring[8],ring[10]],eastEave,.71,m);
  const stats=parts.flush();result.builtIds.push(id);
  result.records.push({id,...stats,entrance:along(ring[12],ring[13],.5),floors:[west,main,east]});
  Object.assign(group.userData,result);root.add(group);return group.userData;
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
