import * as THREE from 'three';

// One-bay kasuga-zukuri, cypress bark (national register 102/00004720).
// Gable and shallow forward canopy are separate surfaces. Rip the leading
// boards and all their contrasting lines from the same soffit profiles.
const half=2.12,front=1.05,rear=-2.52,lip=2.92;
const bark=0x503428,cedar=0x9a5632,ink=0x32242a,red=0xc53c1e;
const paper=0xffe6c5,brass=0xf5bf55,copper=0x3a3c40;
function gable(x,z){
  const u=Math.abs(x)/half;
  return 3.05+1.16*(1-u)**2.32+.06*u**5+.088*((z+.735)/1.785)**4;
}
function hood(x,z){
  return 2.89+.395*((lip-z)/(lip-.25))**2+.182*(x/2.24)**6;
}

function sheet(parts,mat,point,up){
  const nx=12,ny=8,v=[],uv=[],index=[];
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
    const [x,y,z]=point(i/nx,j/ny);
    const a=i*(ny+1)+j,b=a+ny+1;
    v.push(x,y+.195,z);uv.push((x+z)*.91,y*.94-z*.89);
    if(i<nx&&j<ny){
      if(up)index.push(a,a+1,b,b,a+1,b+1);
      else index.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  parts.put(geo,mat,false);
}

export function byakkoRoof(p,parts,m){
  const {face,box}=p;
  function bands(n,at,layers){
    const shift=([x,y,z],h)=>[x,y+h,z];
    let a=at(0);
    for(let i=1;i<=n;i++){
      const b=at(i/n);
      for(const [l,h,color] of layers)
        face([shift(a,l),shift(b,l),shift(b,h),shift(a,h)],color);
      a=b;
    }
  }
  const fascia=[[-.104,-.035,red],[-.035,0,paper],[0,.038,cedar],[.038,.166,bark],[.166,.195,ink]];
  for(const sign of [-1,1]){
    const core=(a,b)=>{
      const x=sign*half*a,z=rear+(front-rear)*b;
      return [x,gable(x,z),z];
    };
    sheet(parts,m.roofMat,core,sign>0);
    bands(8,t=>core(1,t),fascia);
    for(const b of [0,1]){
      bands(12,t=>core(t,b),fascia);
      const z=b?front:rear;
      for(let i=0;i<12;i++){
        const x=sign*i*half/12,x1=x+sign*half/12;
        const y=gable(x,z),y1=gable(x1,z);
        // Inner return of the bargeboard. A real gap separates it from the
        // triangular plaster infill behind it.
        face([[x,y-.104,z],[x1,y1-.104,z],[x1,y1-.104,z+(b?-.16:.16)],[x,y-.104,z+(b?-.16:.16)]],red);
      }
    }
    for(let i=0;i<12;i++){
      const x=sign*half*i/12,u=sign*half*(i+1)/12;
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4;
        face([core(i/12,a),core(i/12,b),core((i+1)/12,b),core((i+1)/12,a)],0x9b311a);
      }
      for(const z of [.73,-2.23]){
        const at=(v,delta)=>[v,gable(v,z)+delta,z];
        face([[x,2.93,z],[u,2.93,z],at(u,0),at(x,0)],paper,.71);
        face([at(x,-.14),at(u,-.14),at(u,0),at(x,0)],red);
      }
    }
    for(let i=0;i<27;i++){
      const z=rear+.15+i*(front-rear-.3)/26,y=gable(half,z)-.126;
      box(sign*1.57,y+.002,z,1.02,.055,.071,red);
      box(sign*2.076,y,z,.025,.055,.071,brass);
    }
    box(sign*.137,4.41,-.74,.05,.084,3.57,copper);
    for(const z of [1.051,-2.521]){
      const side=z>0?1:-1;
      box(0,4.443,z,.274,.28,.16,copper);
      box(0,4.62,z,.34,.075,.17,ink);
      box(sign*.111,4.684,z,.063,.066,.068,brass);
      if(sign===1){
        parts.beam([0,4.46,z],[0,4.46,z+.109*side],.072,m.goldMat,.061,8);
        parts.beam([0,4.02,z-.076*side],[0,4.02,z-.014*side],.082,m.goldMat,.062,8);
        box(0,3.635,z-.17*side,.125,.74,.28,red);
      }
    }
  }
  box(0,4.43,-.735,.256,.242,3.61,copper);
  box(0,4.55,-.735,.196,.068,3.63,ink);

  const canopy=(a,b)=>{
    const x=4.48*(a-.5),z=.25+b*(lip-.25);
    return [x,hood(x,z),z];
  };
  sheet(parts,m.roofMat,canopy,true);
  bands(12,t=>canopy(t,1),fascia);
  for(const s of [0,1])bands(8,t=>canopy(s,t),fascia);
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const a=i/12,b=(i+1)/12,c=j/8,d=(j+1)/8;
    face([canopy(a,c),canopy(b,c),canopy(b,d),canopy(a,d)],0xac381b);
  }
  for(let i=-17;i<=17;i++){
    const x=i*.117,y=hood(x,lip);
    box(x,y-.121,2.104,.065,.081,1.461,red);
    box(x,y-.121,2.839,.065,.081,.017,brass);
  }
  for(const s of [-1,1]){
    const x=s*1.01;
    box(x,2.822,-.62,.16,.181,2.665,red);
    for(let i=-1;i<=1;i++){
      const z=-.6+i*1.1;
      box(x,2.921,z,.349,.16,.212,red);
      box(x,2.992,z,.681,.091,.166,red);
    }
  }
  box(0,2.992,2.111,2.87,.23,.197,red);
  box(0,2.678,2.112,2.37,.127,.17,red);
  box(0,2.569,2.119,2.10,.07,.139,red);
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
