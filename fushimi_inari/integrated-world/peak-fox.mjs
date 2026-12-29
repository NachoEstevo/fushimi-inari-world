import * as THREE from 'three';

// Paired stone figures within the inherited 32 × 52 cm envelope. The fox
// joins the stele batch, and the cloth keeps its own fabric material.
function sculpture(position,index,uv){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function fox(){
  const position=[],index=[];
  // Rows give height from the plinth, half widths and the local centre.
  // For a pointed feature the last section ends in a single vertex.
  function carve(n,rows){
    let start=position.length/3;
    for(const [h,w,d,z,x=0] of rows){
      const next=position.length/3;
      if(!w){
        position.push(x,h-.26,z);
        for(let i=0;i<n;i++)index.push(start+i,start+(i+1)%n,next);
        return;
      }
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n;
        position.push(x+Math.sin(a)*w,h-.26,z+d*Math.cos(a));
        if(next===start)continue;
        const j=(i+1)%n;
        index.push(start+i,start+j,next+j,next+j,next+i,start+i);
      }
      start=next;
    }
  }
  carve(8,[
    [0,.13,.119,-.038],[.102,.137,.11,-.047],[.203,.086,.086,-.008],
    [.299,.068,.062,.016],[.351,.082,.089,.026],[.409,.078,.064,.029],
    [.44,0,0,.031]
  ]);
  carve(5,[[.325,.035,.026,.079],[.369,.038,.043,.116],[.386,0,0,.094]]);
  for(const s of [-1,1]){
    carve(5,[[.402,.038,.039,.025,.049*s],[.52,0,0,.022,.076*s]]);
    carve(5,[[0,.034,.046,.077,.041*s],[.052,.028,.032,.071,.044*s],[.225,0,0,.039,.052*s]]);
  }
  // The uninscribed fourth stele tile provides a continuous stone surface.
  // Its top-left gutter holds two tones for the eyes and recessed ears.
  const uv=[];
  for(let i=0;i<position.length;i+=3){
    const x=position[i],y=position[i+1],z=position[i+2];
    uv.push((224+x*173+z*21)/256,1-(130-y*405+z*28)/512);
  }
  function inlay(points,ink=3){
    const start=position.length/3;
    for(const [x,h,z] of points){
      position.push(x,h-.26,z);
      uv.push((192+ink)/256,1-4/512);
    }
    index.push(start,start+1,start+2);
  }
  for(const s of [-1,1]){
    const inner=[.018*s,.374,.105],outer=[.059*s,.391,.082],brow=[.042*s,.375,.097];
    inlay(s>0?[outer,inner,brow]:[inner,outer,brow]);
    inlay([[s*.053-.016,.414,.062],[s*.053+.016,.414,.062],[s*.072,.498,.032]],10);
  }
  inlay([[.016,.368,.151],[-.016,.368,.151],[0,.354,.149]]);
  return sculpture(position,index,uv);
}

function bib(){
  // With the neck facing the path, a deeper hem folds over the forelegs.
  const position=[],index=[],uv=[];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,c=Math.cos(a),s=Math.sin(a),fold=i%2?.011:0;
    const front=Math.max(0,c);
    position.push((.117+fold)*s,.034-.123*front,.009+(.106+fold)*c+.017*front);
    position.push(.077*s,.119-.019*front,.016+.073*c);
    // prop_kitsune_bib_stone packs stone on the left, cloth on the right.
    uv.push(.751+.145*s,.19+.246*(1-front),.751+.134*s,.67);
    const j=i*2,k=(i+1)%10*2;
    index.push(j,k,k+1,k+1,j+1,j);
  }
  return sculpture(position,index,uv);
}

let figures;
export function carvePeakFox(stone,cloth){
  figures??={stone:fox(),cloth:bib()};
  stone.geometry=figures.stone;
  cloth.geometry=figures.cloth;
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
