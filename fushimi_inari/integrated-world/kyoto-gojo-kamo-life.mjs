import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {egret,riverFlock} from './kyoto-river-birds.mjs';
import {clamp,section,lowLevel,waterY} from './kyoto-gojo-kamo-profile.mjs';

// Keep the through route and each turning landing clear. The upper
// planting strip follows Kawabata above the floodplain.
export function clearBank(plan,z,east,pad=3){
 for(const s of plan.stairs)if(s.east===east&&z>=s.z0-pad&&z<=s.z1+pad)return false;
 for(const b of plan.bridges){
  const t=(z-(east?b.v:b.z))*b.dx;
  if(t>=b.lo-pad&&t<=b.hi+pad)return false;
 }
 return true;
}
function random(seed){
 let n=seed|0;
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}

export function planting(plan,surface,source){
 const trees=[],bays=[];
 function plant(x,z,r,bank=1){
  if(z>plan.rows[0].z-10||z<plan.rows.at(-1).z+7||!clearBank(plan,z,bank>0,4))return;
  if(surface.contains(x,z)||surface.contains(x+.78,z)||surface.contains(x-.78,z))return;
  if(trees.some(q=>q.bank===bank&&Math.abs(q.z-z)<5.31))return;
  trees.push({x,z,r,kind:'tree',bank});
 }
 // Retain the surveyed cherry trees south of Shijō.
 for(const [x,z] of source.trees??[]){
  const a=section(plan.rows,z);
  if(x-a.eastRim>.57&&x-a.eastRim<3.8)plant(x,z,3.66);
 }
 const rng=random(390151);
 for(let z=plan.rows[0].z-16;z>plan.rows.at(-1).z+12;z-=10.3+rng()*9.18){
  const a=section(plan.rows,z);
  plant(a.eastRim+1.25+rng()*.74,z,2.83+rng()*1.82);
 }
 if(plan.crossings){
  // The upstream embankment and the low gravel island have different
  // levels. Reuse the foliage batch but root each tree in its own bank.
  const west=random(2599);
  for(let z=plan.rows[0].z-11;z>plan.rows.at(-1).z+8;z-=8.6+west()*7.2){
   const row=section(plan.rows,z);
   plant(row.westRim-.94-west()*.82,z,3.27+west()*2.74,-1);
   if(z> -4670||z< -5370)plant(row.eastRim+1.06,z-3.61,3.59+west()*1.61);
  }
  if(plan.rows[0].z===-5902){
   for(const [x,z,r]of [[-90,-6969,3.08],[-78,-6979,3.57],[-94,-6988,4.45],[-73,-6993,3.66],
    [-101,-7018,4.53],[-93,-7024,4.92],[-71,-7022,4.31],[-65,-7019,3.81]]){
    trees.push({x,z,r,kind:'tree',bank:x< -84?-1:1,rootY:z> -6996?waterY(z)+.778:surface.ground(x,z)+.059});
   }
  }
 }
 // Vary the spacing and depth of the grass tufts. Avoid narrowing
 // either footpath even on the long gravel shelf south of Matsubara.
 for(const a of plan.rows)for(const east of [true,false]){
  if(plan.crossings?.some(c=>Math.abs(a.z-(east?c.v:c.z))<3.3))continue;
  const w=east?a.e-a.r:a.l-a.w;
  if(w<3.52||rng()<.35||!clearBank(plan,a.z,east,.5))continue;
  const x=east?a.r:a.l,z=a.z-.14;
  const span=Math.min(2.63,w-2.76)*rng()+.43;
  bays.push({x:x+(east?span:-span),z,r:.34+rng()*.56,bank:east?1:-1});
 }
 return {trees,bays};
}

export function foliage(root,{trees,bays},first,last,ground){
 const gardens=[];
 function leaves({x,z,r,rootY},tree){
  if(z>first||z<=last)return;
  const s=Math.round((x+z)*113.74),rng=random(s),clusters=[];
  function bud(x,y,z,w,d){clusters.push([x,y,z,w,d]);}
  if(tree){
   const y=rootY??ground(x,z);
   for(let j=0;j<5;j++){
    const a=j*2.4+z,k=r*(.462-.031*j);
    const width=r*(.594+rng()*.113),depth=r*(.36+rng()*.17);
    bud(x+Math.cos(a)*k,y+Math.max(2.284+depth*1.28,r*(.99+j*.113)),z+Math.sin(a)*k,width,depth);
   }
   bud(x,y+r*1.56,z,r*.56,r*.44);
  }else{
   const h=waterY(z)+.53;
   bud(x,h+r*.43,z,r*.71,r*.61);
   if(r>.714)bud(x+.24,h+r*.247,z+r*.712,r*.49,r*.44);
  }
  gardens.push({s,kind:'verge',clusters});
 }
 for(const t of trees)leaves(t,true);
 for(const b of bays)leaves(b,false);
 const asset=buildNorthGardens({gardens,ground});
 for(const m of asset.group.children){
  m.name='Kamo · Kawabata cherries and waterside reeds';
  m.castShadow=m.receiveShadow=false;
 }
 root.add(asset.group);
 return asset;
}

function cherry(p,{x,z,r,rootY},ground){
 const h=(rootY??ground(x,z))-.067;
 const at=(a,b,c)=>[x+r*a,h+r*b,z+r*c];
 const low=at(0,0,0),elbow=at(-.104,.494,.074);
 p.beam(low,elbow,.069*r,'#594735',6);
 p.beam(elbow,at(-.28,1.03,-.03),.052*r,'#594634',5);
 for(let i=0;i<4;i++){
  const theta=i*2.4+z,a=.477*Math.cos(theta),b=.477*Math.sin(theta);
  const from=i%2?elbow:at(-.201,.787,.017);
  const joint=at(a*.62,.73+i*.072,b*.62);
  p.beam(from,joint,.036*r,'#634e3e',4);
  p.beam(joint,at(a,1.08+i*.11,b),.021*r,'#523d32',3);
 }
 const q=i=>at(.17*Math.sin(i*.785398),.024,.17*Math.cos(i*.785398));
 for(let j=0;j<8;j++)p.tri(q(j),q(j+1),at(0,.035,0),'#61543e');
}
function stone(p,x,z,k,rng){
 const g=waterY(z),h=k*.6,t=4+Math.floor(rng()*3);
 const ink=rng()>.58?'#978c72':rng()<.47?'#7b7c6d':'#62665d';
 const rim=[];
 for(let j=0;j<t;j++){
  const a=j*2*Math.PI/t+z;
  rim.push([x+Math.sin(a)*k,g-.03+rng()*.058,z+Math.cos(a)*k*1.37]);
 }
 const q=[x+k*.34,g+h,z-.22*k];
 for(let i=0;i<t;i++)p.tri(rim[i],rim[(i+1)%t],q,ink);
}
function reed(p,x,z,rng){
 for(let j=0;j<7;j++){
  const w=.021+rng()*.064,u=x+rng()*.28,v=z+rng()*.48;
  const y=waterY(v)+.433;
  const d=.23+rng()*.53;
  p.tri([u,y,v],[u+w,y,v+w*.57],[u+Math.cos(j)*.16,y+d,v+Math.sin(j)*.22],
   ['#a3ab56','#818f46','#c7b472'][j%3]);
 }
}
export function foreshore(p,rows,plants,ground,crossings){
 const rng=random(389818+rows[0].z);
 for(const t of plants.trees)if(t.z<=rows[0].z&&t.z>rows.at(-1).z)cherry(p,t,ground);
 for(const {z,r,l} of rows.slice(0,-1)){
  if(crossings?.some(c=>Math.abs(z-c.z)<3||Math.abs(z-c.v)<3))continue;
  for(const sign of [-1,1]){
   const x=sign>0?r:l;
   if(rng()<.58)stone(p,x-sign*(rng()*.57+.34),z,.21+rng()**2*.58,rng);
   if(rng()<.54)reed(p,x+sign*.809,z,rng);
  }
  if(z===-6920||z===-6140||z===-5412||z===-4770||z===-3142||z===-3446||z===-3950||z===-4468)egret(p,[r-1.168,z],waterY);
  else if(z===-3348||z===-3762||z===-4180)egret(p,[l+1.25,z],waterY);
 }
}

export function ducks(root,material,rows){
 const flocks=[-3027,-3497,-4035,-4317,-4703,-5240,-5626,-6061,-6631,-6975].filter(z=>z<rows[0].z&&z>rows.at(-1).z).map((z,i)=>{
  const a=section(rows,z);
  const x=i%2?a.l+9.2:a.r-8.75;
  return {x,z};
 });
 return (camera,time,options)=>{
  for(const f of flocks){
   if(!f.pose&&Math.abs(f.z-camera.position.z)<90)f.pose=riverFlock(root,material,{...f,water:waterY});
   f.pose?.(camera,time,options);
  }
 };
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
