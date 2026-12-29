// Narrow raised kerb to the west of the ramp. Beyond the closest lantern,
// a strip of low planting and a plain stone fence lead towards Shinme.
// iqK2tg-TxbY 05:46–06:00. Stations and panel spacing are estimates.
export function tamayamaLandingRail({face,box},side,network,colliders){
  const [x0,y0,z0]=side[0];
  const start=side.find(p=>p[2]>-22.55),bend=side.find(p=>p[2]>-17.22);
  const end=side.find(p=>p[2]>-16.45);
  const stone=0xa5a59b,light=0xbeb9aa,shade=0x656963;
  const rail=(a,b,half,tint,low,high,through=false)=>{
    const [x,y,z]=a,[xx,yy,zz]=b;
    const length=Math.hypot(xx-x,zz-z),dx=(xx-x)/length,dz=(zz-z)/length;
    const xy=(p,h,v)=>[p[0]+dz*v,p[1]+h,p[2]-dx*v];
    const ring=[[low,-half],[high,-half],[high,half],[low,half]];
    for(let i=0;i<4;i++){
      const [h,v]=ring[i],[H,V]=ring[(i+1)%4];
      face([xy(a,h,v),xy(b,h,v),xy(b,H,V),xy(a,H,V)],tint,i===1?1.13:.93);
    }
    if(!through)for(const p of [a,b])face(ring.map(([h,v])=>xy(p,h,v)),tint);
  };
  const south=[93.013,network.height(93.201,-29.26),-29.26];
  const move=([x,y,z],w)=>[x+w,y,z];
  const kerb=[south,[x0,y0,z0],start,bend,end].map(p=>move(p,-.04));
  for(let i=1;i<kerb.length;i++){
    rail(kerb[i-1],kerb[i],.097,shade,-.44,.041);
    rail(kerb[i-1],kerb[i],.099,light,.04,.111);
  }
  // Run the posts through the stone footing, set back from the walk.
  // The separate railing at Shinme owns the last angled bay.
  const first=[x0-.53,y0,z0+.46],last=move(bend,-.57);
  let prev;
  for(let i=0;i<=5;i++){
    const x=first[0]+(last[0]-first[0])*i/5;
    const z=first[2]+(last[2]-first[2])*i/5;
    const y=network.height(93.488,z)-.19,p=[x,y,z];
    const side=i===0||i===5?.224:.152;
    box(x,y+.016,z,side,2.205,side,stone);
    box(x,y+1.128,z,side+.008,.046,side+.008,light);
    if(prev){
      rail(prev,p,.235,shade,-1.214,.06);
      rail(prev,p,.259,stone,.06,.15);
      rail(prev,p,.051,stone,.386,.482,true);
      rail(prev,p,.074,light,.894,1.014,true);
    }
    prev=p;
  }
  const dx=last[0]-first[0],dz=last[2]-first[2];
  colliders.push({type:'box',args:[first[0]+dx/2,first[2]+dz/2,.122,Math.hypot(dx,dz)/2+.11,
    Math.atan2(dx,dz),y0-1.25,last[1]+1.04,'tamayama_terrace_fence']});
  // Metal grille and its stone channel at the foot of the ramp.
  const edge=(x,d=-.008)=>[x,network.height(x,-30.211+(94.156-x)*.02)+d,-30.211+(94.156-x)*.02];
  const l=edge(93.09),r=edge(94.142);
  rail(l,r,.098,0x282e2c,-.025,.015);
  for(let i=0;i<=19;i++){
    const p=edge(l[0]+(r[0]-l[0])*i/19);
    // The top of each slat is four millimetres above the channel.
    // Fold each exposed ridge into it. Its bottom is buried.
    const pt=(u,v,h)=>[p[0]+u,p[1]+h,p[2]+v];
    for(const s of [-1,1])face([pt(.01*s,-.091,.014),pt(.01*s,.091,.014),
      pt(0,.091,.019),pt(0,-.091,.019)],0x696f6b,s<0?.88:1.13);
  }
  rail([94.213,r[1]-.005,r[2]-.097],[94.121,network.height(94.121,-29.316),-29.316],.074,shade,-.062,.013);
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
