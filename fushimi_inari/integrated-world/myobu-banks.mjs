// Rubble follows the two sides of the private stair (06:56) and the
// downhill edge of the small branch at the turn. Set every face back
// behind the paving and sink it into the actual rendered bank.
const rock=[0x938f81,0x7f7c69,0xa8a692,0x828067,0x888778,0x767663];

function sprays(face,x,y,z,size){
  const seed=x*7+z;
  // A crease splits each lance-shaped leaf into a lit blade and a
  // shadow blade. The shared tip and root need no interior faces.
  const blades=size>.34?9:7;
  for(let j=0;j<blades;j++){
    const t=j*2.4+seed,c=Math.cos(t),s=Math.sin(t);
    const h=size*(.93+.27*Math.cos(t*5));
    const p=(u,v,w)=>[x+(c*u-s*w)*size,y+v*h,z+(s*u+c*w)*size];
    const tip=p(.93+.17*Math.cos(t),.752,.027),base=p(0,-.26,0);
    face([base,p(.391,.946,.078),tip],j%2?0x688636:0x547341);
    face([base,tip,p(.426,.862,-.068)],j%3?0x87a94d:0x9bab5d);
  }
}

function rubble(face,floor,at,from,to,phase){
  const count=Math.ceil((to-from)/.492);
  for(let i=0;i<count;i++){
    const d=from+(i+.5)*(to-from)/count,seed=d*11.7+phase;
    const half=(to-from)/count*.505;
    const [x,,z]=at(.19,d);
    const y=floor(x,z);
    if(!Number.isFinite(y))continue;
    const h=(phase===2?.113:.351)+.093*Math.sin(seed*1.3),b=.354+.069*Math.cos(seed);
    const p=(u,v,w)=>{
      const [a,,c]=at(u,d+half*v);
      return [a,y+w,c];
    };
    const a=p(.032,-1,h+.07*Math.sin(seed)),c=p(.013,.99,h+.024),l=p(b,-1,h*.5),r=p(b,.96,h*.37);
    const u=p(b*.66,-.786,h+.023),v=p(b*.74,.78,h+.078*Math.cos(seed));
    const left=p(b*.8,-1,-.257),right=p(b*.89,1,-.28);
    const tint=rock[(i+phase)%rock.length];
    face([left,right,r,l],tint,.69);face([l,r,v,u],tint,.87);face([u,v,c,a],tint);
    face([p(.014,-1,-.21),left,l,a],tint,.72);face([l,u,a],tint,.93);
    face([right,p(.014,.98,-.23),c,r],tint,.77);face([r,c,v],tint,.88);
    if((i+phase)%3===1){
      const [sx,,sz]=at(.488,d+.061),sy=floor(sx,sz);
      if(Number.isFinite(sy))sprays(face,sx,sy,sz,.337+.066*Math.sin(seed));
    }
  }
}

export function myobuBanks({face},network){
  const {myobuSpur,renderedFloor}=network;
  if(!renderedFloor)return;
  if(myobuSpur)for(const sign of [-1,1]){
    const at=(w,d)=>myobuSpur.at(sign*(myobuSpur.radius+w),d,0);
    rubble(face,renderedFloor,at,sign===1?4.01:3.75,8.73,sign===1?1:4);
  }
  if(network.myobuTurn){
    const edge=(u,d)=>[d,0,.636+u];
    rubble(face,renderedFloor,edge,120.917,123.68,2);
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
