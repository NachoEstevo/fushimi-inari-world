import * as THREE from 'three';
import {zodiacTriangles} from './gehaiden-zodiac.mjs';

// From left to right when standing outside the respective face of Gehaiden.
// https://fushimiinari-guide.com/gehaiden/ (鉄灯篭の場所). The GLB's +Z
// faces west, towards Rōmon. Distances retain the existing mounting points.
export const lanternSeats=[
  ...['cancer','aries','gemini','leo'].map((sign,i)=>({sign,x:-4.2+i*2.8,z:-8.85,yaw:0})),
  ...['sagittarius','taurus'].map((sign,i)=>({sign,x:5.55,z:-10.85-3.3*i,yaw:Math.PI/2})),
  ...['scorpio','capricorn','virgo','pisces'].map((sign,i)=>({sign,x:4.2-i*2.8,z:-16.15,yaw:Math.PI})),
  ...['aquarius','libra'].map((sign,i)=>({sign,x:-5.55,z:-14.15+3.3*i,yaw:-Math.PI/2})),
];

export function gehaidenLampLocations(matrix){
  return lanternSeats.map(({x,z})=>new THREE.Vector3(x,5.321,z).applyMatrix4(matrix).toArray());
}

function lanternCase(sign){
  const positions=[];
  const tri=(a,b,c)=>positions.push(...a,...b,...c);
  const quad=(a,b,c,d)=>{tri(a,b,d);tri(b,c,d);};
  // A genuinely open circular window. The lamp is a separate inner body.
  const frame=(a,r)=>{
    const u=Math.cos(a),v=Math.sin(a);
    return [u*r,v*r,.15];
  };
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
    const rim=t=>frame(t,.138/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))));
    quad(frame(a,.1125),rim(a),rim(b),frame(b,.1125));
  }
  const shape=zodiacTriangles(sign);
  for(let i=0;i<shape.length;i+=2)positions.push(shape[i],shape[i+1],.1509);
  // Stop light leaking around the bezel. A band of diamonds filters the
  // small aperture just below the cap. Side faces use diagonal iron strips.
  for(let k=0;k<4;k++){
    const cos=Math.cos(k*Math.PI/2),sin=Math.sin(k*Math.PI/2);
    const at=(x,y,z=.15)=>[x*cos+z*sin,y,z*cos-x*sin];
    function strip(x0,y0,x1,y1,r=.005){
      const t=r/Math.hypot(x1-x0,y1-y0),u=(y1-y0)*t,v=(x0-x1)*t;
      quad(at(x0+u,y0+v),at(x1+u,y1+v),at(x1-u,y1-v),at(x0-u,y0-v));
    }
    for(let i=0;i<9;i++){
      const x=-.135+i*.03;
      strip(x,.137,x+.03,.181,.004);strip(x,.181,x+.03,.137,.004);
    }
    if(k)for(let i=-4;i<=4;i++){
      const d=i*.059;
      for(const s of [-1,1]){
        const a=Math.max(-.139,d-.139),b=Math.min(.139,d+.139);
        strip(a,s*(a-d),b,s*(b-d),.0065);
      }
    }
    // Curled corners on the four-sided rain cap, with visible thickness.
    for(const side of [-1,1]){
      const tip=at(side*.227,.246,.227),end=at(side*.189,.203,.189),mid=at(0,.197,.198);
      tri(at(0,.262,0),mid,end);tri(tip,end,at(side*.16,.225,.143));
      quad(at(0,.184,.198),at(side*.194,.191,.194),end,mid);
      quad(tip,at(side*.227,.235,.227),at(side*.194,.191,.194),end);
    }
    for(const y of [-.143,.137,.187]){
      quad(at(-.15,y-.008),at(.15,y-.008),at(.15,y+.008),at(-.15,y+.008));
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(positions.length/3*2),2));
  g.computeVertexNormals();
  return g;
}

export function buildGehaidenLantern({box,add},{x,z,yaw,sign},iron,screen){
  const y=5.321;
  add(lanternCase(sign).rotateY(yaw).translate(x,y,z),iron);
  box(.274,.337,.274,x,y+.021,z,screen);
  box(.305,.032,.305,x,y-.151,z,iron);
  box(.344,.024,.344,x,y+.187,z,iron);
  for(const i of [-1,1])for(const j of [-1,1]){
    box(.028,.351,.028,x+i*.145,y+.018,z+j*.145,iron);
    const foot=new THREE.BoxGeometry(.039,.133,.039).rotateZ(i*.29).rotateX(-j*.29);
    add(foot.translate(x+i*.162,y-.197,z+j*.162),iron);
  }
  add(new THREE.TorusGeometry(.037,.009,4,10).rotateY(yaw).translate(x,y+.284,z),iron);
  box(.018,1.035,.018,x,y+.802,z,iron);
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
