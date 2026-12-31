import * as THREE from 'three';

// Separate the three-storey 1928 school and the eight-storey addition.
// Their footprint vertices and roof datums come from the PLATEAU record
// at (-230.19,-4299.33). Its single LOD1 shell intersects both footways.
// https://www.hulic.co.jp/business/rent/a5ebaad84d92f38bd84e55cb906d8eb3.pdf/download
// https://rissei-hiroba.com/
const school=[
 [-230.57,-4302.48],[-204.01,-4303.32],[-204.36,-4314.47],[-210.33,-4314.29],
 [-210.86,-4331.14],[-204.71,-4331.34],[-205.07,-4342.49],[-210.96,-4342.31],
 [-211.06,-4345.5],[-217.13,-4345.31],[-217.03,-4342.12],[-221.91,-4341.96],
 [-222.02,-4345.29],[-229.61,-4345.05],[-229.5,-4341.72],[-232.57,-4341.63],
 [-232.35,-4334.54],[-233.1,-4334.52],[-232.45,-4309.95],[-230.8,-4310.01]
];
const hotel=[
 [-243.32,-4253.16],[-230.96,-4253.49],[-233.32,-4342.7],[-245.69,-4342.37],
 [-245.5,-4335.26],[-254.04,-4335.03],[-252.89,-4291.37],[-244.02,-4291.61],
 [-243.83,-4272.1],[-245.71,-4272.05],[-245.52,-4264.94],[-243.64,-4264.98]
];
const pale='#d9c9b4',brick='#ac7655',cream='#e8dccc',sill='#766e64',roof='#616367';
const bronze='#594639',iron='#373634';
function wing(p,ring,old,datum){
 const h=old?15.22:30.88;
 const cap=ring.map(([x,z])=>new THREE.Vector2(x,z));
 for(const f of THREE.ShapeUtils.triangulateShape(cap,[])){
  const pts=f.map(i=>[ring[i][0],datum+h,ring[i][1]]);
  p.tri(pts[0],pts[1],pts[2],roof);
 }
 for(let j=0;j<ring.length;j++){
  const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length];
  const d=Math.hypot(x-u,z-v),tx=(u-x)/d,tz=(v-z)/d;
  const at=(s,y,q=0)=>[x+s*tx-tz*q,datum+y,z+s*tz+tx*q];
  function band(a,b,y,r,w,ink,key,k=.85,l=.987){
   p.quad(at(a,y,w),at(b,y,w),at(b,r,w),at(a,r,w),ink,key,k,l);
  }
  function ledge(a,b,y,t,w,ink){
   band(a,b,y,y+t,w,ink);
   for(const k of [y,y+t])p.quad(at(a,k),at(b,k),at(b,k,w),at(a,k,w),ink);
  }
  const historic=old&&j===3;
  const opening=historic||!old&&!j;
  // The portico behind the bridge and the south service door are
  // recessed so both public paths reach their surveyed end points.
  const left=historic?6.831:0,right=historic?11.533:3.035;
  if(opening){
   if(left)band(0,left,-.82,4.4,0,brick);
   band(right,d,-.82,4.4,0,old?brick:bronze);
   const depth=historic?-2.323:-4.317;
   band(left,right,-.649,4.4,depth,cream,'door');
   for(const s of [left,right]){
    p.quad(at(s,-.703),at(s,-.703,depth),at(s,4.4,depth),at(s,4.4),sill);
   }
   p.quad(at(left,4.4),at(right,4.4),at(right,4.4,depth),at(left,4.4,depth),iron);
   if(historic){
    ledge(left-.35,right+.35,3.51,.183,1.31,bronze);
    band(left-.043,right+.043,3.699,4.496,.253,cream,'gate');
    band(left+.426,right-.426,5.773,7.033,.291,cream,'school');
    for(const a of [left-.248,right+.248]){
     band(a-.152,a+.152,-.4,4.43,.195,pale);
     band(a-.134,a+.134,.994,2.286,.217,'#ffdc8a','lamp');
    }
   }
  }else band(0,d,-.82,4.4,0,old?brick:'#544334','masonry',.69,.927);
  band(0,d,4.4,h,0,old?pale:'#b5aa99','grit',.822,1.07);
  ledge(0,d,h-.287,.29,.224,old?cream:bronze);
  if(d<2.368)continue;
  ledge(0,d,4.43,.249,.259,old?cream:bronze);
  if(old){
   for(const h of [5.15,9.617,13.962])ledge(0,d,h,.171,.123,pale);
  }
  const n=Math.max(1,Math.round(d/(old?3.136:3.711))),pitch=d/n;
  const floors=old?2:7,rise=(h-5.09)/floors;
  for(let i=0;i<n;i++){
   const a=i*pitch,b=a+pitch,margin=pitch*(old?.187:.091);
   const l=a+margin,r=b-margin;
   const central=opening&&a<right&&b>left;
   if(!central){
    const door=i%4===0;
    const fabric=(i*3+j*7)%4;
    band(a+.18,b-.18,.076,4.005,.053,door?cream:['#ffefd2','#e7e1d6','#efd9bc','#dbdfd6'][fabric],door?'door':'cafe');
    band(a,a+.209,-.519,4.43,.131,sill);
    if(old&&!door)band(a+.08,b-.08,.066,.804,.069,brick,'masonry');
    if(!old&&!door&&j===1){
     const canvas=['#506453','#d1bd94','#855344','#a29174'][fabric];
     p.quad(at(a,3.192,.864),at(b,3.192,.864),at(b,3.689,.131),at(a,3.689,.131),canvas);
     band(a,b,3.068,3.197,.862,canvas);
     band(a,b,.096,.372,.091,sill,'masonry');
    }
   }
   for(let f=0;f<floors;f++){
    if(historic&&central&&!f)continue;
    const y=4.832+f*rise,top=y+rise*(old?.71:.786);
    band(l-.072,r+.072,y-.076,top+.116,.045,old?bronze:iron);
    const tint=(i+f+j)%5===2?'#f3d7a6':(i+f*3)%3?'#c9ddde':'#abbaba';
    band(l,r,y,top,.061,tint,old?'sash':'high');
    if(!old&&j===1){
     band(a,b,y-.12,y+.06,.185,bronze);
     band(a,b,y+.062,y+.144,.178,sill);
    }
    if(old){
     ledge(l-.109,r+.109,y-.116,.115,.196,sill);
     band(l-.144,r+.144,top+.079,top+.271,.11,cream);
    }
   }
   const w=old?.209:.098;
   band(b-w,b,4.685,h-.26,.088,old?'#e1d2bd':bronze);
   if(old)band(b-w-.069,b-w,4.685,h-.26,.055,sill);
  }
 }
}

export function rissei(p,ground){
 const y=ground(-230.19,-4299.33);
 wing(p,school,true,y);
 wing(p,hotel,false,y);
 // Setback mechanical floors and the low roof joining the old wings.
 p.box(-244.926,y+32.91,-4307.36,13.612,4.02,50.63,'#938d7d',-.026);
 p.box(-238.45,y+31.592,-4297.914,1.33,1.476,77.01,'#776955',-.026);
 p.box(-250.02,y+2.953,-4285.3,11.72,6.396,12.132,'#a39273',-.026);
 p.box(-217.926,y+15.681,-4322.92,10.06,1.002,23.36,'#a19179',-.031);
 for(const side of [-1,1]){
  const x=-218.233;
  p.quad([x,y+17.681,-4312.86],[x,y+17.681,-4331.915],
   [x+side*5.042,y+16.105,-4331.915],[x+side*5.042,y+16.105,-4312.86],roof);
 }
}

const benches=[[-229.366,-4265.91],[-229.66,-4277.512],[-229.827,-4289.2],[-210.1,-4295.625]];
const library=[-211.69,-4255.54,5.04,2.029];
// Small movable stands leave the artificial lawn open for public events.
const stands=[[-217.47,-4255.06,'#ad563c'],[-223.37,-4255.06,'#5f7963']];
export function squareObstacles(block){
 for(const [x,z]of benches)block(x,z,.643,1.879);
 for(const [x,z]of stands)block(x,z,3.13,1.738);
 block(...library);
 block(-205.921,-4295.718,.413,1.82);
 block(-206.691,-4325.697,.685,.702);
 block(-197.473,-4312.896,.63,.636);
}

function market(p,x,z,ink,ground){
 const y=ground(x,z)+.092;
 const legs=[[1,1],[-1,1],[-1,-1],[1,-1]];
 const rim=legs.map(([a,b])=>[x+1.818*a,y+2.289,z+1.228*b]);
 for(let i=0;i<4;i++){
  const [a,b]=legs[i],u=x+a*1.51,v=z+b*.798;
  p.beam([u,y-.061,v],[u,y+2.597,v],.044,cream,4);
  const q=rim[i],r=rim[(i+1)%4];
  p.tri(q,r,[x,y+3.258,z],i%2?'#dfd3b3':cream);
  p.quad(q,r,[r[0],r[1]-.231,r[2]],[q[0],q[1]-.231,q[2]],ink);
 }
 p.box(x,y+.475,z-.492,2.993,.814,.703,ink);
 p.box(x,y+.893,z-.491,3.048,.09,.78,pale);
 p.box(x,y+1.349,z+.652,2.671,.097,.345,bronze);
 for(let i=0;i<12;i++){
  const u=x+(i-5.5)*.203,h=.117+.047*(i%4);
  p.box(u,y+1.39+h*.5,z+.651,.14,h,.129,i%3?cream:ink);
  p.box(u,y+.974,z-.57,.169,.133,.288,i%4?'#bf8d53':'#ebc180');
 }
 p.panel(x,y+1.094,z+.842,3.014,2.186,'cafe',cream,Math.PI);
}

export function square(p,ground){
 // Public plaza, not the adjoining private hotel lobby.
 const offsets=[-232.83,-227.072,-223.143,-219.177,-215.234,-211.214,-207.47,-204.721];
 const rows=[-4302.97,-4299.823,-4296.39,-4292.47,-4288.45,-4284.51,-4280.51,-4276.51,
  -4272.51,-4268.51,-4264.51,-4260.66,-4256.48,-4252.19];
 for(let i=1;i<rows.length;i++)for(let j=1;j<offsets.length;j++){
  const [x,u]=[offsets[j-1],offsets[j]],[z,v]=[rows[i-1],rows[i]];
  const grass=i>2&&i<12&&j>1&&j<6;
  const pt=(x,z)=>[x,ground(x,z)+.083,z];
  const shaded=j===1||i===1;
  p.quad(pt(x,v),pt(u,v),pt(u,z),pt(x,z),grass?'#c8d7b3':'#b8b3a7',grass?'lawn':'grit',
   i===12?.48:shaded?.653:.946,i===13?.49:shaded?.613:.946);
 }
 for(const [x,z,ink]of stands)market(p,x,z,ink,ground);
 for(const [x,z]of benches){
  const y=ground(x,z);
  for(const d of [-.632,.632])p.box(x,y+.293,z+d,.482,.426,.128,iron);
  for(let i=-2;i<=2;i++)p.box(x+i*.118,y+.534,z,.108,.065,1.852,bronze);
 }
 // Library and civic plaques, on the surveyed west side of the water.
 const [x,z,w,h]=library,y=ground(x,z);
 p.box(x,y+1.501,z,w,3.214,h,'#ad9977');
 p.box(x,y+3.132,z,w+.364,.144,h+.308,iron);
 p.panel(x,y+2.668,z-h*.5-.024,1.997,.707,'library',cream,Math.PI);
 p.panel(x,y+1.325,z-h*.5-.021,3.915,1.894,'cafe',cream,Math.PI);
 for(const [x,z,tile,name]of [[-205.921,-4295.718,'garden',1.681],[-206.691,-4325.697,'guide',.711],[-197.473,-4312.896,'marker',.463]]){
  const y=ground(x,z),height=tile==='garden'?1.12:1.486;
  p.box(x,y+height*.5,z,.287,height,name+.04,sill);
  p.panel(x+.151,y+height*.588,z,name,tile==='marker'?.871:tile==='garden'?.639:.435,tile,cream,Math.PI/2);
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
