import * as THREE from 'three';
import {paving} from './kyoto-north-ground.mjs';
import {gardenFinish,textureFloor} from './kyoto-garden-paving.mjs';
import {atHojo,terrace,pondY} from './kyoto-kodaiji-access.mjs';
import {cobble} from './kyoto-maruyama-shore.mjs';
import {pondFinish} from './kyoto-maruyama-water.mjs';

const flights=[
 [527257260,1.722],[522959934,1.527],[186985121,1.781],[664764021,1.103],
 [765433955,1.17],[766274085,1.089],[766274081,1.06],[766479629,1.024],
 [766479627,1.058],[766479620,1.08],[664761376,1.072],[664761375,1.191],
 [666214507,.947],[664761378,.923]
];
const lanes=[
 [179116792,1.782],[522959935,1.517],[764310709,1.677],[179116816,1.703],
 [191037929,1.398],[541086511,1.289],[541086513,1.514],[664765011,1.132],
 [664765742,1.129],[764868778,1.074],[666214511,.983],[747033986,1.037],[747033987,1.046],[764868784,1.129],[764868785,1.177],
 [764872427,1.277],[542345562,1.213],[542345551,.948],[765437241,1.129],[765437242,1.121],
 [766274084,1.079],[766479628,1.08],[664761377,1.059],[766479617,1.126],[766479616,1.169],
 [664761371,1.127],[664761373,1.008],[766479625,.882],[664762767,1.014],[191037930,1.424],
 [527257279,1.372],[1149797469,1.178],[527257274,1.13],[527257300,1.187],[527257301,1.118]
];
export function stoneWays(source){
 const ids=new Map(source.paths.map(p=>[+p.id.slice(4),p]));
 return [...flights,...lanes].map(([id,r],i)=>{
  const path=ids.get(id),points=path.points.map(([x,,z])=>[x,z]);
  return {id,points,r,stairs:i<flights.length,count:Number(path.tags.step_count)};
 });
}
export const lamps=[[665.713,-3721.248],[667.871,-3715.441],[682.452,-3720.551],[702.184,-3714.198],
 [722.326,-3718.184],[739.372,-3716.726],[746.103,-3710.147],[789.963,-3711.223],
 [803.124,-3731.929],[816.938,-3738.71],[821.761,-3742.29],[856.249,-3748.811],[866.828,-3748.176],
 [896.427,-3739.128],[904.379,-3716.457],[861.861,-3705.716],[832.297,-3722.763]];
export function groundFinish(plan,plants){
 return gardenFinish('Kōdai-ji',648,-3830,292,mark=>{
  for(const [x,z] of lamps){
   mark(x,z,3.247,3.486,.328,1.023);mark(x,z,1.176,1.119,.751,.314);
  }
  for(const [i,{x,z,w,d}] of plan.plots){
   if(w>40||d>40||[542345547,542345549,542345552,542345553,664765804,664766455,665567895,186984769].includes(i))continue;
   mark(x,z,w*.875+1.384,d*.87+1.166,.77,.116,-.116);
   for(const sign of [-1,1]){
    mark(x,z+sign*d*.477,w*.737+1.161,2.607,.478,.194,-.116);
    mark(x+sign*w*.434,z,3.331,d*.771+.664,.53,.119,-.116);
   }
  }
  for(const {x,z,r,h,s} of plants){
   mark(x,z,1.327,1.11,.734);
   mark(x,z,r*1.05,r*1.026,.406);
   if(r<2)continue;
   for(let j=0;j<4;j++){
    const a=s+2.39996*j;
    mark(x+h*.268+Math.cos(a)*r*.581,z-h*.236+Math.sin(a)*r*.604,r*.824,r*.771,.346);
   }
  }
  for(const pond of plan.ponds)for(const [x,z] of pond)mark(x,z,2.4,2.061,.487,.068);
  for(let i=0;i<17;i++){
   mark(667+3.726*i,-3721.544+.201*i,4.12,1.891,.691,.08);
   mark(667+3.726*i,-3715.683+.201*i,4.17,2.095,.727,.148);
  }
 });
}

function triangulate(outline,holes=[]){
 const vector=points=>points.map(([x,z])=>new THREE.Vector2(x,z));
 const indices=THREE.ShapeUtils.triangulateShape(vector(outline),holes.map(vector));
 return {points:[...outline,...holes.flat()],indices};
}

export function gardens(root,ground,grade,material,plan,paths){
 const base=paving(ground);
 function patch(x,z,u,v,h,tint){
  base.paint([[x,z],[x,v],[u,v],[u,z]],h,tint);
 }
 patch(662,-3701,688,-3597,.047,0x85974d);
 patch(688,-3799,843,-3695,.036,0x839350);
 patch(843,-3776,925,-3687,.037,0x778740);
 patch(856,-3698,925,-3687,.044,0x657b39);
 patch(696,-3695,710,-3629,.046,0x839359);
 patch(711,-3698,779,-3624,.046,0xc6bea6);
 patch(783,-3688,866,-3629,.041,0xc4b89b);
 patch(725,-3741,766,-3704,.048,0xd4c19f);
 // The lowered water bed is hidden by this level patch. Both mapped
 // banks are explicit holes, so no surface overlaps or reflects a road.
 const ring=triangulate([[780,-3790],[850,-3790],[850,-3720],[780,-3720]],plan.ponds);
 for(const tri of ring.indices)base.paint(tri.map(i=>ring.points[i]),terrace-.044,0x80934a,false,()=>0);
 for(const [i,{points,r,stairs}] of paths.entries()){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j],len=Math.hypot(u-x,v-z);
   if(len<.066)continue;
   const dx=(u-x)/len,dz=(v-z)/len;
   const at=(a,t)=>[x+dx*a-dz*t,z+dz*a+dx*t];
   const start=-.166,end=len+.166,h=.0027*((i*3+j)%6);
   const pebble=i>24&&i<42;
   base.paint([at(start,-r),at(end,-r),at(end,r),at(start,r)],h,
    pebble?0xc9b596:stairs?0xb9b1a0:0xdcd5c6,true,grade);
   if(len>3.34)for(const s of [-1,1]){
    const a=s*r,b=s*(r+.185);
    base.paint([at(start,a),at(end,a),at(end,b),at(start,b)],h+.006,0x8a8778,true,grade);
   }
  }
 }
 const mesh=base.mesh(material,'Kyoto · Kōdai-ji courts and paths');
 textureFloor(mesh.geometry);mesh.receiveShadow=false;root.add(mesh);return mesh;
}

// Measured runs have treads of quite different lengths. Subdivide
// according to step_count, keeping the original sloping route for
// walking. The upper corners sample both edges of the same terrain.
export function steps(p,paths,grade,west){
 for(const {id,points,r,stairs,count} of paths){
  if(!stairs||(points[0][0]<790)!==west)continue;
  const legs=[],len=points.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-points[i][0],z-points[i][1]),0);
  let placed=0,run=0;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],length=Math.hypot(u-x,v-z);
   const dh=grade(u,v)-grade(x,z);
   run+=length;
   const n=count?Math.max(1,Math.round(count*run/len)-placed):Math.max(1,Math.ceil(Math.abs(dh)/.179),Math.ceil(length/.983));
   placed+=n;legs.push({x,z,dx:(u-x)/length,dz:(v-z)/length,length,n});
  }
  for(const {x,z,dx,dz,length,n} of legs){
   function edge(t,w,lift){
    const a=x+dx*length*t-dz*w,b=z+dz*length*t+dx*w;
    return [a,grade(a,b)+lift,b];
   }
   for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n;
    const rise=edge(b,0,0)[1]-edge(a,0,0)[1],up=rise>=0;
    const h=Math.min(.109,.019+.879*Math.abs(rise));
    const low=up?a:b,high=up?b:a;
    // Split treads where the two banks straddle a DEM crease. The
    // center of a wide step must follow its own walkable height.
    function bias(t){return Math.abs((edge(t,-r,0)[1]+edge(t,r,0)[1])*.5-edge(t,0,0)[1]);}
    const mid=(a+b)*.5;
    const bend=Math.abs((edge(a,0,0)[1]+edge(b,0,0)[1])*.5-edge(mid,0,0)[1])>.018;
    const cuts=bend||bias(a)>.019||bias(b)>.019?2:1;
    for(let j=0;j<cuts;j++){
     const left=-r+2*r*j/cuts,right=left+2*r/cuts;
     const A=edge(low,left,h+.016),B=edge(low,right,h+.016);
     const C=edge(high,right,.027),D=edge(high,left,.027),k=i%3?'#cac6b9':'#d7d3be';
     if(bend){
      const L=edge(mid,left,h*.5+.022),R=edge(mid,right,h*.5+.022);
      p.quad(A,B,R,L,k,'stone',.972,.932);p.quad(L,R,C,D,k,'stone',.932,.892);
     }else p.quad(A,B,C,D,k,'stone',.972,.892);
     p.quad(edge(low,left,-.03),edge(low,right,-.03),B,A,'#998f7f','stone',.471,.941);
    }
    if(id===527257260)for(const sign of [-1,1]){
     p.quad(edge(low,r*sign,h+.037),edge(low,(r+.221)*sign,h+.037),
      edge(high,(r+.221)*sign,.048),edge(high,r*sign,.048),'#918d82');
    }
   }
  }
 }
}

const reflections={
 name:'Kyoto · Kōdai-ji ponds and covered galleries',left:766,top:-3804,span:112,depth:92,w:256,h:256,
 structures(mark){
  for(const [x,z,w,d] of [[822.466,-3765.9,8.128,9.348],[784.336,-3742.492,16.127,10.338],
   [866.124,-3761,8.432,7.201],[795.176,-3760.134,5.344,2.666]]){
   mark(x,z,w*1.254,d*1.18,0,0,.42,.626);mark(x,z,w,d,0,0,.33,.978);
  }
  for(const [x,z,len] of [[798.1,-3763.611,19],[829,-3767.158,30]])for(let j=0;j<=len;j++){
   mark(x+j,z+.13*j,1.847,2.128,0,0,.403,.537);
   if(j%4===0)mark(x+j,z+.13*j+1.134,.352,.641,0,0,.612,.763);
  }
 }
};
export function ponds(root,plan,trees,water){
 const verts=[],index=[];
 const mirror=pondFinish(water,{bridges:[]},trees,[],reflections);
 for(const pond of plan.ponds){
  const n=verts.length/3;
  const {indices}=triangulate(pond);
  for(const [x,z] of pond)verts.push(x,pondY,z);
  for(const [a,b,c] of indices)index.push(n+c,n+b,n+a);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(index);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,mirror.material);mesh.matrixAutoUpdate=false;
 mesh.name='Kyoto · Engetsu and Garyū ponds';root.add(mesh);
 return {...mirror,mesh};
}
export function shore(p,plan,full){
 for(const pond of plan.ponds)for(const [i,[x,z]] of pond.entries()){
  const [u,v]=pond[(i+1)%pond.length],len=Math.hypot(u-x,v-z);
  const pt=(t,y)=>[x+t*(u-x),y,z+t*(v-z)];
  p.quad(pt(0,pondY-.163),pt(1,pondY-.163),pt(1,terrace-.04),pt(0,terrace-.04),'#69804c','moss',.44,1);
  const n=Math.max(1,Math.round(len/(full?1.556:3.789)));
  for(let j=0;j<n;j++){
   const [x,,z]=pt(j/n,0);
   if(x<798.7||x>816&&x<823||!full&&i%3===0)continue;
   const r=.776+.173*Math.sin(i+j*3.61),h=.422+.336*Math.abs(Math.cos(i+3*j));
   cobble(p,x,pondY-.133,z,r,h,i*313+j*19,full&&i%3===0);
  }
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
