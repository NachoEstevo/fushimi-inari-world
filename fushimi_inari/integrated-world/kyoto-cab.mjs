// A sedan in the station rank and a taller, short-wheelbase city van.
// Positive X is the direction of travel. All dimensions are in metres.
const rubber='#202124',trim='#31383e',rim='#93989c',chrome='#c6c8c4',glass='#334957';

function wheel(p,x,y,z,s){
 const point=(k,r,d)=>[x+Math.cos(k*Math.PI/6)*r,y+.302+Math.sin(k*Math.PI/6)*r,z+s*d];
 p.beam([x,y+.302,z+s*.625],[x,y+.302,z+s*.886],.307,rubber,12,true);
 for(let j=0;j<12;j++){
  const a=point(j,.184,.889),b=point(j+1,.184,.889);
  p.quad(a,b,point(j+1,.147,.899),point(j,.147,.899),rim);
  p.tri(point(j,.147,.899),point(j+1,.147,.899),point(0,0,.899),j%2?chrome:'#535d61');
 }
}

export function taxi(p,x,y,z,sign,van=false){
 const coat=van?'#c6c9c6':sign>0?'#28323a':'#e2ded1';
 const front=van?1.836:2.272,tail=van?-1.84:-2.268;
 const sill=van?1.031:.843,top=van?1.831:1.406;
 const bonnet=van?1.419:1.084,boot=van?-1.804:-1.61;
 const rear=van?-1.725:-1.087,post=van?.968:.515;
 const pt=(u,h,w)=>[x+u,y+h,z+w];
 const box=(u,h,w,a,b,d,c)=>p.box(x+u,y+h,z+w,a,b,d,c);
 const cross=(u,h,v,r,w,tint,id='paper',base=.74,high=1)=>
  p.quad(pt(u,h,-w),pt(u,h,w),pt(v,r,w),pt(v,r,-w),tint,id,base,high);
 cross(tail+.15,.022,front-.13,.022,.763,'#49494a');
 cross(tail,.186,front,.186,.812,rubber);
 cross(front,.19,front-.03,sill-.094,.829,coat);
 cross(tail,.214,tail+.012,sill-.021,.829,coat);
 cross(front-.03,sill-.094,bonnet,sill,.836,coat);
 cross(tail+.012,sill-.021,boot,sill,.836,coat);
 cross(post,top,rear,top,.688,coat);
 for(const [u,v]of [[bonnet,post],[boot,rear]]){
  p.quad(pt(u,sill,-.813),pt(u,sill,.813),pt(v,top,.689),pt(v,top,-.689),glass,'paper',.55,1.21);
  const a=u*.18+v*.82,b=top*.82+sill*.18;
  p.quad(pt(a,b,-.71),pt(a,b,.71),pt(v,top,.69),pt(v,top,-.69),'#566974');
 }
 for(const s of [-1,1]){
  const side=(u,h,v,k,r,w,tint,id='paper',bottom=.73,upper=1)=>
   p.quad(pt(u,h,s*r),pt(v,h,s*r),pt(k[1],k[0],s*w),pt(k[2],k[0],s*w),tint,id,bottom,upper);
  const strip=(u,v,h,k,w,c)=>side(u,h,v,[k,v,u],w,w,c);
  strip(tail,front,.193,.31,.812,trim);
  side(tail,.258,front,[sill-.112,front-.031,tail+.01],.817,.873,coat);
  side(tail+.01,sill-.112,front-.031,[sill,bonnet,boot],.873,.816,coat,'paper',1,1.19);
  p.tri(pt(front-.03,sill-.095,s*.833),pt(front-.031,sill-.112,s*.873),pt(bonnet,sill,s*.816),coat);
  p.tri(pt(tail+.012,sill-.023,s*.833),pt(tail+.01,sill-.112,s*.873),pt(boot,sill,s*.816),coat);
  side(boot,sill,bonnet,[top,post,rear],.816,.69,trim);
  const divider=van?.122:-.26;
  for(const [u,v,a,b] of [[boot+.09,divider-.04,rear+.14,divider-.04],[divider+.04,bonnet-.082,divider+.04,post-.036]]){
   const t=van&&v<0?'#253840':'#426075';
   side(u,sill+.028,v,[top-.055,b,a],.819,.708,t,'paper',.68,1.12);
   side(u+.036,sill+.074,v-.064,[top-.14,b-.026,a+.065],.81,.729,'#3c5260','paper',.69,1.1);
   strip(u+.087,u+.274,sill-.088,sill-.053,.864,chrome);
  }
  side(rear-.025,top-.045,post+.024,[top+.01,post,rear],.709,.692,coat);
  strip(tail+.026,front-.054,.469,.495,.86,van?trim:rim);
  strip(boot,bonnet,sill-.015,sill+.008,.832,chrome);
  box(bonnet-.206,sill+.102,s*.923,.153,.12,.203,coat);
  box(bonnet-.183,sill+.037,s*.862,.083,.062,.117,trim);
  for(const u of [van?-1.17:-1.453,van?1.17:1.438])wheel(p,x+u,y,z,s);
  const end=(u,h,w,k,r,t,id='paper')=>p.quad(pt(u,h,s*w),pt(u,h,s*k),pt(u,r,s*k),pt(u,r,s*w),t,id);
  end(front+.006,.47,.435,.792,.675,chrome);
  end(front+.012,.482,.454,.707,.663,'#ffeccc','beacon');
  end(front+.014,.482,.708,.793,.663,'#dc873b');
  end(tail-.009,.473,.339,.782,.712,'#fa3627','beacon');
  end(tail-.016,.503,.351,.548,.562,'#dbc8a5');
 }
 cross(front+.008,.468,front+.008,.673,.427,trim);
 for(let i=0;i<4;i++)cross(front+.016,.493+i*.054,front+.016,.505+i*.054,.419,rim);
 for(const u of [front+.021,tail-.023]){
  cross(u,.308,u,.361,.831,trim);
  cross(u+.006*Math.sign(u),.327,u+.006*Math.sign(u),.501,.175,van?'#dcb850':'#235448');
 }
 if(!van){
  box(-.21,top+.082,0,.459,.167,.311,'#ede6c1');
  for(const s of [-1,1])p.panel(x-.21,y+top+.083,z+s*.159,.334,.155,'taxi','#fff',s===1?0:Math.PI);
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
