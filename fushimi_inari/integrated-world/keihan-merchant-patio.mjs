import {merchantDisplay} from './keihan-merchant-display.mjs';

// The road surface ends at exactly half its mapped width. Connect to that
// edge, then taper between the two existing wall colliders. The farther end
// is the open notch of the retail polygon, never an assumed shop interior.
export function oicyPaving(features,surfaces,walls){
 const [west,east]=walls,retail=features.buildings.find(b=>b.id==='way/1494164552');
 const road=surfaces.sample?.(-255.8,-99.1)?.segment;
 if(!retail||road?.id!=='way/946510942'||road.width!==6)return null;
 const points=retail.points;
 for(const [i,x,z]of [[2,-257.77,-128.75],[3,-257.43,-137.24],[4,-250.95,-136.98],[5,-251.43,-124.73]]){
  if(!points?.[i]||Math.hypot(points[i][0]-x,points[i][2]-z)>.06)return null;
 }
 const {a,b}=road,slope=(b[2]-a[2])/(b[0]-a[0]);
 const curb=x=>a[2]+slope*(x-a[0])-road.width/2*Math.hypot(1,slope);
 const left=west.at(-104.7)+.085,right=east.at(-102.06)-.09;
 const stations=[[left,curb(left),right,curb(right)]];
 for(const z of [-104.7,-108.3,-111.9,-115.5,-119.02])stations.push([west.at(z)+.085,z,east.at(z)-.09,z]);
 stations.push([-255.41,-121.05,-251.89,-121.05],[-256.53,-124.70,-251.56,-124.70],[-257.58,-128.71,-251.39,-128.71],
  [-257.44,-132.70,-251.26,-132.70],[-257.27,-137.09,-251.09,-136.86]);
 const d=merchantDisplay([0,0],[0,1],0),triangles=[];
 // Keep the rendered and walkable planes identical, including the two
 // non-orthogonal joins. The regular road and all shop floors remain intact.
 function floorTriangle(a,b,c){
  const dx=b[0]-a[0],dz=b[2]-a[2],sx=c[0]-a[0],sz=c[2]-a[2],den=dx*sz-dz*sx;
  triangles.push({a,b,c,dx,dz,sx,sz,den});
 }
 const rows=stations.map(([l,z,r,t],i)=>[0,.24,.61,1].map(k=>{
  const x=l+k*(r-l),v=z+k*(t-z);
  return [x,surfaces.height(x,v)+(i?.028:.005),v];
 }));
 if(!rows.flat(2).every(Number.isFinite))return null;
 for(let i=1;i<rows.length;i++){
  const near=rows[i-1],far=rows[i];
  for(let j=0;j<3;j++){
   const a=near[j],b=near[j+1],c=far[j+1],e=far[j];
   d.quad(a,b,c,e,j===1?'#e3d1b5':'#8b8c8b','paving',1,1);
   floorTriangle(a,b,c);floorTriangle(c,e,a);
  }
  for(const j of [0,3]){
   const a=near[j],b=far[j],under=p=>[p[0],p[1]-.28,p[2]];
   const [u,v]=j?[a,b]:[b,a];
   d.quad(under(u),under(v),v,u,'#65615c');
   // Only screen the gap from the ends of the lantern-bearing buildings
   // to the two returns of the court. Stay outside the admitted paving.
   if(j?i===6||i===7:i===7||i===8){
    const l=j?b:a,r=j?a:b;
    const rail=(p,y,offset=.071)=>{
     const inset=p[2]===stations[6][1] ? .303 : 0;
     return [p[0]+(j?offset+inset:-offset-inset),p[1]+y,p[2]];
    };
    d.quad(l,r,rail(r,-.014),rail(l,-.014),'#8e8986');
    d.quad(rail(l,-.22),rail(r,-.22),rail(r,1.91),rail(l,1.91),'#a6704b','wall',.38,1);
    for(const y of [.13,1.16,1.84]){
     d.quad(rail(l,y,.025),rail(r,y,.025),rail(r,y+.095,.025),rail(l,y+.095,.025),'#512f20','board');
     d.quad(rail(l,y+.095,.025),rail(r,y+.095,.025),rail(r,y+.095,.135),rail(l,y+.095,.135),'#9c6240');
    }
    for(const p of [l,r])if(p[2]!==stations[6][1])d.block(p[0]+(j?.113:-.113),p[1]+.92,p[2],.135,2.0,.12,'#4b342a','board','post');
   }
   if(!j&&i===6){
    const p=[a[0]-.09,a[1]-.012,a[2]],q=[b[0]-.355,b[1]-.012,b[2]];
    d.quad(p,a,b,q,'#8e8986');
   }
  }
 }
 function surfaceHeight(x,z){
  if(x<left||x>right||z>stations[0][3]||z< -137.10)return null;
  for(const {a,b,c,dx,dz,sx,sz,den}of triangles){
   const u=((x-a[0])*sz-(z-a[2])*sx)/den,v=((z-a[2])*dx-(x-a[0])*dz)/den;
   if(u>=-1e-8&&v>=-1e-8&&u+v<=1.00000001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
  }
  return null;
 }
 return {paving:d.finish(),surfaceHeight,portal:portalFrame(stations[6],surfaceHeight)};
}

// A vermilion entrance frame at the end of the wall lights (02:40). The
// posts stand on the timber side returns beyond the public walking plane.
function portalFrame([left,z,right],surfaceHeight){
 const l=left-.16,r=right+.16,x=(l+r)*.5,w=r-l;
 const y=surfaceHeight(x,z),d=merchantDisplay([x,z],[0,1],y);
 for(const sign of [-1,1]){
  const u=sign*w*.5;
  const p=(a,b)=>[u+Math.sin(a)*.124,b,Math.cos(a)*.134];
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=a+Math.PI/4;
   d.quad(p(a,-.19),p(b,-.19),p(b,.56),p(a,.56),'#292420');
   d.quad(p(a,.56),p(b,.56),p(b,3.32),p(a,3.32),'#da3921');
  }
 }
 for(const [height,h,color,width]of [[2.83,.168,'#d43821',w+.63],[3.11,.52,'#cc2c18',.22]]){
  d.block(0,height,0,width,h,.31,color);
  d.quad([width/2,height-h/2,-.155],[-width/2,height-h/2,-.155],[-width/2,height+h/2,-.155],[width/2,height+h/2,-.155],color);
 }
 for(const [h,height,depth,tint]of [[3.29,.23,.206,'#dd4024'],[3.52,.088,.245,'#272727']]){
  const point=(i,rise,side)=>[i*(w+1.17)/8,h+.228*(i/4)**4+rise,depth*side];
  for(let i=-4;i<4;i++){
   const a=point(i,0,1),b=point(i+1,0,1),c=point(i+1,height,1),e=point(i,height,1);
   const f=point(i,0,-1),g=point(i+1,0,-1),j=point(i+1,height,-1),k=point(i,height,-1);
   d.quad(a,b,c,e,tint);d.quad(g,f,k,j,tint);
   d.quad(e,c,j,k,tint);d.quad(f,g,b,a,tint);
   if(i===-4)d.quad(f,a,e,k,tint);
   if(i===3)d.quad(b,g,j,c,tint);
  }
 }
 return d.finish();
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
