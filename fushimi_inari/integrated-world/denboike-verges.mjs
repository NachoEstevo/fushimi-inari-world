import {precinctPanels} from './precinct-timber-panels.mjs';

// The hillside, border stones and leaf litter share one opaque batch. Keep
// them separate from the walk owner so a leaf can never become a floor.
const granite=[0x8c8b75,0x6c705b,0x928672,0x70675c,0x787b6a];
const evergreen=[0x455e35,0x566d3d,0x374f36,0x3e5f41,0x5c7136];
const wave=t=>.5+.5*Math.sin(t);

function gravel(face,lane,side){
  const {point,run,count,height,half,base,south}=lane;
  const outer=t=>half+.17+.06*wave(t*6.5+side);
  const bed=(u,t)=>{
    const [x,z]=point(side*u,t);
    const f=(u-half)/(outer(t)-half);
    const soil=base(x,z),y=Math.min(height(t)-.009,soil+.085);
    return [x,y+(soil-.022-y)*f,z];
  };
  for(let i=0;i<count*2;i++){
    const a=run*i/2,b=run*(i+1)/2;
    const inner=t=>bed(half,t),edge=t=>bed(outer(t),t);
    face([inner(a),inner(b),edge(b),edge(a)],i%3?0x6d6757:0x777364,south?.71:.89);
    // Dark crease where wet earth meets the stone edge.
    const seam=t=>{
      const [x,z]=point(side*(half+.001),t);
      return [x,height(t)-.007,z];
    };
    face([seam(a),seam(b),inner(b),inner(a)],0x494034);
    for(let j=0;j<2;j++){
      const seed=2*i+j,t=a+(b-a)*(.225+j*.46),u=half+.045+.075*wave(seed*4.2+side);
      const r=.017+.029*wave(seed*6.84),p=(du,dv)=>bed(u+r*du,t+r*dv);
      const tip=p(.2,-.21);tip[1]+=r*.67;
      const ring=[p(-1,.2),p(-.2,.93),p(.94,-.2),p(.1,-1)];
      for(let k=0;k<4;k++)face([ring[k],ring[(k+1)%4],tip],granite[seed%5]);
    }
    if((i+side)%3!==0)continue;
    const t=(a+b)/2,u=half-.058-.09*wave(3.4*i);
    const leaf=(dx,dz,h)=>{
      const [x,z]=point(side*(u+dx),t+dz);
      return [x,height(t+dz)+h,z];
    };
    const start=leaf(-.042,-.036,.005),tip=leaf(.049,.041,.010),mid=leaf(.005,.003,.018);
    for(const s of [-1,1]){
      const wing=leaf(.021*s,-.018*s,.004);
      face([start,wing,mid],i%2?0x966738:0x835134);
      face([mid,wing,tip],i%2?0xb88d4b:0xa4683b);
    }
  }
}

function fronds(face,x,y,z,seed){
  for(let i=0;i<9;i++){
    const a=seed+i*2.4,c=Math.cos(a),s=Math.sin(a);
    const r=.14+.19*wave(a),h=.11+.25*wave(a*1.8);
    const p=(t,w,lift)=>[x+c*r*t+s*w,y+h*lift,z+s*r*t-c*w];
    const base=p(0,0,-.17),mid=p(.47,0,1),tip=p(1,0,.6);
    for(const side of [-1,1]){
      const wing=p(.51,side*.031,.84);
      face([base,wing,mid],evergreen[i%5],.59);
      face([mid,wing,tip],evergreen[(i+2)%5],side===1?1.24:.85);
    }
  }
}

// Sasa-like sprays. Two opaque facets meet along the midrib, with a
// slightly rolled edge. Lower shoots sit in the shade of the upper ones.
const blades=[0x648043,0x739342,0x4d763e,0x588052,0x869749];
export function blade(face,[x,y,z],angle,length,pitch,seed,light){
  const c=Math.cos(angle),s=Math.sin(angle),roll=.10*Math.sin(seed*5);
  const tip=[x+c*length,y+pitch*length,z+s*length];
  const tint=blades[seed%blades.length];
  for(const side of [-1,1]){
    const t=.40+.07*side,w=side*(.125+.058*wave(seed));
    const edge=[x+length*(t*c-w*s),y+length*(pitch*t+.079+side*roll),z+length*(t*s+w*c)];
    face([[x,y,z],edge,tip],tint,light*(side===1?1.13:.81));
  }
}

// Six staggered shoots use the old solid shrub's 72 triangles. Each root
// follows the bank independently, leaving views through to the cedar grove.
export function understory(face,x,z,base,size,seed){
  for(let i=0;i<6;i++){
    const id=seed*6+i,a=seed*3.7+i*2.4,c=Math.cos(a),s=Math.sin(a);
    const spread=.11+.26*wave(id*7.4),rx=x+spread*c,rz=z+spread*s;
    const y=base(rx,rz)-.053,h=size*(.51+.49*wave(id*4.8));
    const lean=.19+.32*wave(id*3.61);
    const stem=(t,w=0)=>[rx+lean*c*t-w*s,y+t*h,rz+lean*s*t+w*c];
    face([stem(0,-.012),stem(0,.012),stem(1,.005),stem(1,-.005)],0x5f6937,.69);
    for(let j=0;j<5;j++){
      const k=id*5+j,t=.34+.165*j;
      const angle=a+(j===4?0:(j%2?1:-1)*(1.64-.23*j+.3*Math.sin(k)));
      const length=(.28+.17*wave(k*17))*(.75+.27*h);
      const pitch=-.42+.19*j+.17*Math.sin(k*4.1);
      blade(face,stem(t),angle,length,pitch,k,.49+.82*t);
    }
  }
}

export function buildDenboikeVerges(root,lanes,materials){
  const panels=precinctPanels();
  for(const lane of lanes){
    const {base,site,south,point,half,depth}=lane;
    for(const side of [-1,1]){
      gravel(panels.face,lane,side);
      for(const [i,t] of [.36,.7,.97].entries()){
        const [x,z]=point(side*(half+.39+.24*wave(i+side)),depth*t);
        fronds(panels.face,x,base(x,z),z,i*3+side);
      }
    }
    for(let i=0;i<10;i++){
      const offset=i%5-2,row=Math.floor(i/5);
      const [x,z]=site.world(offset*1.36+row*.65,-(south?6.24:4.05)-1.08*row-.42*wave(i));
      understory(panels.face,x,z,base,.67+.53*row+.47*wave(i*5),i+(south?10:0));
    }
  }
  panels.finish(root,materials,'Denboike · gravel margins and understory');
  root.children.at(-1).castShadow=false;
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
