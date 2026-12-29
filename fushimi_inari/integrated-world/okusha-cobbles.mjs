import * as THREE from 'three';

export function omokaruCobbleLayoutR96(length,rows=7){
  const stones=[];let seed=9617;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let row=0;row<rows;row++){
    let x=-.20*(row%2);
    while(x<length){
      const width=.29+random()*.18,height=.205+random()*.045;
      const left=Math.max(0,x),right=Math.min(length,x+width);
      if(right-left>.06)stones.push({s:(left+right)/2,y:.125+row*.231+(random()-.5)*.025,width:right-left,height,depth:.105+random()*.04,tilt:(random()-.5)*.30});
      x+=width+.012;
    }
  }
  return stones;
}

// Behind the Omokaru lanterns and along the northern return, close-set
// river stones rise in staggered courses with dark moss in the recesses.
// https://jinjafan.jp/img/shrine/kyoto/2601658/2601658_42.jpg
// https://livedoor.blogimg.jp/myacyouen-hitorigoto/imgs/2/7/2788689f.jpg
export function okushaCobbles(segments,materials){
 const positions=[],normals=[],colors=[],uv=[];
 const palette=[0xbfbdb3,0x9b9f99,0x9e9c89,0x989990,0xabadab,0xb7b5aa,0x8e948b].map(c=>new THREE.Color(c));
 const moss=new THREE.Color(0x65754d),shadow=new THREE.Color(0x777963),tint=new THREE.Color();
 for(const {a,b,seats,stones,rows,sides=8,rise=1} of segments){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
  function vertex(v){
   const [s,h,d,n,u,f,r,g,blue]=v;
   const y=seats[0]+(seats[1]-seats[0])*s/L+h*rise;
   positions.push(a[0]+ux*s-uz*d,y,a[1]+uz*s+ux*d);
   normals.push(ux*n-uz*f,u,uz*n+ux*f);uv.push(s*.61,y*.61);
   colors.push(r,g,blue);
  }
  const tri=(a,b,c)=>{vertex(a);vertex(b);vertex(c);};
  const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
  // A single continuous masonry core replaces a box behind every paling.
  const high=rows*.231+.033;
  const wall=(s,h,d,n,u,f)=>[s,h,d,n,u,f,shadow.r,shadow.g,shadow.b];
  for(const side of [-1,1]){
   const [l,r]=side>0?[0,L]:[L,0],d=.11*side;
   const at=(s,h)=>wall(s,h,d,0,0,side);
   quad(at(l,-.19),at(r,-.19),at(r,high),at(l,high));
   const end=(h,d)=>wall(r,h,d,side,0,0);
   quad(end(-.19,d),end(-.19,-d),end(high,-d),end(high,d));
  }
  const top=(s,d)=>wall(s,high,d,0,1,0);
  quad(top(0,.11),top(L,.11),top(L,-.11),top(0,-.11));
  for(const [i,c] of stones.entries()){
   const color=palette[(i*5+Math.floor(c.width*83))%palette.length];
   const seed=c.s*11+c.y*17,sin=Math.sin(c.tilt),cos=Math.cos(c.tilt);
   // Only the exposed half is drawn. Smooth radial normals retain the round
   // profile in shadow, with a narrower lip and warmer, brighter centre.
   function rim(j,outer){
    const a=j*2*Math.PI/sides+.22*Math.sin(seed);
    const x=Math.cos(a),y=Math.sin(a);
    const r=(outer?1:.69)+.061*Math.cos(seed+j*2.0943951);
    const u=x*r*c.width*.54,v=y*r*c.height*.64;
    const s=Math.max(0,Math.min(L,c.s+u*cos-v*sin)),h=c.y+v*cos+u*sin;
    const d=outer ? .105 : .11+c.depth*(.62+.08*Math.sin(seed+j));
    const mix=outer ? .32+.24*Math.sin(seed+j) : .13+.12*Math.cos(seed+3*j);
    tint.copy(color).lerp(moss,mix).multiplyScalar((outer ? .67 : .99)+y*.11);
    const normal=outer ? .811 : .51;
    return [s,h,d,x*normal,y*normal,Math.sqrt(1-normal*normal),tint.r,tint.g,tint.b];
   }
   const centre=[c.s,c.y,.11+c.depth,0,0,1,color.r,color.g,color.b];
   let p=rim(0,true),q=rim(0,false);const start=p,second=q;
   for(let k=1;k<=sides;k++){
    const r=k===sides?start:rim(k,true),s=k===sides?second:rim(k,false);
    quad(p,r,s,q);tri(q,s,centre);p=r;q=s;
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:materials.entryStoneMat?.map??null});
 return {geometry,material,triangles:positions.length/9};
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
