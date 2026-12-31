import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';
import {zenUV} from './kyoto-kenninji-finish.mjs';
import {position,local,tilt} from './kyoto-kenninji-access.mjs';
import {cappedWall} from './kyoto-kenninji-timber.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';

const groups=[
 [-18.602,-19.72,4.204,2.096],[-12.443,-17.965,2.824,1.49],
 [-5.573,-15.982,3.072,1.277],[4.525,-17.382,3.332,1.704]
];
const small=[20.364,-45.393,1.637,1.64];
const plots=[
 [-26.723,10.72,-23.977,-12.777,39.673,0,0,512,217,groups],
 [14.237,25.494,-49.307,-42.179,39.81,0,218,193,129,[small]]
];

// Draw the combed lines and concentric furrows once. They share a
// single mipmapped sheet and follow the stone groups at both scales.
function sandSheet(layout,trees){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=512;canvas.height=352;
 const c=canvas.getContext('2d');
 if(!c)return;
 for(const [a,b,t,f,,x,y,w,h,isles] of layout){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  c.fillStyle='#d1cdbf';c.fillRect(0,0,w,h);
  const sx=w/(b-a),sz=h/(f-t);
  function line(start,end,ellipse=false){
   for(const [offset,ink] of [[1.12,'#fffdf6'],[0,'#9d9a8e']]){
    c.beginPath();c.strokeStyle=ink;c.lineWidth=.91;
    if(ellipse)c.ellipse(start[0],start[1],end[0]+offset,end[1]+offset,0,0,2*Math.PI);
    else{c.moveTo(0,start+offset);c.lineTo(w,end+offset);}
    c.stroke();
   }
  }
  for(let j=0;j<h;j+=2.929)line(j,j+.14);
  for(const [u,v,r,d] of isles){
   const center=[(u-a)*sx,(v-t)*sz];
   // Remove the straight rake lines in the lee of each island.
   c.fillStyle='#d1cdbf';c.beginPath();
   c.ellipse(...center,r*sx+17.2,d*sz+17.2,0,0,2*Math.PI);c.fill();
   for(let i=6;i>=0;i--)line(center,[r*sx+i*2.86,d*sz+i*2.86],true);
   const radius=1.528*r*sx,q=c.createRadialGradient(...center,0,...center,radius);
   q.addColorStop(0,'#302b26da');q.addColorStop(.59,'#4d4b346b');q.addColorStop(1,'#34312000');
   c.save();c.translate(0,center[1]);c.scale(1,d/r);c.translate(0,-center[1]);
   c.fillStyle=q;c.fillRect(0,-h,w,h*3);c.restore();
  }
  for(const [u,v,r,h] of trees){
   if(u<a||u>b||v<t||v>f)continue;
   const x=(u-a)*sx,y=(v-t)*sz;
   for(let j=0;j<9;j++){
    const k=j===0?-.2:.218+.517*Math.sin(j*1.79+u);
    const i=x+(j===0?0:h*.512+k*r)*sx,l=y+(j===0?0:-h*.28+Math.sin(j*2.39996)*r*.643)*sz;
    const size=(j?1.112:.384)*r*sx;
    const shade=c.createRadialGradient(i,l,0,i,l,size);
    shade.addColorStop(0,j?'#312c252a':'#211e1b9b');shade.addColorStop(1,'#36312700');
    c.fillStyle=shade;c.fillRect(i-size,l-size,2*size,2*size);
   }
  }
  let seed=21968;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<w*h/7;i++){
   c.fillStyle=i%4?'#fafafc61':'#45362e51';c.fillRect(random()*w,random()*h,.773,.746);
  }
  for(const edge of [0,w]){
   const grad=c.createLinearGradient(edge,0,w*.5,0);
   grad.addColorStop(0,'#3d392ba9');grad.addColorStop(.39,'#362a1900');
   c.fillStyle=grad;c.fillRect(0,0,w,h);
  }
  const dark=c.createLinearGradient(0,0,0,h);
  dark.addColorStop(0,'#292724c9');dark.addColorStop(.218,'#40392000');
  dark.addColorStop(.776,'#40392000');dark.addColorStop(1,'#3a33289d');
  c.fillStyle=dark;c.fillRect(0,0,w,h);
  c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Kennin-ji · raked gravel';map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function dryGarden(root,layout=plots,trees=courtyardPlantings,origin=[93.414,0,-3738.331,tilt]){
 const uv={};
 for(const [i,[,,,,,x,y,w,h]]of layout.entries())uv[i]=[(x+1)/512,1-(y+h-1)/352,(x+w-1)/512,1-(y+1)/352];
 const sheet=sandSheet(layout,trees),parts=railParts(uv);
 const p=frame(parts,...origin);
 for(const [i,[a,b,c,d,y]]of layout.entries()){
  p.quad([a,y,d],[b,y,d],[b,y,c],[a,y,c],'#fffaef',i,1);
 }
 const material=new THREE.MeshLambertMaterial({map:sheet??null,color:sheet?'#fffaff':'#d6d2c6',side:THREE.DoubleSide});
 const mesh=parts.flush(root,material,'Kyoto · Combed white sand');
 mesh.matrixAutoUpdate=mesh.castShadow=false;
 return {mesh,setLight(value){material.emissive.setRGB(.105*value,.068*value,.033*value);},
  dispose(){material.dispose();sheet?.dispose();}};
}

function island(p,x,y,z,r,d,seed,circle=false){
 const n=circle?24:17;
 function point(i,k,h){
  const a=2*Math.PI*i/n;
  const spread=circle?1:1+.149*Math.cos(3*a+seed)+.11*Math.sin(5*a+seed)+.063*Math.sin(8*a-seed);
  return [x+Math.cos(a)*r*spread*k,y+h*(1+.157*Math.cos(a*3+seed)),z+Math.sin(a)*d*spread*k];
 }
 const top=circle?.191:.336;
 for(let i=0;i<n;i++){
  const edge=point(i,1,.016),next=point(i+1,1,.016);
  const a=point(i,.839,top*.411),b=point(i+1,.839,top*.411);
  const u=point(i,.516,top*.891),v=point(i+1,.516,top*.891);
  p.quad(edge,next,b,a,'#bac071','moss',.61,1);
  p.quad(a,b,v,u,'#c4ce79','moss',.971,1);
  p.tri(u,[x,y+top,z],v,'#c4cc73','moss');
  if(circle)p.beam(point(i,1,.044),point(i+1,1,.044),.065,'#79715e');
 }
}

// Contact shadows under the boulders and maples follow the raised ground.
const contact=[
 ...groups.map(([x,z,r,d])=>[x,z,r*.884,d*.991]),[20.364,-45.393,.819,.819],
 [19.563,-67.445,2.417,1.881],[20.741,-67.179,1.468,1.341],[18.539,-67.784,1.584,1.332],
 [22.482,-66.885,2.157,1.539],[16.423,-69.08,.94,.778]
];
export function mossLighting(geo){
 const {position:xyz,uv,color}=geo.attributes;
 const [u,v,r,t]=zenUV.moss;
 for(let j=0;j<xyz.count;j++){
  if(uv.getX(j)<u-.001||uv.getX(j)>r+.001||uv.getY(j)<v-.001||uv.getY(j)>t+.001)continue;
  const [a,b]=local(xyz.getX(j),xyz.getZ(j));
  let light=.89+.138*Math.cos(a*2.32+b*.43)*Math.sin(b*3.11+a);
  for(const [x,z,w,d] of contact){
   const q=((a-x)/w)**2+((b-z)/d)**2;
   light*=1-.852*Math.max(0,1-q);
  }
  color.setXYZ(j,color.getX(j)*light,color.getY(j)*light,color.getZ(j)*light);
 }
}

export function zenGardens(parts,full){
 const p=frame(parts,93.414,0,-3738.331,tilt);
 for(const [i,[u,v,r,d]]of groups.entries()){
  island(p,u,39.678,v,r,d,i+2);
  cobble(p,u,39.817,v,r*.412,i===1?.97:1.827,i+53,full);
  cobble(p,u-r*.502,39.774,v-.225,r*.29,.897,i+22,full);
  if(full)cobble(p,u+r*.499,39.77,v+.263,r*.271,.694,i+149,true);
 }
 const wall=frame(p,0,39.432,0,0);
 cappedWall(wall,-14.724,-12.721,23.782,2.184,full);
 cappedWall(wall,7.044,-12.721,8.606,2.184,full);
 cappedWall(wall,-26.321,-24.18,23.211,2.092,full,true);
 for(const s of [-1,1]){
  const link=frame(wall,2.984*s,0,-9.569,0);
  cappedWall(link,0,0,6.831,1.896,false,true);
 }
 // A raked circle at the tree, a triangular berm and a square stone
 // curb give the ○△□ garden its three deliberately simple figures.
 island(p,small[0],39.813,small[1],small[2],small[3],0,true);
 p.tri([15.061,39.831,-48.818],[16.381,40.074,-46.379],[19.23,39.831,-48.811],'#b8ad92');
 p.box(23.184,39.944,-47.452,.854,.319,.854,'#847d6a');
 p.box(23.184,40.109,-47.452,.641,.023,.641,'#353531');
 // A moss floor surrounds a triad of upright rocks, with a separate
 // low, flat meditation stone to the east. All four verandas face it.
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const x=14.039+i*1.94,z=-71.832+j*1.728;
  p.quad([x,39.845,z],[x+1.94,39.845,z],[x+1.94,39.845,z+1.728],[x,39.845,z+1.728],
   '#8da647','moss',j===0?.55:1,j===4?.55:1);
 }
 island(p,19.694,39.844,-67.638,4.317,3.472,319);
 for(const [i,[u,v,r,h]]of [[19.563,-67.445,1.052,2.066],[20.741,-67.179,.803,1.296],
  [18.539,-67.784,.717,1.107],[22.482,-66.885,1.37,.541],[16.423,-69.08,.532,.56]].entries()){
  cobble(p,u,40.026,v,r,h,43+i*33,full);
 }
 if(full){
  lantern(p,15.543,-65.076,39.851,.72);
  for(const v of [-71.437,-63.693]){
   p.box(19.86,39.891,v,11.251,.09,.235,'#a79f89');
   for(let j=0;j<15;j++)cobble(p,14.679+j*.734,39.878,v,.329,.132,276+j);
  }
 }
}

export const courtyardPlantings=[
 [15.942,-70.249,2.68,4.791],[23.57,-69.681,2.654,4.824],[22.778,-64.732,2.18,3.961],
 [17.65,-64.661,2.138,3.893],[20.364,-45.393,2.387,3.803],
 [-23.638,-18.53,4.628,6.482],[-19.46,-16.166,3.307,4.863],[-12.036,-14.369,2.583,4.946],
 [-2.53,-14.726,2.706,4.572],[7.46,-15.448,3.591,5.724],
 [18.418,-69.906,.971,.482],[23.942,-65.759,.828,.389],[15.537,-68.851,.678,.259],
 [21.688,-69.494,.803,.317],[17.068,-65.402,.727,.354],
 [19.083,-69.679,.792,.373],[23.741,-70.248,.706,.357],[16.674,-70.137,.895,.489],
 [19.826,-64.511,.624,.245],[22.778,-64.732,.913,.516],[24.616,-67.663,.889,.374],
 [-17.442,-19.094,.838,.407],[-16.119,-19.441,.734,.362],[-20.714,-19.143,.671,.378],
 [-14.192,-17.805,.702,.472],[-7.253,-16.787,.541,.239],[-4.628,-16.239,.751,.419],
 [3.618,-16.618,.722,.459],[6.597,-16.714,.593,.37]
];
export function mapleWoods(){
 return courtyardPlantings.map(([u,v,r,h],i)=>{
  const [x,z]=position(u,v);
  return {x,z,r,h,y:v< -41?39.862:39.713,s:6321+i*233,species:i===4?'pine':r<2?'bank':'maple'};
 });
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
