// Ochaya, north garden seen from the west. Tiled crowns above rounded
// cypress-bark skirts, wood grilles, bargeboards and a hanging gable finial.
// https://www.kyobunka.or.jp/wp/img/2014/03/n109_11.jpg
export function ochayaRoof(face,floor,[x,z,length,depth,angle,eave,rise,style]){
 const cos=Math.cos(angle),sin=Math.sin(angle),h=floor+eave;
 const point=(u,v,y)=>[x+u*cos-v*sin,h+y,z+u*sin+v*cos];
 const w=length*.5,d=depth*.5;
 const formal=style==='bark',stage=style==='stage',cedarRoof=stage||style==='hiwada';
 const hip=style==='gable'?0:Math.min(d*.39,w*.31);
 const shoulder=hip ? .4 : 0;
 const tile=cedarRoof?0x675046:0x747c80,cedar=0x544039;
 const slope=t=>rise*(t*(formal?1.08:.8)+t*t*(formal?-.08:.2));
 const kick=cedarRoof?.31:.072;
 const lip=(t,u)=>slope(t)+kick*(1-t)**3*(Math.abs(u)/w)**4;
 const half=t=>w-hip*(shoulder?Math.min(1,t/shoulder):0);
 const courses=cedarRoof?[0,.2,shoulder,.63,.83,1]:formal?[0,.18,shoulder,.72,1]:[0,.4,1];
 const ends=cedarRoof?[-1,-.7,-.4,0,.4,.7,1]:[-1,1];
 for(const side of [-1,1]){
  const skin=(t,u,dy=0)=>point(u,side*d*(1-t),lip(t,u)+dy);
  for(let i=1;i<courses.length;i++){
   const a=courses[i-1],b=courses[i],u=half(a),v=half(b);
   const tint=formal&&b<=shoulder?0x70594c:tile;
   if(cedarRoof){
    for(let j=1;j<ends.length;j++){
     const t=ends[j-1],q=ends[j];
     face([skin(a,t*u),skin(a,q*u),skin(b,q*v),skin(b,t*v)],tint);
    }
   }else face([skin(a,-u),skin(a,u),skin(b,v),skin(b,-v)],tint);
   if(hip&&b<=shoulder){
    const end=(t,k)=>point(side*half(t),k*d*(1-t),lip(t,half(t)));
    face([end(a,-1),end(a,1),end(b,1),end(b,-1)],tint,.91);
   }
   // The high strips terminate on the shoulder, below the decorated gable.
   if(formal&&a>=shoulder){
    const n=Math.floor(2*v/.265);
    for(let j=1;j<n;j++){
     const q=v*(2*j/n-1);
     face([skin(a,q,.012),skin(a,q+.048,.034),skin(b,q+.048,.034),skin(b,q,.012)],0xa5aaa6);
    }
   }
  }
  // Fascia and shadowed underside. Close the overhang on all four sides.
  const e=(u,dy)=>skin(0,u,dy);
  for(const [lo,hi,tint]of [[-.18,-.05,cedar],[-.05,0,0x81766c]]){
   for(let i=1;i<ends.length;i++){
    const a=ends[i-1]*w,b=ends[i]*w;
    face([e(a,lo),e(b,lo),e(b,hi),e(a,hi)],tint);
   }
   const tip=(k,y)=>point(side*w,k*d,kick+y);
   face([tip(-1,lo),tip(1,lo),tip(1,hi),tip(-1,hi)],tint);
  }
  if(formal||style==='hiwada'||style==='gable'){
   const n=Math.ceil(length/.36);
   for(let j=0;j<n;j++){
    const u=(j+.5)*length/n-w;
    face([e(u-.05,-.243),e(u+.05,-.243),e(u+.05,-.177),e(u-.05,-.177)],0xad8962);
   }
  }
  const ridge=(u,v,y)=>point(u,side*v,rise+y);
  const rail=w-hip+.094;
  face([ridge(-rail,.108,0),ridge(rail,.108,0),ridge(rail,.082,.17),ridge(-rail,.082,.17)],0x464342);
  face([ridge(-rail,.11,.17),ridge(rail,.11,.17),ridge(rail,0,.221),ridge(-rail,0,.221)],0x90918a);
  const g=(v,y,out=0)=>point(side*(w-hip+out),v,y);
  const bottom=slope(shoulder),span=d*(1-shoulder);
  const endColor=cedarRoof?0x694b39:formal?0xe2c69b:0xb4a68b;
  face([g(-span,bottom),g(span,bottom),g(0,rise)],endColor,.88);
  if(formal){
   for(let i=-10;i<=10;i++){
    const v=i*span/11,y=rise-(rise-bottom)*Math.abs(i/11);
    face([g(v-.022,bottom,.014),g(v+.022,bottom,.014),g(v+.022,y,.014),g(v-.022,y,.014)],cedar,.65);
   }
   const tip=rise-.39;
   face([g(-.17,rise-.08,.095),g(0,tip,.095),g(.17,rise-.08,.095)],0x412e22);
   face([g(-.05,tip+.143,.1),g(.05,tip+.143,.1),g(0,tip+.059,.1)],0xc7a475);
  }
  for(const k of [-1,1]){
   const v=span*k;
   face([g(v,bottom-.09,.042),g(0,rise-.14,.042),g(0,rise+.02,.042),g(v,bottom+.056,.042)],cedar,.82);
   face([g(v,bottom+.056),g(0,rise+.02),g(0,rise+.02,.054),g(v,bottom+.056,.054)],tile);
  }
  face([g(-.155,rise,.1),g(.155,rise,.1),g(.09,rise+.234,.1),g(-.09,rise+.234,.1)],0xb2aca0);
 }
 for(let i=1;i<ends.length;i++){
  const p=(idx,s)=>point(ends[idx]*w,d*s,lip(0,ends[idx]*w)-.179);
  face([p(i-1,-1),p(i,-1),p(i,1),p(i-1,1)],cedar,.47);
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
