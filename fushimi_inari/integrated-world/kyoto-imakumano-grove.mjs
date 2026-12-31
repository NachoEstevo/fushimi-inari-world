import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {terrainSkinDepth} from './terrain-triangles.mjs';
import {gateX,gateZ,sacredTree,lanterns,westWay,rearWay,shrineAxis} from './kyoto-imakumano-access.mjs';

const trees=[
 [81.57,-1943.63,2.93],[84.5,-1951.04,4.03],[75.25,-1949.61,3.7],[72.09,-1943.23,4.76],
 [84.6,-1957.33,3.43],[73.11,-1961.81,4.27],[79.42,-1964.84,5.81],[87.54,-1968.1,6.45],
 [92.11,-1967.41,5.25],[99.67,-1966.12,5.42],[104.76,-1961.41,5.61],[109.51,-1964.23,6.76],
 [112.02,-1957.45,5.73],[112.19,-1947.47,4.68],[114.15,-1934.3,3.84],[113.05,-1916.01,6.21],
 [108.14,-1912.86,5.26],[74.16,-1921.21,3.98],[78.54,-1917.14,3.47]
];
const shrubs=[
 [82.51,-1941.29,1.12],[86.11,-1931.74,1.25],[81.44,-1932.91,1.43],
 [83.78,-1954.64,1.06],[75.41,-1946.86,.94],[80.62,-1953.79,.89],
 [89.3,-1960.99,1.01],[94.72,-1961.25,1.11],[99.63,-1955.44,1.34],
 [104.79,-1948.61,1.09],[104.11,-1958.63,.93],[107.23,-1945.17,1.32],
 [112.44,-1931.61,1.08],[106.4,-1933.96,1.19],[111.31,-1941.83,.87],
 [110.69,-1918.01,1.34],[106.88,-1916.77,1.06],[77.11,-1918.86,1.09]
];
export function shrineTrees(ground){
 const gardens=[trees,shrubs].flatMap((list,k)=>list.map(([x,z,r],i)=>({x,z,r,s:8127+i*7591,kind:k?'shrub':'tree'})));
 // The close canopy shares the grove's cutout leaf atlas and draw.
 const [x,z]=sacredTree,y=ground(x,z)+.113,clusters=[];
 for(let i=0;i<9;i++){
  const [c,s,h,d]=branch(i,9);
  const a=x+d*c,b=z+d*s;
  clusters.push([a,y+h+1.94,b,4.92,3.44],[a+s*2.4,y+h+.42,b-c*2.4,2.91,2.84],
   [a+2.8*c,y+h+.681,b+2.8*s,2.86,2.34]);
 }
 clusters.push([x-.35,y+14.91,z+.431,6.8,4.23],[x+2.18,y+15.88,z-.31,4.31,3.38]);
 gardens.push({x,z,clusters,kind:'verge',s:342});
 return buildNorthGardens({gardens,ground:(x,z)=>ground(x,z)+terrainSkinDepth+.08});
}

function branch(i,n){
 const a=i*2*Math.PI/n;
 return [Math.cos(a),Math.sin(a),7.1+i*.7,4.81+Math.cos(a*3)];
}

function crown(p,x,y,z,r,h,seed){
 const n=11,green=['#638242','#54803d','#749646','#4c6e37','#6a893d'][seed%5];
 const at=(i,j)=>{
  const a=i*Math.PI*2/n,q=1+.169*Math.cos(3*a+seed)+.1*Math.sin(7*a-seed);
  const w=r*q*[.32,.81,1,.68][j],v=[-.65,-.33,.18,.77][j];
  return [x+Math.cos(a)*w,y+h*(v+.12*Math.sin(5*a+seed)),z+Math.sin(a)*w*.91];
 };
 for(let i=0;i<n;i++){
  for(let j=0;j<3;j++)p.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),green,'paper',.27+.22*j,.49+.24*j);
  p.tri(at(i,3),at(i+1,3),[x,y+h,z],green);
  p.tri(at(i,0),at(i+1,0),[x,y-h*.76,z],'#354b2d');
 }
}

// Buttress roots taper into the gravel below a split trunk. Offset
// successive rings so the major branches lean away from the gate.
export function camphor(p,ground,full){
 const [x,z]=sacredTree,y=ground(x,z)+.113;
 const limb=(rings,n,seed)=>{
  const at=(i,k)=>{
   const [u,h,v,r]=rings[k],a=i*2*Math.PI/n;
   const q=r*(1+.137*Math.cos(3*a+seed)+.092*Math.sin(7*a-k*.52));
   return [x+u+q*Math.cos(a),y+h,z+v+q*Math.sin(a)];
  };
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++)
   p.quad(at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),i%3?'#c8c2ad':'#aeaa94','bracket',.69,.96);
 };
 limb([[0,-.29,0,1.94],[0,.54,.06,1.12],[.19,2.05,.16,.969],[-.13,4.32,.25,.933],
  [-.59,6.48,.22,.878],[-.22,9.3,.11,.584],[.81,13.84,.27,.28]],full?15:9,1);
 const n=full?9:6;
 for(let i=0;i<n;i++){
  const [c,s,h,d]=branch(i,n);
  limb([[0,3.92+i*.29,0,.641],[1.97*c,h-2.32,1.97*s,.472],
   [3.82*c,h-.76,3.82*s,.42],[d*c,h+1.48,d*s,.192]],full?6:4,i);
  if(full)limb([[.48*c,.66,.48*s,.647],[1.81*c,.178,1.81*s,.284],[3.26*c,-.19,3.26*s,.17]],5,i);
  if(!full)crown(p,x+d*c,y+h+1.71,z+d*s,4.48+.37*Math.cos(i),3.75,i);
 }
 if(!full)crown(p,x-.35,y+14.63,z+.431,6.8,4.76,3);
 const at=i=>{
  const a=i*Math.PI/16;
  const r=1.174+.113*Math.cos(3*a+1);
  return [x+.14+r*Math.cos(a),y+1.632+.084*Math.cos(3*a),z+.117+r*Math.sin(a)];
 };
 for(let i=0;i<32;i++){
  const [a,h,b]=at(i);
  p.beam(at(i),at(i+1),.092,i%2?'#dfc18a':'#ceb176',5);
  if(i%4===2)for(let j=0;j<4;j++){
   p.box(a+j%2*.064,h-.093-.096*j,b,.135,.107,.064,'#f4e7cd',-i*Math.PI/16);
  }
 }
 p.box(x-3.21,y+.63,z+1.37,.19,1.62,.18,'#5c4732');
 p.panel(x-3.326,y+1.364,z+1.37,1.44,.537,'amida','#fff',-Math.PI/2);
}

export function shrinePaving(p,ground){
 const at=(x,z,h=.089)=>[x,ground(x,z)+h,z];
 for(let i=0;i<28;i++)for(let j=0;j<35;j++){
  const x=70.41+1.67*i,z=-1969.03+1.71*j,u=x+1.67,v=z+1.71;
  const court=z> -1942.07&&z< -1922.38&&x>74.56;
  const tint=court?((i+j)%4?'#b5ac96':'#b8af9b'):((i+j)%3?'#788249':'#798957');
  p.quad(at(x,z),at(x,v),at(u,v),at(u,z),tint,'grit',.948,.985);
 }
 function path(line,r,h,tint){
  const points=line.map(([x,z],i)=>{
   const [l,a]=line[i-1]??line[i],[u,b]=line[i+1]??line[i],w=Math.hypot(u-l,b-a);
   return [x,z,(b-a)/w,(l-u)/w];
  });
  for(let i=1;i<points.length;i++){
   const [x,z,dx,dz]=points[i-1],[u,v,ex,ez]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/1.47);
   const pt=(j,s)=>{
    const t=j/n;
    return at(x+(u-x)*t+r*s*(dx+(ex-dx)*t),z+(v-z)*t+r*s*(dz+(ez-dz)*t),h);
   };
   for(let j=0;j<n;j++){
    p.quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),tint,'grit',.978,1);
    for(const d of [-1,1])p.quad(pt(j,d),pt(j+1,d),pt(j+1,d*1.067),pt(j,d*1.067),'#978772');
   }
  }
 }
 path(rearWay,1.19,.113,'#b6a480');
 path(westWay.slice(1),1.09,.12,'#c6baa4');
 path([...shrineAxis,[118.04,gateZ]],1.91,.129,'#c8bfad');
 path([[90.649,-1926.684],[91.206,-1932.184]],1.71,.137,'#cfc7b2');
 path([[103.05,-1926.2],[103.75,-1932.32],[103.46,-1943.1],[102.55,-1949.74]],1.22,.127,'#b8ae94');
 for(const s of [-1,1]){
  const a=gateZ+3.42*s,b=gateZ+(s<0?43.23:17.34)*s;
  const n=Math.ceil(Math.abs(b-a)/2.14);
  for(let i=0;i<n;i++){
   const z=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n,x=gateX+.67-.036*(z-gateZ);
   const at=(u,h)=>[x,ground(x,u)+h,u];
   p.quad(at(z,-.11),at(w,-.11),at(w,.61),at(z,.61),'#959087','masonry');
   p.beam(at(z,.66),at(w,.66),.069,'#90897a');
   p.beam(at(z,1.016),at(w,1.016),.048,'#78624c');
   p.beam(at(z,.53),at(z,1.12),.066,'#766149');
  }
 }
}

export function shadeGrove(geo){
 const {position:p,color}=geo.attributes;
 const marks=[...trees,...shrubs,...lanterns.map(([x,z])=>[x,z,.85]),[...sacredTree,7.74],[91.29,-1932.83,4.82],[93.18,-1958.24,4.27]];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  let k=.95;
  for(const [a,b,r] of marks){
   const d=((x-a+.1*r)**2+(z-b-.19*r)**2)/(r*r);
   if(d<=1.85)k*=1-.56*(1-d/1.85)**2;
  }
  k=Math.max(.27,k);
  color.setXYZ(i,k*color.getX(i),k*color.getY(i),Math.min(1,k+.064)*color.getZ(i));
 }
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
