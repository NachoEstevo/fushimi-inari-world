import * as THREE from 'three';

const red=0xde411b,amber=0xf06620,oxide=0xa53118,cedar=0x78301e;
const ink=0x301f24,shadow=0x17171a,paper=0xfff6ee,brass=0xebad40;
const column=.955,porch=1.931,rear=-1.65;

function veranda({box},out,m){
  const stone=m.entryStoneMat??m.flagstoneMat;
  for(const side of [-1,1]){
    // Rounded foundation with the small opening below the gallery.
    for(const [z,len] of [[-.006,.96],[-1.221,1.036]]){
      const course=new THREE.CylinderGeometry(.263,.274,len,12).rotateX(Math.PI/2);
      course.scale(1,.87,1).translate(.98*side,.004,z);
      out.put(course,stone);
    }
    box(.976*side,.089,-.594,.089,.17,.24,shadow);
    for(let i=-1;i<=1;i++){
      const z=-.59+1.454*i,x=side*1.432;
      box(x,.515,z,.132,.982,.131,red);
      box(x,.085,z,.152,.132,.149,oxide);
      box(x,.922,z,.153,.093,.162,amber);
      box(x+side*.067,.841,z,.017,.087,.079,brass);
      box(x,1.154,z,.072,.28,.066,red);
    }
    for(let i=0;i<3;i++)box(side*(1.112+i*.164),1.004,-.59,.158,.056,3.032,0xe35c24);
    box(1.466*side,.965,-.59,.067,.123,3.024,amber);
    box(1.492*side,1.024,-.59,.026,.022,3.04,brass);
    for(const y of [1.12,1.277]){
      box(1.441*side,y,-.573,.048,.041,3.049,amber);
      box(0,y,-2.043,2.899,.041,.048,amber);
    }
    box(0,.504,side>0?-2.041:.838,.125,.98,.13,red);
    box(.976*side,1.118,.895,.073,.177,.083,red);
    box(1.17*side,1.108,.89,.639,.04,.048,amber);
    box(1.17*side,1.277,.89,.641,.04,.048,amber);
    for(const z of [-2.04,.89]){
      box(side*1.438,1.31,z,.066,.06,.065,brass);
      box(side*1.438,1.344,z,.044,.021,.046,ink);
    }
  }
  box(0,1,-1.884,2.854,.088,.398,amber);
  box(0,.936,-2.061,2.906,.087,.076,red);
  box(0,1.157,-2.04,.059,.28,.065,red);
}

function doorway({box},out,m){
  const gate=.829;
  // Lattice over a recessed, unlit doorway. Broader rails divide two leaves.
  box(0,1.858,.438,1.85,1.704,.079,shadow);
  for(let i=-10;i<=10;i++)
    box(i*.083,1.868,.508,i===0?.053:.022,1.684,.068,i%2===0?0x432925:0x492d28);
  for(let i=0;i<=18;i++)box(0,1.111+.081*i,.511,1.742,.022,.047,0x3a2524);
  for(const y of [1.046,1.811,2.613])box(0,y,.555,1.787,.072,.079,ink);
  for(const side of [-1,1]){
    const x=side*gate;
    box(x,1.79,.538,.07,1.71,.086,ink);
    box(side*.043,1.594,.548,.027,.172,.039,brass);
    for(const y of [1.212,2.356])box(side*.734,y,.559,.182,.047,.033,0x745536);
    box(x*.49,1.016,1.368,.074,.59,.071,ink);
    out.beam([x*.49,1.191,1.368],[x*.49,1.387,1.368],.038,m.goldMat,.024,8);
    out.beam([x*.49,1.387,1.368],[x*.49,1.422,1.368],.044,m.goldMat,.008,8);
  }
  for(const y of [.851,.971,1.093])box(0,y,1.068,1.738,.119,1.162-y*.51,cedar);
  box(0,1.202,1.379,1.78,.041,.074,ink);
}

function screen({box},out,m){
  const span=column*2;
  function panel(side,z,width,count){
    const bar=(u,y,d,w,h,t,c)=>side?box((column+d)*side,y,z+u,t,h,w,c):box(u,y,z+d,w,h,t,c);
    bar(0,.796,-.04,width,.788,.052,paper);
    for(let i=0;i<=count;i++)bar((i/count-.5)*width,.719,0,.026,.57,.051,ink);
    for(let i=0;i<=6;i++)bar(0,.454+i*.087,.003,width,.026,.038,ink);
    for(const y of [.408,1.008,1.151])bar(0,y,.013,width,.065,.079,ink);
    bar(0,1.069,.007,.049,.132,.067,ink);
  }
  panel(0,porch,span,23);
  for(const s of [-1,1]){
    panel(s,1.386,1.092,13);
    box(s*column,.273,1.383,.112,.224,1.178,paper);
    box(s*column,.154,1.369,.156,.151,1.256,oxide);
    box(s*column,.315,1.369,.171,.124,1.347,red);
    for(const y of [.315,1.982,2.421])box(s*column,y,porch+.082,.119,.088,.02,y<1?brass:red);
    out.beam([s*column,.316,porch+.076],[s*column,.316,porch+.112],.049,m.goldMat,.033,8);
    box(s*(column+.288),.108,1.495,.362,.216,.623,0xbcb3a1);
    box(s*(column+.288),.219,1.495,.372,.024,.635,0xe1d9c7);
  }
  out.box(2.184,.078,1.236,0,.039,1.442,m.entryStoneMat??m.flagstoneMat);
  box(0,.176,1.989,2.094,.207,.12,amber);
  box(0,.249,1.962,2.039,.105,.119,paper);
  box(0,.315,1.939,2.075,.106,.162,red);
}

export function byakkoFrame(p,out,m){
  const {box}=p;
  box(0,1.478,-.6,1.856,2.583,2.077,paper);
  for(const s of [-1,1]){
    const x=s*column;
    for(const z of [porch,.478,rear]){
      box(x,1.443,z,.153,2.708,.152,red);
      box(x,2.525,z,.23,.177,.245,oxide);
      box(x,2.631,z,.343,.114,.431,red);
      box(x,2.714,z,.532,.084,.567,amber);
      for(const t of [-1,1]){
        box(x+t*.131,2.775,z,.107,.103,.385,red);
        box(x,2.758,z+t*.235,.151,.127,.117,oxide);
      }
      box(x,2.831,z,.663,.101,.754,red);
    }
    for(const y of [.267,.969,2.239,2.695]){
      box(x,y,-.602,.118,.113,2.201,y<.4?oxide:red);
      if(s===1)box(0,y,rear,1.931,.117,.116,red);
      if(y>2)for(const z of [.478,rear])box(x+s*.079,y,z,.011,.079,.067,brass);
    }
    box(x,2.665,1.17,.125,.098,1.649,red);
    box(x,2.762,1.205,.15,.069,1.642,amber);
  }
  box(0,2.684,.468,1.993,.176,.168,red);
  veranda(p,out,m);doorway(p,out,m);screen(p,out,m);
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
