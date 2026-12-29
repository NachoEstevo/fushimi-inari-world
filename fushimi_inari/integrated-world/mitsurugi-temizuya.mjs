import * as THREE from 'three';
import {mountainDisplay,mountainStallFinish} from './mountain-stall-finishes.mjs';

const cedar='#ac7950',metal='#50615a',stone='#baa991';

function basin(d,foot){
 // Rounded stone rim with its own inner reveal, dark still water and the
 // projecting copper ladles. All sit behind the front pair of roof posts.
 const pt=(i,r,h)=>[Math.cos(i*Math.PI/4)*r*.284,h,Math.sin(i*Math.PI/4)*r*.205-.043];
 for(let i=0;i<8;i++){
  const surface=(a,b,h,k,c)=>d.quad(pt(i,a,h),pt(i+1,a,h),pt(i+1,b,k),pt(i,b,k),c,'timber',.64,1);
  surface(.64,.64,.086,.314,stone);
  surface(.64,1,.314,.594,'#928777');
  surface(1,1,.594,.709,stone);
  surface(1,.82,.709,.709,'#d3c9b2');
  surface(.82,.82,.709,.603,'#564737');
  d.triangle(pt(i,.833,.647),pt(i+1,.833,.647),[0,.647,-.043],'#3c5450');
 }
 d.block(0,(.116+foot)/2,-.057,.508,.116-foot,.409,stone);
 d.block(0,.548,-.226,.083,.707,.085,metal);
 d.block(0,.88,-.174,.062,.046,.187,'#677c6c');
 d.block(0,.717,.122,.488,.019,.013,'#b0a389');
 for(const x of [-.134,0,.134]){
  d.block(x,.739,.055,.01,.011,.317,'#b9a577');
  const cup=(i,r,h)=>[x+r*Math.cos(i*Math.PI/4),h,-.089+r*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++){
   d.quad(cup(i,.032,.72),cup(i+1,.032,.72),cup(i+1,.043,.788),cup(i,.043,.788),'#ca9466');
   d.quad(cup(i,.043,.788),cup(i+1,.043,.788),cup(i+1,.035,.787),cup(i,.035,.787),'#ffc782');
   d.triangle(cup(i,.035,.787),cup(i+1,.035,.787),cup(0,0,.765),'#744e38');
  }
 }
}

// Living Kyoto 400_35 and DSCN0550 both locate the boxed number 13 at
// this roof. The shrine well has a separate owner further uphill.
export function fitMitsurugiTemizuya(group,root,ring,cx,cz,datum,surfaces){
 const [a,b,c]=ring;
 const width=Math.hypot(a[0]-b[0],a[2]-b[2]),depth=Math.hypot(c[0]-b[0],c[2]-b[2]);
 const nx=(a[2]-b[2])/width,nz=(b[0]-a[0])/width;
 const d=mountainDisplay([cx,cz],[nx,nz],datum);
 // The four feet straddle a sloping shoulder. Bed each plinth into the
 // rendered earth at its own corners, keeping level landings shallow.
 const bed=(x,z,r,s)=>{
  let low=0;
  for(const u of [x-r,x+r])for(const v of [z-s,z+s]){
   const a=cx+nz*u+nx*v,b=cz-nx*u+nz*v;
   const y=surfaces.renderedFloor?.(a,b)??surfaces.height(a,b);
   if(Number.isFinite(y))low=Math.min(low,y-datum-.011);
  }
  return low;
 };
 const w=width/2,k=depth/2;
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const x=side*w*.78,z=end*k*.78;
   const low=bed(x,z,.07,.07);
   d.block(x,(.175+low)/2,z,.14,.175-low,.14,stone);
   d.block(x,2.079,z,.159,.086,.127,cedar,'timber');
   const outer=x*.64;
   d.quad([x,1.891,z],[outer,2.122,z],[outer+.039*side,2.122,z],[x,1.953,z],cedar);
  }
  d.block(0,2.165,side*k*.78,width-.041,.094,.079,cedar,'timber');
  d.quad([-w,2.30,k*side],[w,2.30,k*side],[w,2.524,0],[-w,2.524,0],metal,'timber');
  d.triangle([w*side,2.291,-k],[w*side,2.291,k],[w*side,2.52,0],cedar);
  d.block(0,2.299,side*(k-.016),width,.053,.031,'#967855');
 }
 d.block(0,2.532,0,width-.016,.063,.085,'#364b49');
 // A prismatic lantern clipped to the post, visible from both approaches.
 const x=-w*.78;
 d.block(x,1.698,.311,.141,.248,.079,'#663e29');
 d.panel(x,1.701,.354,.113,.218,'stop');
 d.quad([x-.052,1.59,.27],[x+.052,1.59,.27],[x+.052,1.81,.27],[x-.052,1.81,.27],'#fff','stop');
 basin(d,bed(0,-.057,.254,.205));
 const mesh=new THREE.Mesh(d.finish(),mountainStallFinish(root));
 mesh.name='Mitsurugi · purification basin, paired eaves and numbered lantern';
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 return mesh.geometry.attributes.position.count/3;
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
