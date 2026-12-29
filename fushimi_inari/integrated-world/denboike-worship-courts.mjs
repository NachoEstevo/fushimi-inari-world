import * as THREE from 'three';
import {curvedLintel,shide,staticParts} from './mountain-landmarks-geometry.mjs';
import {appendDenboikeHeadquarters} from './denboike-headquarters.mjs';
import {appendDenboikeOfferings} from './denboike-offerings.mjs';
import {addDenboikeRitual,tsukihiShelf} from './denboike-rituals.mjs';
import {textureStreaming} from './texture-streaming.mjs?v=repair-20261025b';

// The survey map and dated site photographs distinguish the two approaches.
// OSM records the southern pavilion as building=yes with no measured height.
// Roof pitch, post sections and individual stones are inferred from the pictures.
const SOURCE='https://hayabusa8823.hatenablog.com/entry/2020/12/31/160039';
const COURTS=[
  {kind:'daiyashiro',building:'way/626342297',path:'way/439990445',area:[3,5]},
  {kind:'tsukihi',building:'way/626177617',path:'way/626342296',area:[36,48]}
];
const NAME='Denboike worship courts';

function layout(building,path,area,ground){
  const ring=building?.points?.slice(0,-1),lane=path?.points;
  if(ring?.length!==4||!lane?.length||!ring.every(p=>p.every(Number.isFinite)))return null;
  const magnitude=Math.abs(ring.reduce((a,p,i)=>{
    const q=ring[(i+1)%ring.length];return a+p[0]*q[2]-q[0]*p[2];
  },0))/2;
  if(magnitude<area[0]||magnitude>area[1])return null;
  const x=ring.reduce((s,p)=>s+p[0],0)/4,z=ring.reduce((s,p)=>s+p[2],0)/4;
  const ends=[lane[0],lane.at(-1)].sort((a,b)=>Math.hypot(a[0]-x,a[2]-z)-Math.hypot(b[0]-x,b[2]-z));
  if(Math.hypot(ends[0][0]-x,ends[0][2]-z)>6.5)return null;
  const yaw=Math.atan2(ends[1][0]-ends[0][0],ends[1][2]-ends[0][2]),s=Math.sin(yaw),c=Math.cos(yaw);
  const world=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const grade=(u,v)=>ground(...world(u,v));
  if(!ring.every(p=>Number.isFinite(ground(p[0],p[2])))||
     ![-3.2,0,3.2].every(u=>[-4,0,6].every(v=>Number.isFinite(grade(u,v)))))return null;
  const along=(ends[0][0]-x)*s+(ends[0][2]-z)*c;
  const across=(ends[0][0]-x)*c-(ends[0][2]-z)*s;
  return {x,z,yaw,world,grade,along,across,endpoint:ends[0]};
}

// Both builders use the same surveyed end, axis and altar frame. The
// approaches enter the floor query before the shrine fixtures are added.
export function denboikeSites(features,ground){
  const sites=[];
  for(const spec of COURTS){
    const building=features.buildings.find(b=>b.id===spec.building),path=features.paths.find(p=>p.id===spec.path);
    const site=layout(building,path,spec.area,ground);
    if(site)sites.push({...site,...spec});
  }
  return sites;
}

function inscription(p,atlas,slot,w,h,x,y,z){
  const plane=new THREE.PlaneGeometry(w,h),uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(slot+.02+.96*uv.getX(i))/4,.01+.98*uv.getY(i));
  p.put(plane.translate(x,y,z),atlas,false);
}

// The southern gate has a curved cap. The adjacent Tsukihi gate is a
// straight cylindrical shinmei lintel with rope and folded paper below it.
function stoneGate(p,site,z,half,h,m,colliders,curved){
  const top=Math.max(site.grade(-half,z),site.grade(half,z))+h;
  for(const side of [-1,1]){
    const x=side*half,y=site.grade(x,z),r=curved?.145:.12;
    p.beam([x,y-.085,z],[x,top,z],r,m.stone,r*.83,12);
    p.beam([x,y-.055,z],[x,y+.18,z],r*1.45,m.stone,r*1.25,10);
    colliders.push({type:'cylinder',args:[...site.world(x,z),r*1.25,y-.085,top,'denboike_gate']});
  }
  const w=half*2+.85;
  if(curved){
    curvedLintel(p,w,.17,.26,0,top,z,m.stone,.12);
    curvedLintel(p,w-.14,.105,.215,0,top-.115,z,m.stone,.10);
    p.box(.18,.41,.15,0,top-.32,z,m.stone);
  }else{
    p.beam([-w/2,top,z],[w/2,top,z],.115,m.stone,.115,14);
    for(let i=0;i<4;i++){
      const x0=-half+i*half/2,x1=x0+half/2,y=x=>top-.54-.12*(1-(x/half)**2);
      p.beam([x0,y(x0),z],[x1,y(x1),z],.024,m.rope,.024,7);
      shide(p,(x0+x1)/2,y((x0+x1)/2),z,.4,m.paper);
    }
  }
  p.box(w-.19,.13,.14,0,top-.50,z,m.stone);
}

function stone(p,x,y,z,width,height,depth,seed,mat){
  // Slab-like irregular section with a flatter inscription face and a weathered,
  // asymmetrical shoulder. The rings taper rather than converging to a point.
  const outline=[[-.40,.48],[.29,.50],[.48,.29],[.46,-.33],[.19,-.50],[-.30,-.45],[-.50,-.19]];
  const rings=[[0,.90],[.13,1],[.68,.91],[.87,.78],[1,.32]].map(([v,k],n)=>
    outline.map(([a,b],i)=>[x+(a*k+.037*Math.sin(seed+2*v))*width,
      y+height*(v+(n>1?.045*Math.sin(i*1.68+seed+n*.41):0)),z+b*k*depth]));
  const faces=[];
  for(let j=1;j<rings.length;j++)for(let i=0;i<outline.length;i++){
    const n=(i+1)%outline.length,a=rings[j-1][i],b=rings[j-1][n],c=rings[j][n],d=rings[j][i];
    faces.push(...a,...b,...d,...b,...c,...d);
  }
  const cap=rings.at(-1);
  for(let i=1;i<cap.length-1;i++)faces.push(...cap[0],...cap[i],...cap[i+1]);
  const g=p.sheet(faces,mat);
  if(mat.vertexColors){
    const pos=g.attributes.position,colors=new Uint8Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const v=(pos.getY(i)-y)/height;
      const moss=.09*(1-v)*(.5+.5*Math.sin(seed*3.4+pos.getX(i)*4.2+pos.getZ(i)*2.9));
      const grain=.49+.37*Math.min(1,v*1.4)+.076*Math.sin(seed+pos.getX(i)*9);
      colors.set([(grain-moss)*255,grain*255,(grain-.032-moss)*255],i*3);
    }
    g.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
  }
}

// Individual shimenawa fringe catches the silhouette on the weathered stones.
// The tiny folds are opaque triangles, all in one straw batch.
function stoneBinding(p,x,y,z,w,h,d,m){
  const front=z+d*.50,level=y+h*.66,faces=[];
  for(let i=0;i<6;i++){
    const u=(i/5-.51)*w*.76,t=1-Math.abs(i/2.5-1),yy=level-.032*t;
    faces.push(x+u-.009,yy,front,x+u+.009,yy,front,x+u-w*.06,yy-h*(.17+.16*t),front+.010);
  }
  const a=[x-w*.36,level,front-.018],b=[x,level-.035,front+.008],c=[x+w*.34,level,front-.017];
  for(const [l,r]of [[a,b],[b,c]])faces.push(...l,...r,r[0],r[1]-.017,r[2],...l,r[0],r[1]-.017,r[2],l[0],l[1]-.017,l[2]);
  p.sheet(faces,m);
}

function southernPavilion(p,site,m,colliders){
  const roofBase=Math.max(...[-.80,.80].flatMap(x=>[-.69,.69].map(z=>site.grade(x,z))))+1.96;
  for(const x of [-.80,.80])for(const z of [-.69,.69]){
    const y=site.grade(x,z);
    p.box(.25,.15,.25,x,y+.02,z,m.stone);
    p.box(.143,roofBase-y-.085,.143,x,(y+.085+roofBase)/2,z,m.red);
    colliders.push({type:'cylinder',args:[...site.world(x,z),.103,y-.05,roofBase,'denboike_pavilion_post']});
  }
  for(const x of [-.8,.8])p.box(.15,.14,1.82,x,roofBase-.025,0,m.red);
  for(const z of [-.69,.69])p.box(1.98,.14,.15,0,roofBase-.025,z,m.red);
  // The sloping copper-coloured sheet stands off the rafters; both gable ends
  // remain open, as do all four sides of this little worship shelter.
  const hw=1.28,hd=1.24,peak=roofBase+.57;
  const height=t=>peak-.83*t+.20*t*t;
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5,xa=side*hw*a,xb=side*hw*b;
      const ya=height(a),yb=height(b);
      const geometry=new THREE.BoxGeometry(Math.hypot(xb-xa,yb-ya)+.004,.052,hd*2);
      geometry.rotateZ(Math.atan2(yb-ya,xb-xa));
      p.put(geometry.translate((xa+xb)/2,(ya+yb)/2,0),m.sheetMetal);
      for(const z of [-hd+.02,hd-.02]){
        const fascia=new THREE.BoxGeometry(Math.hypot(xb-xa,yb-ya)+.004,.118,.084);
        fascia.rotateZ(Math.atan2(yb-ya,xb-xa));p.put(fascia.translate((xa+xb)/2,(ya+yb)/2-.056,z),m.fascia);
      }
      if(i>0)p.beam([xa,ya+.032,-hd],[xa,ya+.032,hd],.012,m.sheetMetal,.012,5);
    }
    for(const z of [-.97,-.48,0,.48,.97])p.beam([0,peak-.082,z],[side*hw,height(1)-.075,z],.046,m.red,.046,4);
    for(const z of [-.69,.69]){
      p.beam([side*.8,roofBase-.33,z],[side*.49,roofBase-.015,z],.050,m.red,.050,4);
      p.beam([side*.8,roofBase-.27,z],[side*.8,roofBase-.015,z+Math.sign(z)*.29],.048,m.red,.048,4);
    }
  }
  p.box(.112,.102,hd*2+.13,0,peak+.048,0,m.sheetMetal);
  // Each cross-gable has a lower, flat tie beneath the open rafters.
  for(const z of [-1.04,1.04])p.box(1.87,.093,.083,0,roofBase+.064,z,m.red);
  for(const [i,x] of [-.43,0,.43].entries()){
    const h=i===1?.47:.35,w=i===1?.24:.19,y=roofBase+.03;
    p.box(w,h,.035,x,y,.77,m.wood);
    inscription(p,m.atlas,i,w-.01,h-.01,x,y,.789);
  }
  // Keep the cord under the front tie, clear of the newly open central walk.
  const cordY=roofBase-.142;
  p.beam([-.626,cordY,.62],[-.626,cordY-1,.62],.023,m.rope,.032,7);
  p.put(new THREE.SphereGeometry(.071,10,6).translate(-.626,cordY,.62),m.wood);
  p.beam([-.626,cordY-1,.62],[-.626,cordY-1.125,.62],.037,m.rope,.064,7);
  p.beam([-.626,cordY-.979,.62],[-.626,cordY-1.024,.62],.041,m.red,.044,7,true);
  const top=site.grade(0,-2.15)+.42;
  const bottom=Math.min(...[-1.29,1.29].flatMap(x=>[-2.82,-1.51].map(z=>site.grade(x,z))))-.09;
  p.box(2.58,top-bottom,1.31,0,(top+bottom)/2,-2.165,m.stone);
  // The 2022 restoration photo shows a raised fieldstone mound, with crowded
  // rows of bound stones rising behind the small torii and its granite stairs.
  const rearCorners=[-1.66,1.66].flatMap(x=>[-4.91,-2.55].map(z=>site.grade(x,z)));
  const toe=Math.min(bottom,...rearCorners)-.075;
  p.box(3.32,top+.55-toe,2.36,0,(top+.55+toe)/2,-3.73,m.stone);
  p.box(3.16,.27,1.11,0,top+.685,-4.18,m.stone);
  for(let i=0;i<7;i++){
    const x=-1.44+i*.47;
    stone(p,x,toe,-2.60,.56,top+.47-toe,.38,11+i,m.worn);
  }
  for(let row=0;row<3;row++){
    const count=row===2?5:6;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*(row===2?.62:.505),z=-3.0-row*.65+.065*Math.sin(i*2.3+row);
      const y=row===2?top+.82:top+.55,h=row===2&&i===2?1.51:.48+.18*row+.27*(.5+.5*Math.cos(i*2.13+row));
      const w=.37+.105*row+.055*Math.sin(i*.78+row),d=.44+.055*row;
      stone(p,x,y,z,w,h,d,i*3+row,m.worn);stoneBinding(p,x,y,z,w,h,d,m.rope);
    }
  }
  for(let i=0;i<3;i++){
    const y=top-.21+i*.13;
    p.box(.89,.14,.28,0,y+.07,-1.64-i*.24,m.stone);
  }
  const gateY=top+.12;
  for(const side of [-1,1]){
    p.beam([side*.50,gateY,-2.15],[side*.46,gateY+1.68,-2.15],.058,m.red,.051,9);
    p.beam([side*.50,gateY,-2.15],[side*.495,gateY+.20,-2.15],.066,m.wood,.061,9);
  }
  p.box(1.25,.079,.098,0,gateY+1.37,-2.15,m.red);
  p.box(1.41,.09,.14,0,gateY+1.67,-2.15,m.red);
  curvedLintel(p,1.48,.046,.17,0,gateY+1.74,-2.15,m.wood,.036);
  appendDenboikeOfferings(p,top,m);
  colliders.push({type:'box',args:[...site.world(0,-3.21),1.66,1.70,site.yaw,toe,top+2.34,'denboike_southern_altar']});
  stoneGate(p,site,5.65,1.42,2.91,m,colliders,true);
  return top;
}

function tsukihiAltar(p,site,m,colliders){
  // Low fieldstone base, paired candle niches, and the rope around the rounded
  // back stone can all be seen in the separate Okagezuka photograph.
  const z=-2.0,edge=[-1.5,1.5].flatMap(x=>[-.72,.72].map(v=>site.grade(x,z+v)));
  const top=Math.max(...edge)+.28,bottom=Math.min(...edge)-.06;
  p.box(2.93,top-bottom,1.40,0,(top+bottom)/2,z,m.stone);
  for(let i=0;i<7;i++)stone(p,-1.22+i*.406,top-.23,z+.60,.50,.25+.04*(i%3),.30,i*.45,m.stone);
  stone(p,0,top,z,1.29,1.64,.54,2,m.worn);
  p.beam([-.47,top+1.27,z+.19],[0,top+1.22,z+.31],.018,m.rope,.018,6);
  p.beam([0,top+1.22,z+.31],[.50,top+1.25,z+.19],.018,m.rope,.018,6);
  for(const x of [-.39,.38])shide(p,x,top+1.23,z+.27,.64,m.paper);
  for(const x of [-.98,.98]){
    p.box(.44,.07,.32,x,top+tsukihiShelf-.035,z+.14,m.stone);
    for(const side of [-1,1])p.box(.075,.58,.30,x+side*.156,top+.29,z+.14,m.stone);
    p.box(.32,.25,.045,x,top+.40,z+.02,m.roof);
    const cap=new THREE.CylinderGeometry(.22,.37,.13,4).rotateY(Math.PI/4).scale(1,1,.8);
    p.put(cap.translate(x,top+.64,z+.14),m.stone);
  }
  colliders.push({type:'box',args:[...site.world(0,z),1.47,.72,site.yaw,bottom,top+1.65,'denboike_tsukihi_altar']});
  stoneGate(p,site,3.6,.99,2.26,m,colliders,false);
  const sx=-1.66,sz=3.65,y=site.grade(sx,sz);
  p.box(.47,.16,.41,sx,y+.045,sz,m.stone);
  p.box(.29,1.24,.245,sx,y+.73,sz,m.stone);
  inscription(p,m.atlas,3,.276,1.21,sx,y+.73,sz+.124);
  colliders.push({type:'cylinder',args:[...site.world(sx,sz),.19,y-.03,y+1.35,'denboike_name_stone']});
  return top;
}

export function buildDenboikeWorshipCourts(root,features,materials,ground,colliders,targets){
  const existing=root.getObjectByName(NAME);
  if(existing)return {group:existing,...existing.userData};
  const group=new THREE.Group();group.name=NAME;
  const builtIds=[],stats={triangles:0,batches:0};
  let palette;
  for(const site of denboikeSites(features,ground)){
    if(!palette){
      const map=textureStreaming.load(new URL('../assets/textures/denboike-nameboards-v1.webp',import.meta.url).href);
      map.colorSpace=THREE.SRGBColorSpace;
      palette={
        atlas:new THREE.MeshStandardMaterial({map,roughness:.93}),
        red:materials.vermilionMat,stone:materials.entryStoneMat??materials.stoneMat,
        paper:new THREE.MeshStandardMaterial({color:0xe8e5da,roughness:.96,side:THREE.DoubleSide}),
        roof:materials.roofMat,wood:materials.blackNemakiMat,
        rope:new THREE.MeshStandardMaterial({color:0xb9a179,roughness:1,side:THREE.DoubleSide}),
        sheetMetal:new THREE.MeshStandardMaterial({color:0x806660,roughness:.77,metalness:.1}),
        fascia:new THREE.MeshStandardMaterial({color:0xb7aa95,roughness:.94}),
      };
      palette.worn=palette.stone.clone();
      palette.worn.color.set(0xaeaa98);palette.worn.vertexColors=true;palette.worn.roughness=.99;
    }
    const local=new THREE.Group();local.name=site.kind;local.position.set(site.x,0,site.z);local.rotation.y=site.yaw;
    const p=staticParts(local);
    const build=site.kind==='daiyashiro'?southernPavilion:tsukihiAltar;
    const top=build(p,site,palette,colliders);
    const totals=p.flush();
    if(targets){
      totals.triangles+=addDenboikeRitual(local,site,top,materials,targets);
      totals.batches++;
    }
    for(const mesh of local.children)mesh.castShadow=false;
    stats.triangles+=totals.triangles;stats.batches+=totals.batches;
    group.add(local);builtIds.push(site.building);
  }
  const headquarters=appendDenboikeHeadquarters(group,features,ground,materials,colliders);
  if(headquarters){
    builtIds.push(...headquarters.builtIds);
    stats.triangles+=headquarters.stats.triangles;stats.batches+=headquarters.stats.batches;
  }
  group.userData={builtIds,stats,source:SOURCE};
  if(builtIds.length)root.add(group);
  return {group,builtIds,stats};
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
