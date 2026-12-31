const wood='#68402a',seal='#3b2a20',stone='#c1bbb1',dark='#48453f';
const signs={Shinbashi:'shin',Yamato:'yamato',Yūsai:'yusai',Shinmonzen:'monzen',Higashiōji:'border'};

// The two motor bridges with separately mapped footprints flare at
// their ends. Interpolate between the actual surveyed corners, not the
// centreline bounding box, to close both banks without cutting a corner.
function span(b,side){
 if(b.name==='Higashiōji')return [-.054,side<0?-12.22:10.38,b.d+.085,side<0?-9.371:8.277];
 if(!b.ring)return [0,side*b.width*.5,b.d,side*b.width*.5];
 const [i,j]=b.name==='Shinbashi'?(side>0?[1,0]:[3,4]):side>0?[0,9]:[4,5];
 const a=b.ring[i],c=b.ring[j];
 return [b.s(...a),b.t(...a),b.s(...c),b.t(...c)];
}

function parapet(p,at,b,side,q){
 const [a,k,c,t]=q;
 const along=(s,y,w=0)=>at(a+s*(c-a),k+s*(t-k)-side*w,y);
 const length=Math.hypot(c-a,k-t),name=b.name,tatsumi=name==='Tatsumi';
 const rock=name==='Yamato',rail=tatsumi?wood:rock?stone:'#494b47';
 // Keep the main 7.5 m rail centred over its steel stringer. The
 // additional half metre of OSM path is the pair of stone approaches.
 const margin=(tatsumi?(length-7.5)/2:.124)/length;
 const pt=(s,y,w=.101)=>along(margin+(1-2*margin)*s,y,w);
 const n=Math.ceil(length/(tatsumi?1.672:2.09)),wide=tatsumi||rock;
 for(let i=0;i<=n;i++){
  const s=i/n,head=i===0||i===n,r=head?(name==='Yūsai'?.157:.198):wide?.104:.076;
  p.beam(pt(s,.042),pt(s,head?1.163:.982),r,head?stone:rail,4,head);
  if(head){
   p.beam(pt(s,1.103),pt(s,1.196),r*1.072,tatsumi?stone:dark,4,true);
   p.beam(pt(s,.047),pt(s,.187),r*1.18,dark,4);
   if(tatsumi){
    const d=i===n?1:-1,front=i===n?1-margin:margin,s=front+d*.146/length;
    const mark=(u,v)=>along(s,v,.101+u*d*side);
    p.quad(mark(-.107,.244),mark(.107,.244),mark(.107,.958),mark(-.107,.958),'#e3dfd4','tatsumi');
   }
  }
 }
 const y=tatsumi?[.174,.559,.971]:rock?[.217,.909]:[.29,.741,.986];
 for(const h of y){
  const r=wide?(h>.8?.117:.078):h>.8?.068:.039;
  for(let i=0;i<n;i++){
   p.beam(pt(i/n,h),pt((i+1)/n,h),r,rail,4);
   if(!tatsumi)continue;
   if(h>.8)p.beam(pt(i/n,h+.078),pt((i+1)/n,h+.078),r*.397,seal,5);
   for(const dir of [-1,1]){
    const w=.101+dir*r*.724,half=r*.686;
    const end=(i+1)/n;
    p.quad(pt(i/n,h-half,w),pt(end,h-half,w),pt(end,h+half,w),pt(i/n,h+half,w),'#926747','wood',.76,.97);
    if(i&&h>.3){
     const bolt=s=>pt(i/n,h,.101+dir*(r*.724+s));
     p.beam(bolt(-.024),bolt(.009),.028,'#513b27',6,true);
    }
   }
  }
 }
 if(!tatsumi){
  const posts=Math.floor(length/(rock?.36:.226));
  for(let i=1;i<posts;i++){
   const j=i/posts;
   const w=(rock?.062:.018)/length;
   p.quad(pt(j-w,.186),pt(j+w,.186),pt(j+w,.962),pt(j-w,.962),rail);
  }
 }
 const tile=signs[name];
 if(tile){
  const u=.5-side*.541/length,v=1-u;
  p.quad(pt(u,.432,.236),pt(v,.432,.236),pt(v,.853,.236),pt(u,.853,.236),'#eee7d6',tile);
 }
}

// Furukawachō's narrow 1907 stone deck has no railing. Set each long
// slab on a pair of short piers. The upstream Umemiya crossing uses
// the same construction with a wider cap.
function stoneSlabs(p,b,at){
 const r=b.width/2,slabs=3;
 const lip=b.name==='Ipponbashi'?.192:.071;
 for(const sign of [-1,1]){
  const end=sign<0?-lip:b.d+lip;
  const landing=(s,t,h)=>at(end+s*sign,t,h);
  const k=r+.239;
  p.quad(landing(0,-k,-.012),landing(0,k,-.012),landing(.786,k,-.012),landing(.786,-k,-.012),'#9f9c8f','grit');
  p.quad(landing(-.093,-k,-.119),landing(-.093,k,-.119),landing(0,k,-.012),landing(0,-k,-.012),'#77776a','grit');
  p.quad(landing(0,-r,-.258),landing(0,r,-.258),landing(0,r,-.002),landing(0,-r,-.002),'#99958b','grit');
 }
 for(let i=0;i<slabs;i++){
  const u=-lip+(b.d+2*lip)*i/slabs,v=-lip+(b.d+2*lip)*(i+1)/slabs;
  const tint=i===1?'#b0aaa1':'#a5a397';
  const n=Math.max(2,Math.floor((v-u)/.812));
  for(let j=0;j<n;j++){
   const a=u+(v-u)*j/n,c=u+(v-u)*(j+1)/n;
   p.quad(at(a,-r+.03,-.002),at(c,-r+.03,-.002),at(c,r-.03,-.002),at(a,r-.03,-.002),tint,'grit');
   p.quad(at(a,-r,-.261),at(c,-r,-.261),at(c,r,-.261),at(a,r,-.261),'#67645c');
   for(const sign of [-1,1]){
    const k=r*sign,m=k-.03*sign;
    p.quad(at(a,k,-.261),at(c,k,-.261),at(c,k,-.037),at(a,k,-.037),'#938f82','grit');
    p.quad(at(a,k,-.037),at(c,k,-.037),at(c,m,-.002),at(a,m,-.002),'#d9d3c8');
   }
  }
  if(!i)continue;
  p.quad(at(u-.009,-r,-.001),at(u+.009,-r,-.001),at(u+.009,r,-.001),at(u-.009,r,-.001),'#6a6b64');
  for(const t of [-.76*r,.76*r]){
   p.beam(at(u,t,-1.561),at(u,t,-.241),.244,'#757469',4,true);
   p.beam(at(u,t,-1.561),at(u,t,-.864),.249,'#515d46',4);
  }
  p.beam(at(u,-r-.213,-.363),at(u,r+.213,-.363),.236,'#888379',4,true);
  p.beam(at(u,-r-.194,-.228),at(u,r+.194,-.228),.079,'#b3b1a4',4,true);
 }
}

export function drawCrossing(p,b,ground){
 const at=(s,t,y)=>{
  const [x,z]=b.at(s,t);
  return [x,ground(x,z)+b.rise(s)+y,z];
 };
 if(b.name==='Ipponbashi'||b.name==='Umemiya')return stoneSlabs(p,b,at);
 const left=span(b,-1),right=span(b,1);
 const main=b.name==='Higashiōji';
 const n=Math.ceil(b.d/1.363),tatsumi=b.name==='Tatsumi',road=b.name==='Yūsai'||main;
 const k=Math.max(1,Math.round(b.width/2.885));
 function atSpan(i,j,y){
  const t=i/n,u=j/k;
  const half=(a,l)=>a[l]+(a[l+2]-a[l])*t;
  const point=l=>half(left,l)*(1-u)+half(right,l)*u;
  if(!main)return at(point(0),point(1),y);
  // Sidewalks flare toward the junction. The 12.4 m motor carriageway
  // and the two bus lanes keep a constant width through the crossing.
  const dx=j<1?(1-j)*halfFrom(left,t)-j*6.2
   :j>k-1?(j-k+1)*halfFrom(right,t)+(k-j)*6.2
    :(j-1)*12.4/(k-2)-6.2;
  return at(point(0),dx,y);
 }
 function halfFrom(q,t){return q[1]+(q[3]-q[1])*t;}
 for(let i=0;i<n;i++){
  for(let j=0;j<k;j++){
   const foot=road&&(j===0||j===k-1);
   const tile=road&&!foot?'grit':'paving';
   const shade=road?(foot?'#c8c1b3':'#808488'):tatsumi?'#d9d0bd':'#b7afa4';
   p.quad(atSpan(i,j,-.004),atSpan(i,j+1,-.004),atSpan(i+1,j+1,-.004),atSpan(i+1,j,-.004),shade,tile);
  }
  p.quad(atSpan(i,0,-.393),atSpan(i+1,0,-.393),atSpan(i+1,k,-.393),atSpan(i,k,-.393),dark);
  if(main){
   const strip=(a,c,h,tint)=>{
    const q=(j,w)=>at(b.d*j/n,w,h);
    p.quad(q(i,a),q(i,c),q(i+1,c),q(i+1,a),tint,'grit');
   };
   for(const sign of [-1,1]){
    strip(6.054*sign,6.225*sign,.008,'#c9c4b9');
    strip(5.77*sign,5.88*sign,.006,'#fffadf');
   }
   if(i%4===1||i%4===2)strip(-.07,.07,.006,'#fff4d2');
  }
 }
 for(const [j,side,q]of [[0,-1,left],[k,1,right]]){
  for(let i=0;i<n;i++){
   const band=(y,t,s,v,ink,tile)=>p.quad(atSpan(i,j-t*side,y),atSpan(i+1,j-t*side,y),
    atSpan(i+1,j-v*side,s),atSpan(i,j-v*side,s),ink,tile);
   const w=.268*k/b.width;
   band(-.423,0,.112,0,tatsumi?'#5e5148':stone,'grit');
   band(-.361,-.002,-.064,-.002,tatsumi?'#443b33':'#847e73');
   band(.112,0,.112,w,stone,'grit');
   band(.112,w,-.01,w,'#9b9282');
  }
  parapet(p,at,b,side,q);
 }
 if(tatsumi){
  for(let i=-1;i<=1;i++)p.beam(at(.12,i,-.41),at(b.d-.12,i,-.41),.119,'#3a3931',4);
 }
 if(b.name!=='service'&&b.name!=='east path')return;
 // Public bridge to a private doorway. The retained PLATEAU wall stays
 // solid; a narrow threshold stops before entering the house.
 const last=b.name!=='service',s=last?b.d:0,dir=last?-1:1,w=last?.866:1.346;
 const pane=(a,c,h,u,d,ink,tile)=>{
  const f=(t,y)=>at(s+d*dir,dir*t,y);
  p.quad(f(a,h),f(c,h),f(c,u),f(a,u),ink,tile);
 };
 pane(-w,w,-.097,2.698,.113,wood,'wood');
 pane(-w+.089,w-.089,.067,2.296,.197,'#d0a57f','slat');
 pane(-w+.181,w-.181,1.717,2.29,.242,'#cdb593','reed');
 pane(-w-.149,w+.149,2.44,2.655,.611,wood);
 for(const x of [-w+.134,0,w-.134])pane(x-.047,x+.047,.029,2.386,.289,seal);
 for(const t of [-1,1])pane(t*.081-.021,t*.081+.021,.83,1.299,.312,'#ebb361');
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
