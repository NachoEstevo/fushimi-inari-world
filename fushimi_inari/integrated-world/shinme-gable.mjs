import * as THREE from 'three';

// The upper bargeboards turn up above a second narrow awning. Fine offsets
// are estimates from the October 2016 view in asobikokoro2/201610090000
// and the lattice close-up at nabesan.cloudfree.jp (IMG_1481).
const cinnabar=0xe84921,orange=0xff7333,shadow=0x762716,green=0x2b6958;
const roof=0x3c4845,charcoal=0x242f30,white=0xfffbee,gilt=0xe8af50;

function pendant({face},x,y,z){
  // A hollow lozenge, with the small cross-shaped central cut.
  for(let i=0;i<4;i++){
    const a=Math.PI*i/2,b=a+Math.PI/2;
    const pt=(t,r)=>[x+r*Math.sin(t),y+r*Math.cos(t),z];
    face([pt(a,.271),pt(b,.271),pt(b,.188),pt(a,.188)],orange);
    face([pt(a,.182),pt(b,.182),pt(b,.122),pt(a,.122)],charcoal);
    const p=(u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,y-Math.sin(a)*u+Math.cos(a)*v,z-.004];
    face([p(-.063,.128),p(.063,.128),p(.029,.028),p(-.029,.028)],gilt);
  }
}

export function shinmeGable(boards,out,p,front,back,half){
  const {face,box}=boards;
  const left=front-.709,right=back+.483,width=half+.759;
  const height=u=>5.723-2.295*(1.612*u-.612*u*u)+.24*u**8;
  const steps=13;
  const ridge=new THREE.CylinderGeometry(.108,.108,right-left+.19,8).rotateX(Math.PI/2);
  out.put(ridge.translate(0,5.756,(left+right)/2),p.dark);
  for(const side of [-1,1]){
    const plane=(t,z,h)=>[side*t*width,height(t)+h,z];
    for(let i=0;i<steps;i++){
      const a=i/steps,b=(i+1)/steps;
      const top=[plane(a,left,0),plane(b,left,0),plane(b,right,0),plane(a,right,0)];
      if(side>0)top.reverse();
      out.sheet([...top[0],...top[1],...top[2],...top[0],...top[2],...top[3]],p.roof);
      face([plane(a,left,-.158),plane(b,left,-.158),plane(b,right,-.158),plane(a,right,-.158)],shadow,.64);
      for(const z of [left,right]){
        const band=(h,d,c)=>face([plane(a,z,h),plane(b,z,h),plane(b,z,d),plane(a,z,d)],c);
        band(0,-.036,roof);band(-.036,-.137,charcoal);band(-.137,-.191,green);
        band(-.191,-.296,side<0?cinnabar:orange);
        band(-.296,-.32,shadow);
        const up=z===left?.12:-.12;
        face([plane(a,z,-.32),plane(b,z,-.32),plane(b,z+up,-.32),plane(a,z+up,-.32)],shadow);
      }
    }
    const y=height(1);
    box(side*width,y-.081,(left+right)/2,.053,.166,right-left,roof);
    box(side*(width-.06),y-.227,(left+right)/2,.114,.124,right-left-.15,shadow);
    // Exposed purlins under the upturned side eaves.
    for(let i=0;i<13;i++){
      const z=left+.178+(right-left-.356)*i/12;
      const start=side*(width-.654),end=side*(width-.038);
      const low=y-.348,high=y-.238;
      for(const v of [z-.037,z+.037])
        face([[start,low,v],[end,low,v],[end,high,v],[start,high,v]],cinnabar);
      face([[start,low,z-.037],[end,low,z-.037],[end,low,z+.037],[start,low,z+.037]],shadow);
      face([[end,low,z-.037],[end,low,z+.037],[end,high,z+.037],[end,high,z-.037]],white);
    }
    for(const z of [front,back]){
      const sign=z===front?-1:1;
      const pt=(u,h)=>[side*u*width,h,z];
      for(let i=0;i<10;i++){
        const a=half/width*i/10,b=half/width*(i+1)/10;
        face([pt(a,3.223),pt(b,3.223),pt(b,height(b)-.116),pt(a,height(a)-.116)],white,.92);
      }
      const a=.86*half/width;
      const wood=(t,h)=>[t*width*side,h,z+sign*.081];
      face([wood(0,4.89),wood(a,3.715),wood(a,3.911),wood(0,5.093)],cinnabar);
      box(side*(half-.082),3.293,z,.31,.194,.332,orange);
      box(side*(half-.082),3.435,z,.431,.098,.402,shadow);
    }
  }
  for(const z of [front,back]){
    const sign=z===front?-1:1;
    box(0,4.293,z+sign*.045,.177,1.97,.173,cinnabar);
    box(0,3.667,z+sign*.05,half*2.12,.183,.216,cinnabar);
    box(0,3.528,z+sign*.051,half*2.07,.094,.194,shadow);
  }
  pendant(boards,0,4.865,left-.013);
  // Slender front rain hood above the glass, on short square corbels.
  const e=front-.724;
  face([[-2.152,3.43,front],[2.152,3.43,front],[2.152,3.274,e],[-2.152,3.274,e]],roof);
  face([[-2.117,3.359,front],[2.117,3.359,front],[2.117,3.203,e],[-2.117,3.203,e]],shadow);
  box(0,3.246,e,4.318,.109,.075,charcoal);
  box(0,3.281,e-.027,4.333,.032,.041,green);
  for(let i=-9;i<=9;i++){
    const x=i*.225;
    box(x,3.166,front-.36,.073,.1,.624,orange);
    face([[x-.036,3.121,e+.046],[x+.036,3.121,e+.046],[x+.036,3.211,e+.046],[x-.036,3.211,e+.046]],white);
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
