import {railParts} from './keihan-rail-parts.mjs';
import {points} from './kyoto-gojo-kamo-profile.mjs';
import {alleyUV,alleyFinish,lightAlley} from './kyoto-gojo-kamo-paper.mjs';

// The public lane (OSM 542888416) follows three streamed cells. Read
// only the *retained* PLATEAU wall edges, keeping the side alleys and
// Ponto-chō park open wherever the street filter rejected a shell.
const addresses=new WeakMap();
function registry(source){
 let entry=addresses.get(source);
 if(entry)return entry;
 const lane=points(source.paths,542888416);
 const cells=new Map();
 function axis(z){
  if(z>=lane[0][1])return lane[0][0];
  for(let i=1;i<lane.length;i++){
   const [x,a]=lane[i-1],[u,b]=lane[i];
   if(z>=b)return x+(u-x)*(z-a)/(b-a);
  }
  return lane.at(-1)[0];
 }
 for(const [k,start,stop,n]of [[38,lane[0][1],-4110,1],[46,-4110,-4366,5],[54,-4366,lane.at(-1)[1],4]]){
  const h=(start-stop)/n,runs=[];
  for(let i=0;i<n;i++)runs.push({start:start-h*i,stop:start-h*(i+1)});
  cells.set(k,{start,h,runs});
 }
 entry={cells,axis};
 addresses.set(source,entry);
 return entry;
}

export function pontochoStreet(k,records,source){
 if(k!==38&&k!==46&&k!==54)return;
 const {axis,cells}=registry(source),cell=cells.get(k);
 const fronts=cell.runs.map(()=>[]);
 for(const {x,z,p,h} of records){
  if(x< -184||x> -115||z> -4092||z< -4558)continue;
  const sign=x<axis(z)?1:-1;
  const near=([x,z])=>(axis(z)-x)*sign;
  const d=Math.min(...p.map(near));
  if(d>4.6||d<.58)continue;
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length];
   if(a[1]<b[1])[a,b]=[b,a];
   const size=a[1]-b[1];
   if(size<1.53||a[1]> -4091.7||b[1]< -4556.2||Math.abs(a[0]-b[0])>size*.31)continue;
   if(Math.min(near(a),near(b))>d+.95||Math.max(near(a),near(b))>5.1)continue;
   const j=Math.max(0,Math.min(fronts.length-1,Math.floor((cell.start-z)/cell.h)));
   fronts[j].push({a:sign>0?a:b,b:sign>0?b:a,sign,h,d:Math.min(near(a),near(b)),size});
  }
 }
 cell.fronts=fronts;
 return {dispose(){if(cell.fronts===fronts)cell.fronts=undefined;}};
}

function lane(p,{start,stop},axis,ground){
 const n=Math.ceil((start-stop)/1.313);
 function slice(i,d,y=0){
  const z=start+(stop-start)*i/n,x=axis(z)+d;
  return [x,ground(x,z)+.114+y,z];
 }
 for(let i=0;i<n;i++){
  const a=slice(i,-1.265),b=slice(i+1,-1.265),c=slice(i+1,1.265),d=slice(i,1.265);
  p.quad(a,d,c,b,'#d4ccc2','paving',.96,1);
  for(const side of [-1,1]){
   for(const [x,w,ink,tile]of [[1.265,.175,'#615d54','blind'],[1.44,.738,'#b7ada1','paving']]){
    p.quad(slice(i,x*side),slice(i,(x+w)*side),slice(i+1,(x+w)*side),slice(i+1,x*side),ink,tile);
   }
  }
  // Cast-iron service covers interrupt the field of stone.
  if(i%11===2){
   const d=(i%3-1)*.59,u=d-.31,v=d+.31;
   p.quad(slice(i,u,.009),slice(i,v,.009),slice(i+.53,v,.009),slice(i+.53,u,.009),'#706c64','blind');
  }
 }
}

const timber=['#70513a','#6c4530','#52382d','#805037','#533523'];
const milk='#ffefdc',charcoal='#302928';
function lantern(p,at,u,top,depth,key,axis){
 const [x,,z]=at(u,top,depth);
 const scale=Math.abs(x-axis(z))<.884?.69:1;
 // Use a compact chōchin on the tight turns. The bracket still attaches
 // below the same eave and the tall lamps keep their original proportions.
 const point=(v,h,w)=>at(u+(v-u)*scale,top+(h-top)*scale,w);
 const center=top-.307;
 p.beam(point(u,top,.04),point(u,top,depth+.072),.031,charcoal,4);
 p.beam(point(u,top,depth),point(u,center+.17,depth),.044,charcoal,5);
 p.beam(point(u,center-.216,depth),point(u,center-.258,depth),.097*scale,charcoal,5,true);
 const rim=(j,y,r)=>point(u+r*Math.sin(j*Math.PI/4),center+y,depth+scale*r*Math.cos(j*Math.PI/4));
 for(let i=-2;i<6;i++){
  const ring=(y,r,t,s,ink,print)=>p.quad(rim(i,y,r),rim(i+1,y,r),rim(i+1,t,s),rim(i,t,s),ink,print);
  ring(-.218,.083,-.172,.117,key==='red'?'#b74730':'#d6b27c');
  ring(-.172,.117,.172,.117,milk,key+(i+2)%4);
  ring(.172,.117,.218,.083,key==='red'?'#c2472c':'#e3c593');
 }
}

function front(p,ground,{a,b,size,h,d,sign},axis){
 const tx=(b[0]-a[0])/size;
 const at=(u,y,w)=>{
  const z=a[1]-sign*u,x=a[0]+tx*u+sign*w;
  return [x,ground(a[0]+tx*u,z)+.106+y,z];
 };
 const seed=(Math.imul(Math.floor(a[0]*71),1987)^Math.floor(a[1]*34))>>>0;
 const beam=timber[seed%5],r=size-.027,l=.027;
 const clearance=Math.max(.028,Math.min(.215,d-.77));
 const flat=(u,v,y,t,w,ink,print,base=.94,cap=1)=>{
  p.quad(at(u,y,w),at(v,y,w),at(v,t,w),at(u,t,w),ink,print,base,cap);
 };
 function eaves(y,w){
  const h=y-w*.34;
  p.quad(at(l,h,w),at(r,h,w),at(r,y,-.027),at(l,y,-.027),'#ccc9c5','roof');
  flat(l,r,h-.109,h,w,'#eee5d9','beam');
  p.quad(at(l,h-.109,.04),at(r,h-.109,.04),at(r,h-.109,w),at(l,h-.109,w),beam,'blind');
  for(const end of [l,r])p.tri(at(end,h-.109,.039),at(end,h-.109,w),at(end,y,-.01),beam);
 }
 const edge=.017,face=clearance*.76;
 const room=['#ffe7ce','#b5c3bf','#c2a791','#f7f5d7','#d0b69d'][seed%5];
 const tall=h>5.66;
 const roof=Math.min(h-.42,5.393+seed%5*.127);
 flat(l,r,-.267,2.697,edge,beam);
 const n=Math.max(1,Math.round(size/1.322)),width=(size-.112)/n;
 const door=(seed>>>6)%n;
 for(let i=0;i<n;i++){
  const a=.056+width*i,b=a+width;
  const tile=i===door?'lattice':(i+seed)%3?'window':'lattice';
  const solid=i!==door&&(seed+i)%3===1;
  flat(a,b,.099,2.276,face,room,solid?'wood':tile,.87,.73);
  if(i!==door&&!solid&&seed%2){
   flat(a,b,.084,.664,face+.014,'#dac6bb','wood');
   flat(a,b,1.266,1.321,face+.024,beam);
  }
  flat(a,a+.066,.031,2.322,clearance,beam);
  if(tall){
   const blind=(seed+i)%4===2;
   flat(a,b,3.017,roof-.122,.138,milk,blind?'blind':'lattice',.78,.38);
   flat(a,a+.073,2.794,roof,.196,beam);
  }
  if(i===door){
   const center=(a+b)/2,w=Math.min(.711,width*.48);
   flat(center-w,center+w,2.156-w,2.156,clearance+.014,'#fff8ee','noren'+(seed%4));
   flat(center-w,center+w,2.158,2.198,clearance+.023,beam);
  }
 }
 flat(r-.078,r,-.034,2.32,clearance,beam);
 flat(l,r,.045,.151,clearance,beam);
 flat(l,r,2.297,2.646,.168,'#d7c7b8','beam');
 eaves(2.779,.596);
 if(tall){
  flat(l,r,2.721,2.996,.137,'#fff3df','wood');
  eaves(roof,.491);
  flat(l,r,3.022,3.097,.344,beam);
  if(seed%2){
   flat(l,r,3.527,3.597,.344,beam);
   for(let i=0;i<n*3;i++){
    const u=.036+i*width/3;
    flat(u,u+.038,3.052,3.577,.339,beam);
   }
  }
 }
 const depth=Math.min(.493,Math.max(.307,d-.94));
 const lampX=door===0?r-.216:l+.213;
 const dir=door===0?-1:1;
 if(d>.939)lantern(p,at,lampX,2.49,depth,seed%3?'white':'red',axis);
 const name=seed%10;
 const plaque=lampX+dir*.264;
 flat(plaque-.116,plaque+.116,.838,1.644,clearance+.012,milk,'sign'+name);
 // Curved bamboo guards below the wider windows.
 if(d>1.727&&size>3.3){
  const x=door>n*.5?l+.067:r-width,limit=x+width*.81;
  const arc=[[.025,.487],[.289,.433],[.496,.337],[.612,.228]];
  for(let i=1;i<arc.length;i++){
   const [y,q]=arc[i-1],[v,w]=arc[i];
   p.quad(at(x,y,q),at(x,v,w),at(limit,v,w),at(limit,y,q),'#d8c5ac','blind',.62,.88);
  }
 }
 if(a[1]> -4094&&sign===1){
  const q=.362;
  p.beam(at(q,2.346,.116),at(q,2.346,.646),.032,charcoal,4);
  for(const [u,v,s]of [[.216,.53,q-.026],[.53,.216,q+.026]]){
   p.quad(at(s,1.244,u),at(s,1.244,v),at(s,2.341,v),at(s,2.341,u),milk,'sign0');
  }
 }
 if(size>3.68&&d>1.31){
  const q=door>n*.5?l+.47:r-.47;
  flat(q-.205,q+.205,.782,1.407,clearance+.013,milk,seed%3?'menu':'teaMenu');
 }
}

// One sheet, built only beside the alley. Releasing the last group drops
// its GPU texture without affecting the ordinary Karasuma material.
export function alleyParts(root,parts,ground,source,shops){
 const {cells,axis}=registry(source);
 let finish,count=0,light=0;
 for(const cell of cells.values())for(const [i,run]of cell.runs.entries()){
  const z=(run.start+run.stop)/2;
  parts.push({x:axis(z),z,w:5,d:(run.start-run.stop)/2+4,r:62,
   ready:()=>Boolean(cell.fronts),
   build(){
    const p=railParts(alleyUV);
    lane(p,run,axis,ground);
    for(const row of cell.fronts[i])front(p,ground,row,axis);
    if(!finish){finish=alleyFinish(shops);finish.setLight(light);}
    const mesh=p.flush(root,finish.material,'Ponto-chō · lane '+run.start);
    lightAlley(mesh.geometry);count++;
    mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
    this.clear=()=>{
     mesh.removeFromParent();mesh.geometry.dispose();
     if(--count===0){finish.dispose();finish=undefined;}
    };
    return mesh;
   }
  });
 }
 return value=>{light=value;finish?.setLight(value);};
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
