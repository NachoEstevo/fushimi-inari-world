import * as THREE from 'three/webgpu';
import {normalViewGeometry} from 'three/tsl';
import {insideRing} from './forest-floor.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {inWater,nearPath} from './kyoto-shosei-access.mjs';

function sequence(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const pick=(array,rand)=>array[Math.floor(rand()*array.length)];
const pine=[0x548060,0x728c66,0x546d58,0x4b785d],maple=[0x84a259,0x739459,0x659456,0x9bab62,0x80a26c];

// Map the surveyed trees first. Supplement the perimeter and both
// islands in groups, leaving the open meadow and framed views clear.
export function planting(plan){
 const rand=sequence(104742),tall=[],clipped=[],rock=[];
 const available=(x,z,pad)=>insideRing(x,z,plan.garden)&&!inWater(plan,x,z)&&!nearPath(plan,x,z,pad)
  &&!plan.buildings.some(w=>insideRing(x,z,w.points));
 const plant=(x,z,r,evergreen=false,known=false)=>{
  if(!available(x,z,known?.2:.64))return;
  if(!known&&tall.some(t=>(t.x-x)**2+(t.z-z)**2<((t.r+r)*.56)**2))return;
  const hue=pick(evergreen?pine:maple,rand);
  const h=Math.max(6.86,r*(1.94+rand()*.56));
  tall.push({x,z,r,h,hue,yaw:rand()*6.28,pine:evergreen});
 };
 for(const {x,z} of plan.trees)plant(x,z,3.45+rand()*1.46,rand()<.29,true);
 for(let i=0;i<50;i++)plant(-944+rand()*151,-2789+rand()*40,2.9+rand()*2.6,rand()<.36);
 for(let z=-2773;z< -2601;z+=6.6)plant(-784.79-rand()*3.04,z,4.07+rand()*1.67,rand()<.44);
 for(let i=0;i<36;i++)plant(-948+rand()*151,-2600-rand()*31,3.5+rand()*2,rand()<.59);
 for(let i=0;i<25;i++)plant(-948+rand()*35,-2684+rand()*76,2.47+rand()*1.92,rand()<.42);
 for(let i=0;i<24;i++)plant(-858+rand()*59,-2747+rand()*52,2.6+rand()*2.19,rand()<.55);
 for(const [x,z,r,evergreen] of [
  [-852,-2691,3.48,true],[-852,-2678,3.04],[-863,-2661,4,true],[-873,-2643,3.13],
  [-836,-2672,2.4,true],[-833.51,-2685.37,2.87],[-825,-2684,3.61,true],[-812,-2691,3.57],
  [-804,-2684,3.18,true],[-813,-2666,3.12,true],[-805,-2677,2.38],[-821,-2668,2.91],
  [-828,-2673,3.87],[-819,-2687,3.05],[-810,-2683,2.2],[-796,-2699,3.18,true],
  [-798,-2705,4.18],[-840,-2713,4.27],[-876,-2694,3.48],[-864,-2716,3.64,true],
  [-832,-2632,4.07],[-826,-2648,2.28,true],[-821,-2644,3.38],[-824,-2636,2.75],
  [-839,-2617,4.77,true],[-837,-2627,2.82,true],[-834,-2612,2.34],[-829,-2619,3.83],
  [-877,-2691,2.81],[-884,-2712,3.42],[-883,-2667,3.18,true],[-897,-2733,3.25],
  [-866,-2706,4.36],[-875,-2719,4.1],[-874,-2697,4.21],[-864,-2696,4.24,true]
 ])plant(x,z,r,evergreen);
 function shrub(x,z,r){
  if(!available(x,z,r))return;
  clipped.push({x,z,r,h:r*(.55+rand()*.45),hue:pick(maple,rand),yaw:rand()*6.28});
 }
 for(const t of tall)if(rand()<.67)shrub(t.x+rand()*2.72-1.36,t.z+rand()*2.79-1.38,.83+rand()*.93);
 for(const ring of [plan.pond.outer,...plan.pond.inner,...plan.pools]){
  for(let j=1;j<ring.length;j++){
   const [x,z]=ring[j-1],[u,v]=ring[j];
   const n=Math.floor(Math.hypot(u-x,v-z)/2.38+rand());
   for(let i=0;i<n;i++){
    const t=(i+.29+rand()*.41)/n,a=x+t*(u-x),b=z+t*(v-z);
    if(nearPath(plan,a,b,.49))continue;
    const size=.41+rand()*.73,r=nearPath(plan,a,b,size+.14)?.39:size;
    rock.push({x:a,z:b,r,h:r*(.59+rand()*.65),hue:pick([0xb8b2a7,0xa59f98,0xc9bda5,0x9ba997],rand),yaw:rand()*6.28});
    if(rand()<.74)shrub(a+rand()*3-1.5,b+rand()*3-1.5,.73+rand()*1.03);
   }
  }
 }
 return {tall,clipped,rock};
}

// The cutout tapers on all four sides. Lobes give each spray its own
// uneven silhouette even when lower mips close gaps between leaves.
function leafTexture(){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');if(!c)return null;
 const rand=sequence(379074);
 c.fillStyle='white';c.fillRect(0,208,50,48);
 for(let i=0;i<56;i++){
  const t=2.4*i,r=Math.sqrt(i/56)*(.84+.106*Math.sin(6*t));
  const x=128+99*r*Math.cos(t),y=97+62*r*Math.sin(t);
  c.fillStyle=pick(['#a7ad96','#b7c1ae','#adb59f'],rand);
  c.beginPath();c.ellipse(x,y,23-12*r,21-11*r,t,0,6.29);c.fill();
  for(let j=0;j<32;j++){
   const a=j*2.4,d=Math.sqrt(rand()),u=x+d*19*Math.cos(a),v=y+d*17*Math.sin(a);
   c.fillStyle=pick(['#eef3df','#fffceb','#b9c6a6','#e4efd6','#cad7ba'],rand);
   c.beginPath();c.ellipse(u,v,3+rand()*5,2.1+rand()*1.3,a*.79,0,6.29);c.fill();
  }
 }
 c.fillStyle='#cfcbc0';c.fillRect(60,206,92,50);
 for(let i=0;i<570;i++){
  c.fillStyle=pick(['#756f664b','#fbfcf582','#555b4149','#e9e6cf5e'],rand);
  c.fillRect(60+rand()*89,206+rand()*50,1+rand()*4,1+rand()*3);
 }
 for(let i=0;i<52;i++){
  const x=195+rand()*24,s=rand()-.5,u=206+s*89,y=208+rand()*21+Math.abs(s)*26;
  c.beginPath();c.moveTo(x,255);c.quadraticCurveTo(x,229,u,y);
  c.quadraticCurveTo(x+5,230,x+3,255);c.closePath();
  c.fillStyle=pick(['#ecf5c1','#eef2cb','#dadbaa','#b5cb8b'],rand);c.fill();
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Shōsei-en · splayed leaves';map.colorSpace=THREE.SRGBColorSpace;
 return map;
}

const uv={paper:[.09,.094,.09,.094],leaf:[.004,.25,.997,.997],stone:[.26,.012,.568,.18],reed:[.615,.005,.996,.197]};
const tau=Math.PI*2;

function crown(p,clusters,x,y,z,w,h){
 clusters.push({first:p.vertexCount,x,y,z,w,h});
 for(const s of [-1,1]){
  const a=y+h*s*.19;
  p.quad([x-w,a,z-w],[x+w,a-h*.4*s,z-w],[x+w,a+h*.37*s,z+w],[x-w,a,z+w],
   s>0?'#819c5f':'#75925b','leaf',.61,.91);
 }
 for(let i=0;i<7;i++){
  const t=i*tau/7+1.9*y,c=Math.cos(t),s=Math.sin(t),u=.61+.097*Math.sin(t*3);
  const point=(r,j,k)=>[x+w*(c*r-s*j),y+h*k,z+w*(s*r+c*j)];
  const lift=.24*Math.cos(t*2);
  p.quad(point(u+.21,.94,-1.13),point(u+.21,-1,-.95),point(u-.38,-.92,1.49+lift),point(u-.29,.98,1.49-lift),
   '#82a566','leaf',.46,1.17);
 }
}

// Light each cloud as a soft mass rather than a set of flat cards.
// Both sides use the same vertex normals, including the cutout edges.
function leafNormals(geometry,clusters){
 const {position,normal}=geometry.attributes;
 const v=new THREE.Vector3();
 for(const {first,x,y,z,w,h} of clusters){
  for(let i=first;i<first+9*4;i++){
   v.fromBufferAttribute(position,i);
   v.set((v.x-x)/w,1.64+(v.y-y)/h,(v.z-z)/w).normalize();
   normal.setXYZ(i,v.x,v.y,v.z);
  }
 }
}

function tree(p,clusters,evergreen){
 const trunk='#634d35';
 p.beam([0,-.03,0],[.054,.53,.023],.076,trunk,5);
 p.beam([.054,.53,.023],[-.045,.887,-.061],.033,trunk);
 for(let i=0;i<4;i++){
  const a=i*2.4+.43,s=.56-.05*i,y=.41+i*.118;
  const x=Math.sin(a)*s,z=Math.cos(a)*s;
  p.beam([0,y-.07,0],[x,y+.11,z],.024,trunk,3);
  crown(p,clusters,x,y+.12,z,evergreen?.66:.76,evergreen?.134:.178);
 }
 crown(p,clusters,-.045,.916,-.061,.68,evergreen?.14:.214);
}

// Water-worn stones have a long shoulder and a shallow sloping cap.
function stone(p){
 const foot=[[1,-.08,.19],[.16,-.08,.89],[-.96,-.05,.52],[-.68,-.03,-.87],[.58,-.05,-.75]];
 const cap=[[.61,.52,.3],[.19,.61,.56],[-.6,.78,.37],[-.48,.64,-.52],[.59,.43,-.39]];
 for(let i=0;i<5;i++){
  const j=(i+1)%5;
  p.quad(foot[j],foot[i],cap[i],cap[j],i===2?'#babfa2':'#d3cfc3','stone',.49,1.09);
  p.tri(cap[i],[-.16,.74,.09],cap[j],i===3?'#abb480':'#e2dfcb','stone',
   {x:-.65,z:-.58,size:1.35,depth:1.23});
 }
 p.quad([-.91,.06,-.51],[-.91,.06,.63],[-.96,1.22,.62],[-.99,1.19,-.52],'#b9c76c','reed',.45,1.28);
 p.quad([-1.28,.11,.25],[-.21,.11,.37],[-.23,1.01,.21],[-1.39,1.12,.17],'#b8d784','reed',.41,1.25);
}

// A single prototype and matrix array per species, with position,
// nonuniform scale and a tint per plant. No animation or shadow pass.
export function groveMaterial(){
 const material=new THREE.MeshLambertNodeMaterial({map:leafTexture(),vertexColors:true,alphaTest:.44,side:THREE.DoubleSide});
 material.normalNode=normalViewGeometry;
 return material;
}

export function plantGroup(root,kind,trees,grade,material){
 const p=railParts(uv),clusters=[];
 if(kind==='stones')stone(p);
 else if(kind==='azaleas')crown(p,clusters,0,.34,0,1,.73);
 else tree(p,clusters,kind==='pine');
 const source=p.flush(new THREE.Group(),material,'prototype',true);
 leafNormals(source.geometry,clusters);
 const batch=new THREE.InstancedMesh(source.geometry,material,trees.length);
 const transform=new THREE.Object3D(),tint=new THREE.Color(),base=new THREE.Color(0x77945b);
 for(let i=0;i<trees.length;i++){
  const {x,z,r,h,yaw,hue}=trees[i];
  transform.position.set(x,grade(x,z)-(kind==='stones'?.26:.062),z);
  transform.rotation.y=yaw;
  transform.scale.set(r,h,r*(.71+.27*(i%5)/4));
  transform.updateMatrix();
  batch.setMatrixAt(i,transform.matrix);
  tint.set(hue);
  if(kind!=='stones')tint.setRGB(tint.r/base.r,tint.g/base.g,tint.b/base.b);
  batch.setColorAt(i,tint);
 }
 batch.name='Shōsei-en · '+kind;batch.matrixAutoUpdate=false;
 batch.computeBoundingSphere();root.add(batch);
 return batch;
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
