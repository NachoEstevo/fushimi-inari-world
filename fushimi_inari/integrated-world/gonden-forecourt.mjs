import {plantingMesh} from './omotesando-planting.mjs';

// Approach at iqK2tg-TxbY 05:08–05:15. The little torii, tied papers and
// hedge are seen from the lane. Counts and offsets are inferred. Avoid the
// shrine veranda and the existing planted edge of the service court.
function fortunes(parts,floor,box){
  const {strip,stem,shrub}=parts;
  const near=2.7,far=9.14,x=-4.24;
  for(let i=0;i<11;i++){
    const d=near+(far-near)*(i+.5)/11;
    const y=Math.min(floor(-5.08,d),floor(-4.72,d))-.12;
    shrub(-5.08,y,d,.6,2.46-y+.048*Math.sin(i*1.8),.68,i%2?'#557734':'#637d3c',8);
  }
  for(let i=0;i<5;i++){
    const d=near+(far-near)*i/4;
    const y=floor(x,d)-.13;
    stem([x,y,d],[x,1.51,d],.045,.041,'#857464',5);
    stem([x,y,d],[x,.19,d],.068,.063,'#92928b',6);
  }
  for(let j=0;j<4;j++){
    const h=.53+j*.29;
    stem([x,h,near],[x,h,far],.012,.012,'#777363',4);
    for(let k=0;k<33;k++){
      if((k*71+j*12)%13<2)continue;
      const a=k*3.96+j*5.3;
      const d=near+(far-near)*(k+.5)/33+.042*Math.sin(a);
      const p=(u,v,lift=0)=>[x+.015+.23*u*Math.sin(a+5*u)+lift,h+v,d+u];
      const col=k%3?'#fffdf8':'#e9deca',dy=.071*Math.sin(a*.62);
      for(const sign of [-1,1]){
        const len=sign*(.104+.023*Math.cos(a*1.61+sign)),bend=.023*Math.sin(a+sign*.16)-sign*dy;
        const mid=p(len*.53,bend*.65-.02,.016),rim=p(len*.51,bend*.65+.021,.016);
        strip(p(0,-.016),mid,rim,p(0,.014),col,.86,1.25);
        strip(mid,p(len,bend-.061),p(len+.021,bend-.007),rim,col,1.18,1.44);
      }
      strip(p(-.016,-.023,.009),p(.024,-.021,.009),p(.021,.028,.009),p(-.026,.016,.009),col,.81,1.12);
    }
  }
  box(x-.43,(near+far)/2,.67,(far-near)/2+.12,2.48,'gonden_omikuji');
}

function offerings(parts,floor,box){
  const {stem,strip}=parts,d=2.49,left=5.35,right=6.87;
  const dark='#534034',wood='#99744d',rust='#8f3720';
  for(const x of [left,right]){
    const y=floor(x,d)-.14;
    stem([x,y,d],[x,1.33,d],.044,.044,dark,4);
    stem([x,y,d],[x,-.01,d],.065,.063,'#a6a29d',5);
    stem([x,1.15,d],[x,.74,d-.168],.021,.021,wood,4);
  }
  for(const h of [.06,1.08,1.30])stem([left-.055,h,d],[right+.055,h,d],.039,.039,wood,4);
  strip([left,1.09,d],[right,1.09,d],[right,1.29,d],[left,1.29,d],'#efe0c2',1,.74);
  strip([left,1.09,d+.006],[left+.27,1.09,d+.006],[left+.27,1.29,d+.006],[left,1.29,d+.006],rust,.96,1);
  for(let j=0;j<3;j++){
    const y=.98-j*.306;
    stem([left,y,d],[right,y,d],.018,.018,dark,5);
    for(let k=0;k<6;k++){
      const x=left+(right-left)*(k+.5)/6,h=y-.035-.031*Math.cos(k*1.7+j);
      const red=(k+j)%3?'#ff6321':'#d34b20',z=d+.054+.01*Math.cos(j*2+k);
      stem([x,y,d],[x,h,z],.008,.008,'#efcb7c',3);
      for(const sign of [-1,1]){
        const u=x+sign*.062;
        stem([u,h-.188,z],[u,h,z],.021,.016,red,4);
        stem([u,h-.225,z],[u,h-.177,z],.021,.021,dark,3);
      }
      stem([x-.094,h-.05,z],[x+.094,h-.05,z],.016,.016,red,4);
      stem([x-.107,h,z],[x+.107,h,z],.024,.024,red,4);
      stem([x-.119,h+.022,z],[x+.119,h+.022,z],.014,.014,dark,4);
    }
  }
  box((left+right)/2,d,(right-left)/2+.063,.17,1.33,'gonden_small_torii');
}

function gateTrim(parts,layout,rise){
  const {strip}=parts;
  for(const side of [-1,1]){
    const x=side*layout.pillarSpan/2;
    for(let i=0;i<16;i++){
      const p=(j,h,r)=>[x+Math.cos(j*Math.PI/8)*r,h,Math.sin(j*Math.PI/8)*r];
      strip(p(i,-.36,.39),p(i+1,-.36,.39),p(i+1,.048,.39),p(i,.048,.39),'#b4ac9c',.46,1.17);
      strip(p(i,.048,.39),p(i+1,.048,.39),p(i+1,.061,.31),p(i,.061,.31),'#d6cfc4',.82,1.11);
    }
    // Scalloped metal end straps on the nuki, seen beside the right fox
    // in references/real_photos_precinct_map/02_gonden_hall.jpg.
    for(const sign of [-1,1]){
      const sx=layout.pillarSpan/2.48,sy=layout.height/3.38;
      const point=(r,h,depth=.077)=>[side*r*sx,rise+h*sy,sign*depth*sx];
      for(let j=0;j<6;j++){
        const lip=i=>point(1.59+.012*Math.sin(i*2.88),2.555+i*.17/6);
        const end=i=>point(1.66,2.555+i*.17/6);
        strip(lip(j),end(j),end(j+1),lip(j+1),'#343439',.87,1);
      }
      strip(point(1.61,2.64,.078),point(1.624,2.625,.078),point(1.64,2.64,.078),point(1.624,2.655,.078),'#ee6937',.86,1.16);
    }
  }
}

export function buildGondenForecourt(root,layout,surfaces,level,colliders){
  const [x,z]=layout.center,yaw=layout.yaw+Math.PI;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const floor=(u,d)=>{
    const a=x+c*u+s*d,b=z-s*u+c*d;
    return (surfaces.renderedFloor?.(a,b)??surfaces.terrainHeight(a,b)-.06)-level;
  };
  const box=(u,d,w,h,top,id)=>{
    const bottom=level+Math.min(floor(u-w,d),floor(u,d),floor(u+w,d))-.13;
    colliders.push({type:'box',args:[x+c*u+s*d,z-s*u+c*d,w,h,yaw,bottom,level+top,id]});
  };
  const parts=plantingMesh('Gonden · tied fortunes and miniature torii');
  fortunes(parts,floor,box);
  offerings(parts,floor,box);
  gateTrim(parts,layout,surfaces.height(x,z)-level);
  const mesh=parts.finish();
  // Clip the common hedge core to a level ridge. Retain the projecting
  // leaves and reserve the neutral colour tile for paper, cords and posts.
  const {uv,position}=mesh.geometry.attributes;
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),h=position.getY(i)-1.31;
    if(u<.334)uv.setXY(i,.22,.42);
    if(u>=.334&&u<.666)uv.setY(i,uv.getY(i)*1.72);
    if(u>=.334&&h>0)position.setY(i,1.31+h*(1.52-.58*h));
  }
  mesh.geometry.computeVertexNormals();
  mesh.position.set(x,level,z);mesh.rotation.y=yaw;root.add(mesh);
  return {triangles:mesh.geometry.attributes.position.count/3};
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
