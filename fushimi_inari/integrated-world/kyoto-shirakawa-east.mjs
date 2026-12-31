import {nearRow} from './kyoto-shirakawa-current.mjs';
import {stems} from './kyoto-shirakawa-trees.mjs';
import {drawStream} from './kyoto-shirakawa.mjs';

import {eastStreamPlan} from './kyoto-shirakawa-east-access.mjs';
export {eastStreamPlan,shirakawaEastRoute,shirakawaEastLevel,shirakawaEastGrade,shirakawaEastPlots}
 from './kyoto-shirakawa-east-access.mjs';

function plant(source,rows){
 // Surveyed willows and cherries, excluding trunks mapped in the
 // centre of the walk or enclosed by a retained building footprint.
 const xset=new Set([446.63,452.54,550.42,542.53,554.61,543.78,541.03,534.66,549.28,
  556.07,569.49,562.34,576.77,582.68,589.04,594.27,608,601.43,570.66,565,559.13,
  642.54,622.5,656.85,687.22,696.92,702.21,710.68,690.18,683.18,675.66,635.74,
  629.45,622.71,615.32,523.25]);
 const trees=[];
 for(const [x,z]of source.trees){
  if(!xset.has(x)||z> -4370)continue;
  const q=nearRow(rows,x,z);
  if((q.x-x)**2+(q.z-z)**2>121)continue;
  const willow=x>=532&&x<560||Math.sin(x)>.049;
  trees.push({x,z,s:q.s,willow,r:3.702+Math.cos(z*.56)*.503,lean:q.z>z?1:-1,clear:true});
 }
 return trees;
}

function dress(p,trees,ground,start,end,rows){
 stems(p,trees,ground);
 for(const tree of trees)treeWell(p,tree,ground);
 if(rows[start].s<266&&rows[end].s>=266)watersideHouses(p,ground);
 for(let i=start+1;i<=end;i++){
  const q=rows[i],a=rows[i-1];
  if(q.x<523||q.x>702)continue;
  // Narrow strips of moss and a low dressed stone kerb at the water's edge.
  for(const side of [-1,1]){
   const at=(q,d,y)=>{
    const [u,v]=side<0?q.l:q.r;
    const x=u-side*d*q.dz,z=v+side*d*q.dx;
    return [x,ground(x,z)+y,z];
   };
   const shade=v=>trees.reduce((h,t)=>Math.min(h,.32+Math.abs(t.s-v.s)*.16),.89);
   p.quad(at(a,.404,.033),at(a,1.108,.019),at(q,1.108,.019),at(q,.404,.033),'#93965c','grit',shade(a),shade(q));
   p.beam(at(a,1.074,.033),at(q,1.074,.033),.078,'#b9b6a7',4);
  }
 }
}

// Street trees grow in narrow, tended beds along the two banks.
// https://www.city.kyoto.lg.jp/tokei/cmsfiles/contents/0000284/284873/19tionin_matinami.pdf
function treeWell(p,{x,z,r},ground){
 const y=ground(x,z);
 for(let j=0;j<8;j++){
  const a=x+j*Math.PI/4;
  const pt=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
  const b=a+Math.PI/4;
  p.quad(pt(a,.156,.127),pt(b,.156,.127),pt(b,.434,.098),pt(a,.434,.098),'#77674a','grit',.22,.77);
  p.quad(pt(a,.446,-.164),pt(b,.446,-.164),pt(b,.434,.098),pt(a,.434,.098),'#695e4d','grit',.31,.75);
  if(j%2===0){
   p.beam(pt(a,.164,.169),pt(a+.216,.382,.099),.061,'#554636',3);
   continue;
  }
  for(let k=0;k<4;k++){
   const h=.158+r*(.021+.018*Math.sin(k*2.4+j));
   const q=a+k*.19;
   p.tri(pt(q,.345,.098),pt(q+.236,.307,.098),pt(q+.167,.427,h),k===0?'#5d7537':'#818f54');
  }
 }
}

// Short runs of the retained PLATEAU outlines immediately opposite
// Ipponbashi. Leave the narrow alleys between the houses open.
function watersideHouses(p,ground){
 for(const [x,z,u,v,floors]of [
  [557.32,-4443.21,561.74,-4442.03,1],[555.87,-4436,557.13,-4440.66,1],
  [556.63,-4440.8,557.32,-4443.21,1],
  [560.46,-4446.95,562.25,-4449.62,2],[535.29,-4453.64,530.4,-4447.27,2],
  [537.42,-4455.67,534.64,-4456.09,2],[548.86,-4467.92,545.91,-4464.36,2]
 ]){
  const width=Math.hypot(u-x,v-z),dx=(u-x)/width,dz=(v-z)/width;
  const y=ground((u+x)/2,(v+z)/2);
  const at=(s,h,d)=>[x+dx*s+dz*d,y+h,z+dz*s-dx*d];
  const pane=(s,t,h,k,d,color,tile)=>p.quad(at(s,h,d),at(t,h,d),at(t,k,d),at(s,k,d),color,tile);
  const n=Math.ceil(width/1.742),step=width/n;
  for(let floor=0;floor<floors;floor++){
   const h=floor*2.942;
   pane(0,width,h+.064,h+2.953,.057,'#664133','wood');
   for(let i=0;i<n;i++){
    const a=i*step,b=(i+1)*step;
    const door=!floor&&i===n-1;
    pane(a+.04,b-.04,h+(door?.13:.538),h+2.327,.094,'#bda17d',floor?'reed':'slat');
    if(door){
     pane(a+.117,b-.117,h+1.561,h+2.087,.107,'#977453','glow');
     for(let k=1;k<6;k++){
      const s=a+(b-a)*k/6;
      pane(s-.02,s+.02,h+1.541,h+2.104,.138,'#391f15');
     }
    }
    pane(a,a+.09,h+.057,h+2.569,.154,'#473027');
    p.quad(at(a,2.537+h,.51),at(b,2.537+h,.51),at(b,2.816+h,.008),at(a,2.816+h,.008),'#a6b0b8','tile');
    p.beam(at(a,2.48+h,.496),at(b,2.48+h,.496),.081,'#43342f',4);
   }
   pane(width-.096,width,h+.129,h+2.593,.169,'#523529');
  }
  p.beam(at(.169,.14,.168),at(.169,1.926,.168),.052,'#332623',5);
  p.beam(at(.169,1.853,.174),at(.169,2.186,.174),.136,'#ecc291',4,true);
  p.beam(at(.169,2.179,.174),at(.169,2.24,.174),.167,'#352922',4,true);
  pane(.08,.258,1.88,2.137,.274,'#ffe0b4','glow');
 }
}

export function drawShirakawaEast(group,surface,paint,block,cover,source,waterMaterial){
 const plan={...eastStreamPlan(source),trees:rows=>plant(source,rows),dress};
 return drawStream(group,surface,paint,source,waterMaterial,plan);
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
