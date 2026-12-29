import * as THREE from 'three';

// Small painted reliefs drawn from 11_naihaiden.jpg, in the plane of the
// beam. The scrolls and feathers are simplified by hand. All colours and
// contours share one opaque draw, including the two bracket foxes.
const pine='#17634d',jade='#3b9d83',mint='#90cab0',plum='#552c38';
const ink='#1f1b22',gilt='#eba841',shu='#d24627',pearl='#fff1cf';
const blue='#315f92',coral='#ff7763',black='#201818';
const tau=Math.PI*2;

export function carvedFrieze(group){
  const p=[],rgb=[],index=[],palette=new Map();
  let side=1;
  function vertex(x,y,z,tint,f){
    if(!palette.has(tint))palette.set(tint,new THREE.Color(tint));
    const c=palette.get(tint);
    rgb.push(c.r*f,c.g*f,c.b*f);p.push(side*x,y,z);
    return p.length/3-1;
  }
  function tri(a,b,c){if(side===1)index.push(a,b,c);else index.push(b,a,c);}
  // The raised spine and darker lip give each leaf a bevel.
  function relief(x,y,z,w,h,turn,tint,n=10,d=.021){
    const c=Math.cos(turn),s=Math.sin(turn);
    const a=vertex(x,y,z+d,tint,1.35);
    for(let i=0;i<n;i++){
      const u=w*Math.cos(tau*i/n),v=h*Math.sin(tau*i/n);
      vertex(x+c*u-s*v,y+s*u+c*v,z,tint,.69+.19*v/h);
      tri(a,a+1+i,a+1+(i+1)%n);
    }
  }
  function ribbon(points,z,width,tint,taper=.15){
    const n=points.length;
    let a;
    for(let i=0;i<n;i++){
      const [x,y]=points[i],u=points[Math.max(0,i-1)],v=points[Math.min(n-1,i+1)];
      const dx=v[0]-u[0],dy=v[1]-u[1],r=width*(1-(1-taper)*i/n)/Math.hypot(dx,dy);
      const b=vertex(x-dy*r,y+dx*r,z,tint,1.18);
      vertex(x+dy*r,y-dx*r,z+.004,tint,.67);
      if(i){tri(a,a+1,b);tri(b,a+1,b+1);}
      a=b;
    }
  }
  function curl(x,y,z,r,angle,tint){
    const path=[];
    for(let j=0;j<18;j++){
      const a=angle+j*.435,len=r*(1-j/22);
      path.push([x+Math.cos(a)*len,y+Math.sin(a)*len]);
    }
    ribbon(path,z,.26*r,tint,.52);
  }
  function rooster(){
    const z=-23.284;
    // Long curled tail, tucked wing and red comb.
    for(let j=0;j<5;j++){
      const path=[];
      for(let i=0;i<=13;i++){
        const t=i/13;
        path.push([.207+.29*t+.38*t*t+j*.034,
          7.883+(.62-.061*j)*Math.sin(Math.PI*t)+.116*(1-t)]);
      }
      ribbon(path,z+j*.006,.05,[ink,gilt,pine,plum,mint][j],.33);
    }
    relief(.579,8.039,z+.047,.236,.159,-.39,ink,14);
    relief(.594,8.055,z+.059,.201,.152,-.47,shu,14);
    for(let j=0;j<6;j++)relief(.56+.047*j,8.03+.014*j,z+.073+j*.003,.082,.025,.68, [blue,jade,gilt][j%3],6,.008);
    relief(.632,8.158,z+.083,.116,.138,.71,coral);
    for(let j=0;j<4;j++)relief(.635+j*.035,8.251+.041*Math.sin(j),z+.115,.026,.049,j*.18,shu,7);
    relief(.761,8.149,z+.106,.066,.042,-.12,gilt,3);
    relief(.68,8.18,z+.119,.021,.022,0,black,8,.009);
    relief(.709,8.068,z+.101,.03,.058,.09,shu,7);
  }
  function leaves(){
    for(let j=0;j<13;j++){
      const x=.244+j*.127,y=7.61+.124*(1-j/12)+.026*Math.cos(j*7);
      const length=(.121+.051*Math.sin(j*20.5))*(1-.34*j/12),angle=.434+Math.sin(j*9.81)*.81;
      relief(x,y,-23.207+j*.002,length*1.18,.087,angle,ink,9);
      relief(x,y+.012,-23.192+j*.002,length,.072,angle,j%2?jade:pine,8);
      const dx=Math.cos(angle)*length*.84,dy=Math.sin(angle)*length*.84;
      ribbon([[x-dx,y+.02-dy],[x,y+.023],[x+dx,y+.011+dy]],-23.144,.009,mint);
      if(j%4===1){
        for(let k=0;k<5;k++)relief(x+.048*Math.cos(tau*k/5),y+.093+.047*Math.sin(tau*k/5),-23.14,.036,.031,k,blue,6,.011);
        relief(x,y+.092,-23.131,.024,.024,0,pearl,8,.012);
      }
    }
  }
  function bracket(){
    const z=-22.707;
    // The little fox sits in a dark mortise under a painted cloud cap.
    relief(1.02,7.135,z,.368,.17,0,shu,12);
    relief(1.02,7.119,z+.019,.277,.124,0,black,10);
    relief(.998,7.115,z+.036,.106,.046,.32,pearl,9,.008);
    relief(.888,7.162,z+.04,.048,.042,0,pearl,6,.012);
    relief(.882,7.198,z+.054,.028,.041,.4,pearl,3,.009);
    relief(.843,7.156,z+.055,.041,.018,-.2,pearl,3,.008);
    ribbon([[1.077,7.127],[1.135,7.096],[1.196,7.118],[1.219,7.18]],z+.059,.039,pearl);
    for(const u of [.93,1.054])ribbon([[u,7.104],[u-.017,7.057],[u-.052,7.041]],z+.055,.013,pearl,.25);
    for(const u of [.629,1.411]){
      curl(u,7.069,z+.03,.065,.51,blue);
      curl(u,7.069,z+.038,.048,.51,pearl);
    }
    ribbon([[.64,7.309],[.85,7.278],[1.17,7.278],[1.412,7.309]],z+.011,.024,jade,1);
    for(const x of [.88,1.02,1.16])relief(x,7.276,z+.024,.031,.015,0,pearl,6,.005);
  }
  for(side of [-1,1]){
    rooster();leaves();bracket();
    curl(2.168,7.48,-23.025,.117,-1.75,ink);
    curl(1.882,7.493,-23.031,.068,2.34,ink);
    ribbon([[2.511,7.556],[2.42,7.537],[2.334,7.418],[2.172,7.36]],-23.008,.021,ink);
    ribbon([[2.231,7.592],[2.104,7.571],[1.987,7.46],[1.877,7.414],[1.75,7.47],[1.687,7.527]],-23.017,.024,ink,.51);
    curl(2.376,6.98,-22.731,.056,-.6,ink);
    for(const y of [7.484,8.314]){
      ribbon([[.003,y],[.085,y+.043],[.162,y-.002],[.298,y+.072]],-23.003,.019,y>8?black:blue);
    }
    for(const x of [1.74,2.77,3.62,4.37])curl(x,6.647,-24.977,.046,.93,ink);
  }
  side=1;
  for(const [i,c]of [jade,pearl,blue,pearl,pine].entries())relief(0,7.586,-23.019+i*.012,.138-.024*i,.175-.028*i,0,c,4,.009);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geometry.setIndex(index);geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({name:'Naihaiden · polychrome carving',
    vertexColors:true,roughness:.64,metalness:.05,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name=material.name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  return index.length/3;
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
