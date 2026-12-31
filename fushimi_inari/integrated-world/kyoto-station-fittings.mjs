// A few pieces of baggage beside waiting passengers. Keep these fixed
// to the bench-side strip, in the same mesh as the seats.
export function carryOn(p,x,y,z,tint,side=1){
 const at=(u,h,v)=>[x+u,y+h,z+v*side];
 const silver='#bcbdb4',rubber='#313438';
 const front=(u,h,d,w,r,t)=>p.panel(...at(u,h,d),w,r,'paper',t);
 const rim=[[-.18,.059],[.18,.059],[.214,.099],[.214,.563],[.18,.603],
  [-.18,.603],[-.214,.563],[-.214,.099]];
 const pt=(i,d)=>at(...rim[i],d);
 p.quad(at(-.248,.009,.162),at(.248,.009,.162),at(.248,.009,-.162),at(-.248,.009,-.162),'#716855');
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  p.quad(pt(i,.117),pt(j,.117),pt(j,-.117),pt(i,-.117),i===0?rubber:tint);
  if(i<1||i>6)continue;
  for(const d of [-.117,.117])p.tri(pt(0,d),pt(i,d),pt(j,d),tint);
 }
 for(let i=-2;i<=2;i++){
  front(i*.072,.331,.12,.025,.391,'#323836');
  front(i*.072+.005,.331,.122,.019,.398,tint);
 }
 for(const d of [-1,1]){
  p.box(...at(d*.163,.049,0),.063,.089,.131,rubber);
  p.beam(at(d*.102,.601,-.072),at(d*.102,.943,-.072),.012,silver);
  front(d*.102,.937,-.07,.029,.054,rubber);
 }
 p.box(...at(0,.959,-.072),.239,.029,.048,rubber);
 front(.096,.802,-.057,.065,.133,'#e79e54');
 front(.097,.817,-.055,.048,.063,'#f4f0dd');
}

// Scatter folded leaves around dark, faceted clumps. A few lighter
// clusters at one edge prevent a repeated flat hedge silhouette.
export function flowers(p,x,y,z,w,hue){
 const at=(u,h,v)=>[x+u,y+h,z+v];
 const color=['#f7b1ab','#e8ede8','#f1a871','#aabb56'][hue%4];
 p.box(x,y+.225,z,w,.454,.698,'#6b6357');
 p.box(x,y+.432,z,w+.044,.054,.749,'#b8ab92');
 p.quad(at(.038-w*.5,.46,.319),at(w*.5-.038,.46,.319),
  at(w*.5-.038,.46,-.319),at(.038-w*.5,.46,-.319),'#4e4636');
 const n=Math.ceil(w/.378);
 for(let i=0;i<n;i++){
  const u=w*((i+.5)/n-.5),d=Math.sin((i+hue)*170)*.056;
  const h=.67+Math.cos((i+2*hue)*7.39)*.062;
  const leaf=(j,top)=>{
   const a=j*1.571+.435;
   return at(u+Math.cos(a)*(top?.224:.288),top?h:.459,d+Math.sin(a)*(top?.233:.312));
  };
  for(let j=0;j<4;j++){
   const a=leaf(j,true),b=leaf(j+1,true);
   p.quad(leaf(j,false),leaf(j+1,false),b,a,j%2?'#596c3e':'#597342','paper',.43,1);
   p.tri(a,b,at(u,h+.056,d),i%2?'#70884c':'#708548');
   const angle=Math.cos(i*2+hue)+j*1.571;
   const c=Math.cos(angle),s=Math.sin(angle);
   p.tri(at(u-s*.118,h-.027,d+c*.118),at(u+s*.086,h-.035,d-c*.086),
    at(u+.263*c,h+.133,d+.267*s),j%2?'#a3b553':'#879949');
  }
  const v=u+.051;
  const center=at(v,h+.158,d+.094);
  for(let j=0;j<4;j++){
   const a=j*1.571;
   p.tri(center,at(v+.111*Math.cos(a),h+.064,d+.093+.109*Math.sin(a)),
    at(v-.103*Math.sin(a),h+.064,d+.093+.117*Math.cos(a)),j%2?color:'#e6a481');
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
