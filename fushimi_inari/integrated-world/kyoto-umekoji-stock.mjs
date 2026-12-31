import {shopFrame} from './kyoto-shop-wares.mjs';
import {entryX,entryZ,galleryAngle} from './kyoto-umekoji-museum.mjs';

const smoke='#243139',edge='#46525a',brass='#b69353',silver='#b5bdb9',ink='#232d32';
const maroon='#8b342a',bone='#ecece0',indigo='#294e84';

// All vehicles use a local forward +X axis. The roundhouse shares one
// short prototype. The two visitor-facing engines carry the driving rods.
export function engine(f,short=false,exhibit=false){
 const {p,box,pt,shaft,face}=f;
 const cylinder=(x,h,v,to,r,tint,n=9)=>p.beam(pt(x,h,v),pt(to,h,v),r,tint,n,true);
 const length=short?4.3:5.38;
 box(.26,.89,0,2*length,.59,2.37,ink);
 box(.36,1.32,0,2*length,.23,2.76,edge);
 cylinder(-2.84,2.39,0,length-.86,1.02,smoke,short?9:13);
 cylinder(length-.88,2.39,0,length-.79,.884,edge,12);
 cylinder(length-.78,2.39,0,length-.72,.765,ink,12);
 cylinder(length-.71,2.39,0,length-.63,.124,brass,7);
 const board=(d,h,v,w,b,tile,tint)=>p.panel(...pt(length+d,h,v),w,b,tile,tint,Math.PI/2+f.angle);
 board(-.58,2.763,0,.741,.247,'paper',maroon);
 if(exhibit)board(-.562,2.768,0,.736,.248,'number','#fff');
 else board(-.565,2.77,0,.568,.108,'lamp','#ffe5a3');
 cylinder(length-1.1,3.47,0,length-.58,.216,edge,8);
 if(!short){
  lens(f,length-.547,3.47,0,.165,'#ffe4b1');
  box(length+.91,.947,0,.18,.19,.51,edge);
  box(length+1.006,.73,-.187,.091,.274,.127,edge);
  box(length+.86,.653,.145,.247,.116,.132,edge);
  for(let i=0;i<12;i++){
   const t=2*Math.PI*i/12,v=.712*Math.sin(t),h=2.39+.712*Math.cos(t);
   board(-.669,h,v,.069,.069,'paper','#83918b');
  }
 }else board(-.572,3.475,0,.234,.214,'lamp','#ffecad');
 box(length+.34,.82,0,.35,.36,2.68,maroon);
 box(length+.6,.87,0,.52,.26,.29,smoke);
 shaft([length-1.73,3.05,0],[length-1.73,3.951,0],.264,ink,8);
 shaft([length-1.73,3.81,0],[length-1.73,3.973,0],.338,edge,8);
 for(const s of [-1,1]){
  box(length-.88,2.39,s*1.264,1.9,1.79,.052,ink);
  box(length-.16,1.46,s*1.05,.39,.31,.285,smoke);
  board(.047,1.46,s*1.05,.208,.181,'lamp','#b74627');
  for(let j=0;j<3;j++){
   const x=1.79-j*1.817;
   p.beam(pt(x,.865,s*.854),pt(x,.865,s*1.036),.844,edge,short?6:10,true);
   if(short)continue;
   p.beam(pt(x,.865,s*1.04),pt(x,.865,s*1.11),.72,ink,10,true);
   for(let k=0;k<6;k++){
    const a=k*Math.PI/6;
    shaft([x-.68*Math.sin(a),.865-.68*Math.cos(a),s*1.121],
     [x+.68*Math.sin(a),.865+.68*Math.cos(a),s*1.121],.047,edge,3);
   }
  }
 }
 if(short)return;
 for(const s of [-1,1]){
  const end=length+.56;
  shaft([end,.862,s*.62],[end+.09,.31,s*.56],.062,edge,4);
  shaft([end+.09,.31,s*.56],[end+.09,.31,s*.349],.051,silver,4);
  shaft([end,.816,s*1.113],[end+.1,1.554,s*1.103],.033,silver,4);
  shaft([end+.1,1.554,s*1.103],[end+.12,1.554,s*.783],.032,silver,4);
  box(end+.02,.531,s*1.174,.376,.071,.342,edge);
  box(end-.016,.31,s*1.18,.366,.066,.401,edge);
  for(let j=0;j<5;j++)board(.54,.874,s*(.41+.212*j),.046,.047,'paper',silver);
  face(length-.9,3.168,s*1.297,1.87,.031,silver);
 }
 for(let j=0;j<4;j++){
  const x=-1.94+j*1.511;
  p.beam(pt(x,2.39,0),pt(x+.078,2.39,0),1.046,edge,12);
 }
 for(const x of [-1.31,1.13])shaft([x,3.19,0],[x,3.714,0],.41,edge,9);
 box(-3.93,2.39,0,2.88,2.87,2.72,smoke);
 box(-3.99,3.93,0,3.39,.174,3.02,edge);
 for(const s of [-1,1]){
  box(-3.86,.507,s*.649,1.374,.856,.223,ink);
  box(4.056,.458,s*.649,1.546,.865,.223,ink);
  box(3.864,1.15,s*1.123,1.15,.728,.594,edge);
  face(-3.94,3.11,s*1.378,1.773,.991,'#b0c9cb','glass');
  face(-3.94,2.155,s*1.388,.976,.293,brass);
  box(-3.86,3.114,s*1.419,.068,1.07,.053,edge);
  shaft([-2.55,2.26,s*1.065],[3.39,2.26,s*1.065],.046,brass,4);
  shaft([-2.55,2.48,s*1.079],[3.39,2.48,s*1.079],.034,silver,4);
  shaft([-1.85,.68,s*1.21],[3.71,.68,s*1.21],.094,silver,4);
  shaft([.29,.59,s*1.25],[3.52,1.36,s*1.25],.072,edge,4);
  for(const u of [-1.794,0,1.825])box(u,.691,1.26*s,.22,.22,.184,brass);
 }
}

function carBody(f,length,width,upper,lower,stripe,n,old=false){
 const {box,face}=f;
 box(0,1.925,0,length,2.64,width*2,lower);
 box(0,2.48,0,length+.02,1.55,width*2+.023,upper);
 box(0,3.304,0,length-.14,.18,1.971*width,upper);
 box(0,3.48,0,length-.34,.21,1.69*width,old?edge:bone);
 box(0,.59,0,length*.73,.628,1.52,ink);
 for(const s of [-1,1]){
  box(length*.333*s,.417,0,2.76,.784,1.95,smoke);
  face(0,1.56,s*(width+.019),length,.164,stripe);
  const w=(length-1.59)/n;
  for(let i=0;i<n;i++){
   const u=w*(i+.5-n/2);
   face(u,2.405,s*(width+.039),w*.846,.971,ink);
   face(u,2.405,s*(width+.046),w*.781,.883,old?'#abbdb3':'#c6d6dc','glass');
   if(old)face(u,2.47,s*(width+.06),w*.777,.061,upper);
  }
 }
}

function express(f){
 const {p,pt,box,face,angle}=f;
 carBody(f,17.98,1.416,'#e48a38','#2c5c45','#245844',12,true);
 box(9.213,1.956,0,.746,2.664,2.492,'#d87534');
 const panel=(h,v,w,b,t,c,d=0)=>p.panel(...pt(9.607+d,h,v),w,b,t,c,angle+Math.PI/2);
 panel(1.21,0,2.48,.677,'paper','#39614e');
 for(const d of [-1,1]){
  panel(2.486,d*.592,1.072,.974,'glass','#ccdcdc');
  lens(f,9.667,1.26,d*.877,.152,'#fde4bb');
  panel(2.91,d*.592,1.084,.083,'paper',silver,.052);
  f.shaft([9.706,1.94,d*.86],[9.693,2.466,d*.28],.022,edge,3);
  f.shaft([9.638,1.26,d*1.105],[9.638,1.75,d*1.105],.035,silver,3);
  p.panel(...pt(6.02,1.104,d*1.452),1.56,.351,'express','#fff',d<0?angle+Math.PI:angle);
 }
 box(5.71,3.74,0,2.57,.32,1.69,edge);
 panel(3.117,0,.823,.187,'kyoto',bone);
 box(9.56,.488,0,.268,.316,2.37,edge);
 box(9.857,.652,0,.51,.277,.427,ink);
 box(10.112,.698,0,.147,.197,.514,edge);
}

// Streamlined first-generation high speed stock. The nose is lofted
// from elliptical body sections, retaining the blue skirt and glazing.
function bullet(f){
 const {p,pt,angle}=f;
 carBody(f,20.53,1.672,bone,bone,indigo,13);
 for(const s of [-1,1])f.face(0,2.47,1.698*s,20.54,1.26,indigo);
 const rings=[[10.26,1.88,1.908,1.735],[10.97,1.89,1.852,1.706],[11.79,1.744,1.783,1.641],
  [12.58,1.637,1.637,1.497],[13.23,1.547,1.483,1.353],[13.827,1.511,1.307,1.208],
  [14.51,1.51,1.105,1.021],[15.06,1.51,.951,.891],[15.34,1.5,.847,.813],
  [15.66,1.492,.663,.645],[15.86,1.482,.419,.413],[15.988,1.482,.154,.152]];
 const at=([x,h,w,b],j)=>pt(x,h+b*Math.cos(j*Math.PI/12),w*Math.sin(j*Math.PI/12));
 for(let i=1;i<rings.length;i++)for(let j=-12;j<12;j++){
  const a=rings[i-1],b=rings[i],k=Math.abs(j+.5);
  const glass=i<4&&k<4.61&&k>.5;
  const c=i>8?'#e6e2d6':k>8?indigo:i<3&&k<4.61?indigo:bone;
  p.quad(at(a,j),at(a,j+1),at(b,j+1),at(b,j),glass?'#bdd3db':c,glass?'glass':'paper',1,1);
 }
 for(let j=-12;j<12;j++)p.tri(at(rings.at(-1),j),at(rings.at(-1),j+1),pt(16.024,1.482,0),'#e6e2d6');
 for(const s of [-1,1]){
  const base=pt(13.88,1.598,s*1.234),end=pt(13.946,1.598,s*1.342);
  p.beam(base,end,.239,indigo,12,true);
  const a=s>0?.545:Math.PI-.545;
  const rotated=shopFrame(p,{x:end[0],z:end[2],a:angle+a-Math.PI/2},end[1]);
  lens(rotated,.023,0,0,.184,'#fff0c9');
  f.shaft([10.398,3.51,s*.633],[12.457,2.76,s*1.175],.038,edge,3);
  f.face(8.8,2.286,s*1.756,1.39,2.03,indigo);
  f.face(8.8,2.51,s*1.767,.788,.817,'#aebcbd','glass');
  f.face(8.8,2.11,s*1.771,1.31,.053,silver);
 }
}

function lens(f,x,y,z,r,tint){
 const dot=(i,d=0,w=1)=>f.pt(x+d,y+Math.cos(i*Math.PI/6)*r*w,z+Math.sin(i*Math.PI/6)*r*w);
 for(let i=0;i<12;i++){
  f.p.quad(dot(i),dot(i+1),dot(i+1,.016,.793),dot(i,.016,.793),silver);
  f.p.tri(dot(i,.016,.793),dot(i+1,.016,.793),f.pt(x+.027,y,z),tint,'lamp');
 }
}

export function steamStock(p){
 engine({...shopFrame(p,{x:0,z:0,a:0},0),angle:0});
}
export function steamCoach(p){
 const f=shopFrame(p,{x:0,z:0,a:0},0);
 carBody(f,12.67,1.263,'#ae4f31','#8d3a2c','#f7d480',8,true);
 for(const s of [-1,1]){
  p.panel(0,1.225,s*1.308,2.76,.581,'coach','#fff',s>0?0:Math.PI);
  const end=(h,v,w,b,k,c,d=.012)=>p.panel(-(6.347+d),h,v,w,b,k,c,-Math.PI/2);
  end(2.384,s*.813,.746,.914,'paper',ink);
  end(2.387,s*.813,.671,.798,'glass','#a5bebd',.037);
  end(1.275,s*.985,.188,.199,'paper',ink);
  end(1.275,s*.985,.135,.152,'lamp','#dd4336',.038);
  f.shaft([-6.422,1.33,s*.414],[-6.422,2.01,s*.414],.034,silver,3);
 }
 f.box(-6.374,1.956,0,.081,2.397,.813,'#5f3028');
 f.jamb(-6.422,2.349,0,1.168,.648,'#b2c8c2','glass');
 f.box(-6.373,.724,0,.179,.218,2.353,ink);
 f.box(-6.478,.562,0,.197,.292,.53,smoke);
}

export function stock(p,plan,ground){
 const y=ground(entryX,entryZ)+.141;
 const {pt}=shopFrame(p,{x:entryX,z:entryZ,a:galleryAngle},y);
 const local=(u,v)=>{
  const [x,,z]=pt(u,0,v);
  return {...shopFrame(p,{x,z,a:galleryAngle},y),angle:galleryAngle};
 };
 for(const [v,model,offset] of [[-11.25,engine,9],[-3.89,express,13],[3.41,bullet,19.71]]){
  const x=-offset;
  model(local(x,v),false,true);
  for(const s of [-1,1]){
   const z=v+s*(v>0?.717:.534);
   p.quad(pt(-92,.012,z-.067),pt(-92,.012,z+.067),pt(-1,.012,z+.067),pt(-1,.012,z-.067),silver);
   p.quad(pt(-92,.012,z+s*.055),pt(-92,-.174,z+s*.055),pt(-1,-.174,z+s*.055),pt(-1,.012,z+s*.055),edge);
  }
  for(let i=0;i<22;i++){
   const q=-1-i*4.14,h=-.064,w=v>0?1.591:1.44;
   p.quad(pt(q,h,v-.1-w),pt(q,h,v+.1+w),pt(q-4.14,h,v+.1+w),pt(q-4.14,h,v-.1-w),'#7d766b','tie',.53,.54);
  }
  const count=v>0?3: v< -8?3:2;
  for(let j=0;j<count;j++){
   const old=v< -8,l=v>0?20.98:19.04;
   const b=x-(old?15.27:l)-j*l;
   carBody(local(b,v),l-.38,v>0?1.672:1.391,old?'#703e33':v>0?bone:'#df8331',
    old?'#643f32':v>0?bone:'#2c5c45',v>0?indigo:bone,11,old);
  }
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
