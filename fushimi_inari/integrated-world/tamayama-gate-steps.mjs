import {pathFrame} from './path-frame.mjs?v=10';

// At the large torii the same risers extend beyond the 2 m flagged walk
// across a bed of grey aggregate (iqK2tg-TxbY, 05:56). Its side widths,
// return to the bank and low western ramp are visual estimates.
export function tamayamaGateSteps(approach,last,gravel,stone,walls,northEdge,tri){
  const bank=4.291;
  const face=(out,a,b,c,d)=>{
    const flip=(b[0]-a[0])*(c[2]-a[2])>(c[0]-a[0])*(b[2]-a[2]);
    out.push(...a,...(flip?[...c,...b,...a,...d,...c]:[...b,...c,...a,...c,...d]));
  };
  const skirt=(a,b,drop)=>{
    walls.push(...a,...b,b[0],b[1]-drop,b[2],...a,b[0],b[1]-drop,b[2],a[0],a[1]-drop,a[2]);
  };
  const start=approach[0].a;
  const run=last.a[2]-start[2];
  const grade=p=>(p[2]-start[2])/run;
  const h0=approach[0].ya-approach[0].rise;
  for(const [i,s] of approach.entries()){
    if(s===last)break;
    const {startNormal:n,endNormal:m}=pathFrame(approach,i);
    const at=(p,v,w,y)=>[p[0]+v[0]*w,y,p[2]+v[1]*w];
    for(const sign of [-1,1]){
      const width=sign===1?3.187:2.961;
      const cross=sign===1?-.084:.123;
      const p=at(s.a,n,sign,s.ya),q=at(s.b,m,sign,s.yb);
      const r=at(s.b,m,sign*width,s.yb+cross),t=at(s.a,n,sign*width,s.ya+cross);
      const atTip=s===approach.at(-2)&&sign<0;
      const [tip,next]=northEdge;
      if(atTip){
        // Land the outer corners on the actual first edge of the new
        // apron, including the small turn in its northern edge.
        r[2]=tip[2]+(r[0]-tip[0])*(next[2]-tip[2])/(next[0]-tip[0]);
      }
      const lip=(a,b)=>a.map((x,k)=>x+.197/(s.b[2]-s.a[2])*(b[k]-x));
      const l=lip(p,q),u=lip(t,r);
      face(stone,p,l,u,t);
      if(atTip){
        const corner=[tip[0],q[1]+(r[1]-q[1])*(tip[0]-q[0])/(r[0]-q[0]),tip[2]];
        face(gravel,l,q,corner,u);
        tri(gravel,u,corner,r);
      }else face(gravel,l,q,r,u);
      if(sign<0){skirt(p,t,i===0?.46:s.rise);skirt(t,r,.61);}
      else{
        skirt(t,p,i===0?.445:s.rise);
        const inner=(u,p)=>[u[0],h0-.081+grade(p)*(last.ya-h0-.031),u[2]];
        const a=inner(t,s.a),b=inner(r,s.b);
        const c=at(s.b,m,bank,b[1]-.005),d=at(s.a,n,bank,a[1]-.005);
        face(stone,a,b,c,d);
        skirt(c,d,.81);
        skirt(a,b,.142);
        skirt(r,t,.129);
        if(!i)skirt(d,a,.66);
      }
    }
    s.flushApron=true;
  }
  // The west gate pillar is beyond this seam. Continue the ramp into
  // the same uninterrupted strip that borders the gravel beside Shinme.
  const normal=pathFrame(approach,approach.length-1).startNormal;
  return [last.a[0]+normal[0]*bank,last.ya-.117,last.a[2]+normal[1]*bank];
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
