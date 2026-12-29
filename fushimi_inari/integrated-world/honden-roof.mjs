import * as THREE from 'three';
import {sweep} from './mountain-landmarks-geometry.mjs';

// Front is +Z. The shrine's published side elevation has a long front
// slope, a short return and an almost vertical rise at the ridge, with the
// crown over the second side bay. Dimensions fitted to the GLB's podium.
// https://inari.jp/en/wp-content/uploads/2016/09/honden_sokumen.jpg
export const roof={rear:-39.61,ridge:-35.433,front:-22.94,half:8.70};
const {rear,ridge,front,half}=roof;
const direction=z=>z>=ridge?1:-1;
export function hondenSoffit(x,z){
  const forward=z>ridge,t=Math.min(1,(z-ridge)/((forward?front:rear)-ridge));
  const shape=.82*Math.pow(1-t,forward?3.05:1.68)+.18*(1-t);
  return 8.505+5.205*shape+.295*(x/half)**4*t*t;
}

// Two smooth runs meeting at the ridge. The lower timber skin faces down.
// UVs follow the bark courses instead of switching axes at the steep pitch.
function pitch(out,mat,edge,top){
  const columns=12,rows=edge===front?24:14,positions=[],indices=[],uv=[];
  const orientation=direction(edge)*(top?1:-1);
  let distance=0,previous=null;
  for(let j=0;j<=rows;j++){
    const z=ridge+(edge-ridge)*j/rows,y=hondenSoffit(0,z);
    if(previous)distance+=Math.hypot(z-previous.z,y-previous.y);
    previous={y,z};
    for(let i=0;i<=columns;i++){
      const x=half*(2*i/columns-1),a=j*(columns+1)+i,b=a+columns+1;
      positions.push(x,hondenSoffit(x,z)+(top?.492:0),z);
      uv.push(x/(top?3.24:1.72),distance/(top?3.24:1.72));
      if(j<rows&&i<columns){
        if(orientation===1)indices.push(a,b,b+1,a,b+1,a+1);
        else indices.push(a,b+1,b,a,a+1,b+1);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  out.put(g,mat,false);
}

function alongPitch(out,mat,x,width,low,high,z0,z1,steps){
  const l=x-width/2,r=x+width/2;
  sweep(out,mat,steps,t=>{
    const z=z0+(z1-z0)*t,y=hondenSoffit(x,z);
    return [[l,y+high,z],[r,y+high,z],[r,y+low,z],[l,y+low,z]];
  });
}

function endTimber(out,mat,z,depth,low,high){
  sweep(out,mat,16,t=>{
    const x=half*(2*t-1),y=hondenSoffit(x,z);
    return [[x,y+high,z+depth/2],[x,y+high,z-depth/2],[x,y+low,z-depth/2],[x,y+low,z+depth/2]];
  });
}

// Gable wall and exposed tie beams. Continue the timber grid already present
// on both sides of the exported plaster core up into the roof space.
function gableWall(out,m,side){
  const x=side*6.023,red=m.vermilionMat;
  const wall=[];
  for(const end of [-38.31,-29.69]){
    const len=end-ridge;
    for(let i=0;i<12;i++){
      const a=ridge+len*i/12,b=ridge+len*(i+1)/12;
      const [l,r]=len*side>0?[a,b]:[b,a];
      const top=z=>hondenSoffit(x,z)+.037;
      wall.push(x,9.17,l,x,top(l),l,x,top(r),r,x,9.17,l,x,top(r),r,x,9.17,r);
    }
    alongPitch(out,red,side*6.117,.272,-.346,.013,Math.min(end,ridge),Math.max(end,ridge),10);
  }
  out.sheet(wall,m.plasterMat);
  for(const z of [-37.16,ridge,-33.7,-32.566]){
    const h=hondenSoffit(x,z)-.17-9.15;
    out.box(.235,h,.224,x+side*.105,9.15+h/2,z,red);
  }
  out.box(.248,.168,4.968,x+side*.123,10.52,-35.028,red);
  out.box(.31,.283,.32,x+side*.13,10.51,ridge,red);
  out.box(.324,.039,.33,x+side*.135,10.58,ridge,m.goldMat);
}

export function* buildHondenRoof(out,m,bark){
  const red=m.vermilionMat,dark=m.blackNemakiMat,gold=m.goldMat;
  for(const zEdge of [rear,front]){
    const sign=direction(zEdge),lo=Math.min(zEdge,ridge),hi=Math.max(zEdge,ridge);
    pitch(out,bark,zEdge,true);pitch(out,red,zEdge,false);
    endTimber(out,bark,zEdge-.056*sign,.128,-.014,.492);
    endTimber(out,dark,zEdge-.045*sign,.144,-.089,.017);
    for(const side of [-1,1]){
      // Continuous end grain, dark verge and gilt bead, mitred at the crest.
      const x=side*half,n=sign>0?22:14;
      alongPitch(out,bark,x-side*.089,.202,-.009,.492,lo,hi,n);
      alongPitch(out,dark,x-side*.067,.168,-.392,.055,lo,hi,n);
      alongPitch(out,gold,x+side*.024,.024,-.344,-.308,lo,hi,n);
      alongPitch(out,red,x-side*.217,.194,-.458,-.09,lo,hi,n);
    }
    yield 'honden:roof';
    // R96 owns the last row of 49 rear rafter ends and their gutter.
    // Connect those heads. On the open gallery side the longer slope
    // presents a second band of pale and gold ends instead.
    for(let j=0;j<49;j++){
      const x=-7.92+j*.33;
      if(sign<0){
        alongPitch(out,red,x,.113,-.32,.044,rear+.24,rear+1.48,3);
      }else{
        alongPitch(out,red,x,.121,-.155,.036,front-4.75,front-.014,4);
        out.box(.124,.146,.065,x,hondenSoffit(x,front)-.095,front+.003,gold);
      }
      if(j%16===0)yield 'honden:rafter';
    }
  }
  // Black lacquer ridge closes both sheets and the two bargeboards.
  out.box(17.49,.548,.67,0,14.213,ridge,dark);
  out.box(17.67,.069,.74,0,14.507,ridge,gold);
  for(const side of [-1,1]){
    gableWall(out,m,side);
    out.box(.30,.66,.89,side*8.61,14.265,ridge,dark);
    out.box(.31,.062,.99,side*8.61,14.602,ridge,gold);
    // Five lateral ties bedded under the splayed roof at the gable.
    for(const z of [-38.3,-36.95,-35.433,-32.566,-29.7]){
      const end=side*7.30,y=hondenSoffit(end,z);
      out.box(2.62,.202,.183,end,y-.204,z,red);
      out.box(.115,.207,.186,side*8.562,y-.204,z,gold);
    }
    yield 'honden:gable';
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
