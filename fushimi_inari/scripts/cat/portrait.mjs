// A seated silver tabby, in millimetres. The head turns independently of
// the authored sniff and grooming poses, the ears retain their own joints.
import {MathUtils} from 'three';
import {shade} from '../visitors/sculpture.mjs';
const head='Mugi_head_gaze',silver='#92939b',cool='#575d68',ink='#272333',cream='#fff5dd';
const ease=MathUtils.smoothstep;
const rows=[
 [203,0,0,-171],[209,26,27,-175],[218,42,43,-174],[230,54,51,-172],
 [243,62,56,-169],[256,64,57,-167],[270,62,56,-166],[281,58,53,-164],
 [294,51,48,-161],[305,42,39,-159],[314,28,24,-158],[320,0,0,-157]
];
function surface(x,y){
 const i=Math.min(rows.length-1,Math.max(1,rows.findIndex(r=>r[0]>=y)));
 const [a,w,d,z]=rows[i-1],[b,W,D,Z]=rows[i],t=(y-a)/(b-a);
 const depth=MathUtils.lerp(d,D,t),width=Math.max(1,MathUtils.lerp(w,W,t));
 return MathUtils.lerp(z,Z,t)-depth*Math.sqrt(Math.max(.05,1-(x/width)**2));
}
function coat(x,y,z){
 const t=Math.abs(x);
 const bib=(1-ease(y,217,247))*ease(-z,139,185);
 const mask=(1-ease(t,3+Math.max(0,262-y)*.34,19+Math.max(0,262-y)*.32))*ease(-z,183,216);
 const glow=(1-ease(y,231,255))*(1-ease(t,42,57))*ease(-z,140,198);
 const white=Math.max(.87*bib,glow,mask);
 const value=(.85+ease(y,247,314)*.2)*(1-.18*ease(z,-158,-105));
 const color=shade(silver,value),light=shade(cream,.94);
 return color.map((v,k)=>MathUtils.lerp(v,light[k],white));
}

// Blink morph. Close onto one curved dark line and retract the pupil
// and catchlights just under the eyelid as it closes.
export function closedEye(x,y,z){
 const dx=(Math.abs(x)-24)/16;
 const h=258.1+1.55*dx+2.65*(1-dx*dx);
 const depth=surface(x,y)-z;
 const rim=depth<2.3;
 return [0,h-y+(rim?.064*(y-260):0),surface(x,h)-z-(rim?2.24:.32)];
}
function eye({grid},s){
 const iris='#d1a453';
 function disc(cx,cy,rx,ry,sections,n,skew=0){
  grid(sections.length,n,(i,j,a)=>{
   const [r,depth,c]=sections[i],u=r*Math.cos(a),v=r*Math.sin(a);
   const x=cx+rx*u,y=cy+ry*v+skew*u*s;
   const color=typeof c==='function'?c(v):c;
   return [[x,y,surface(x,y)-depth],color,head];
  });
 }
 disc(s*24,260,16,12.8,[
  [0,4.6,iris],[.68,3.9,v=>shade(iris,1.16-.62*v)],
  [.84,3.4,v=>shade(iris,.86-.55*v)],[.87,2.2,ink],[1,1.8,ink]
 ],12,1.55);
 disc(s*23,260.35,8.8,10,[[0,6.1,'#221d28'],[.79,5.6,'#272231'],[1,5.25,'#483328']],10,.45);
 disc(s*23.2+3.3,264.5,2.64,2.84,[[0,7.28,'#ffffff'],[1,7.15,'#fffaf3']],7);
 disc(s*23.2-3.4,256.5,1.06,1.12,[[0,6.92,'#fbd796'],[1,6.89,'#ffe4ba']],5);
}

function ear({grid},s){
 const bone=s<0?'Mugi_ear_l':'Mugi_ear_r';
 const levels=[
  [270,39,23,20,-159,.04],[288,42,23,15,-155,.33],
  [310,47,17,10,-150,.82],[331,54,9,6,-144,1],
  [340,59,4,3,-142,1],[343,61,0,0,-141,1]
 ];
 grid(levels.length,9,(i,j,a)=>{
  const [y,c,r,d,z,t]=levels[i],u=Math.sin(a)*r;
  return [[s*c+u,y,z+Math.cos(a)*d+s*u*.28],i<2?silver:cool,[head,bone,t]];
 });
 const inner=[[285,42,16,-174,.35],[298,46,16,-169,.54],[313,49,11,-162,.88],
  [330,55,5.2,-152,.99],[336,58,0,-148,1]];
 grid(inner.length,5,(i,j)=>{
  const [y,c,r,z,t]=inner[i],u=(j-2)*.5;
  return [[s*c+r*u,y,z+u*r*.27*s+Math.abs(u)*2],j===0||j===4?'#ecdbc8':i<2?'#b77771':'#eeb7aa',[head,bone,t]];
 },false);
}

function markings({grid},s){
 function ribbon(rows,tint){
  grid(rows.length,2,(i,j)=>{
   const [x,y,w,tilt=0]=rows[i],a=s*(x+(j-.5)*w),b=y+(j-.5)*tilt;
   return [[a,b,surface(a,b)-1.3],tint,head];
  },false,s>0);
 }
 ribbon([[3.8,282,.4],[5,292,4],[7,302,6.9],[8.5,310,3],[9,313,.1]],'#585867');
 ribbon([[12,280,.4],[17,290,6.1],[20,298,6.8],[21,306,.3]],'#62616a');
 ribbon([[19,277,.4],[25,279,7,2],[32,284,.1]],'#fae0ba');
 ribbon([[32,241,.8],[43,244,4.2,-4],[53,251,4,-4],[58,258,.5]],cool);
 ribbon([[37,233,.3],[44,235,4,-3],[50,240,.25]],cool);
}
export function sculptHead(pen){
 const {finish,rings,oval,stroke}=pen;
 finish('fur');
 // The ruff follows the chest at its base and the turning head above it.
 const chest='Mugi_chest',throat=[chest,head,.21];
 rings(chest,'#f4e7cf',[
  [138,0,0,-88],[153,16,20,-99],[177,27,25,-107],
  [203,37,35,-111,throat],[222,38,36,-115,[chest,head,.55]],
  [241,27,29,-120,head,'#82858c'],[249,0,0,-120,head,'#82858c']
 ],12);
 rings(head,coat,rows,16);
 for(const side of [-1,1]){
  ear(pen,side);
  markings(pen,side);
  oval(head,cream,[side*12.5,232,-220],[17.4,12.4,13.5],10,5);
  for(let i=0;i<3;i++){
   const y=225+4*i;
   stroke(head,'#fff9ec',[
    [side*20,y,-231,.83],[side*43,y+2*i-4,-226,.73],
    [side*61,y+4*i-8,-216,.56],[side*(68+i*5),y+6*i-14,-201,.08]
   ],.47,.43,3,[0,0,-1]);
  }
  stroke(head,'#7c5150',[[0,231,-231,1],[side*5,227.9,-232.5,1.09],[side*11,227,-233,.76],[side*16,229,-233,.1]],.62,.57,3);
 }
 oval(head,'#f5e5cf',[0,219,-212],[19,10,13],9,4);
 rings(head,'#a75f60',[[231,0,0,-233],[236,5,3.2,-233],[239,8.4,4.7,-232],[242,7.3,3.8,-231],[243,0,0,-230]],8);
 stroke(head,'#6c4448',[[0,230,-232,1],[0,234,-235,.86],[0,235,-235,.46]],.83,.8,4,[0,0,-1]);
 finish('eyes');
 for(const side of [-1,1])eye(pen,side);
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
