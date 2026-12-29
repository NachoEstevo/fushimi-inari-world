import * as THREE from 'three/webgpu';
import {SKY_COVER_GRID,encodeSkyCover} from './sky-cover.mjs';

// Local tool, opened with ?audit=1&skyCoverBake=1. It reads the geometry that
// is standing around the camera, so visit the whole walk before finishing.
// Moving things and flat ground never count as cover.
export const COVER_CLEARANCE=1.8,LEAF_SHARE=.6,SUBCELLS=2;
const TRANSIENT=/\b(visitors?|trains?|carriages?|birds?|cats?|petals?|motes?|clouds?|atmosphere|skyline|panorama|flames?|shafts?|backdrop)\b/i;
// Station and temizuya canopies are roofs: only planting names count as leaves.
const LEAVES=/\b(crowns?|foliage|leaf|leaves|leafy|understory|sprays?)\b|Distant Inariyama canopy/i;
// Beyond this range from any mapped path the haze owns the view. The field
// fades out there and compresses to nothing.
export const WALK_RANGE=Object.freeze([55,85]);

export function createSkyCoverBake({scene,ground,segments=[],grid=SKY_COVER_GRID}){
  const w=grid.width*SUBCELLS,h=grid.height*SUBCELLS,cell=grid.step/SUBCELLS,n=w*h;
  const solid=new Float32Array(n),solidHeight=new Float32Array(n),leaf=new Float32Array(n),leafHeight=new Float32Array(n);
  const floor=new Float32Array(n).fill(NaN),seen=new Set(),stats={meshes:0,triangles:0,names:{}};
  const floorAt=i=>{
    if(Number.isNaN(floor[i])){const y=ground(grid.x+((i%w)+.5)*cell,grid.z+(Math.floor(i/w)+.5)*cell);floor[i]=Number.isFinite(y)?y:1e6;}
    return floor[i];
  };
  function add(i,y,area,leaves){
    if(y<floorAt(i)+COVER_CLEARANCE)return;
    if(leaves){leaf[i]+=area;leafHeight[i]+=area*y;}else{solid[i]+=area;solidHeight[i]+=area*y;}
  }
  function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,leaves){
    ax=(ax-grid.x)/cell;bx=(bx-grid.x)/cell;cx=(cx-grid.x)/cell;az=(az-grid.z)/cell;bz=(bz-grid.z)/cell;cz=(cz-grid.z)/cell;
    const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz);
    if(x1<0||z1<0||x0>=w||z0>=h)return;
    const d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az),area=Math.abs(d)/2;
    if(area<1e-6)return;
    // Small pieces add their true area; large ones are sampled at cell centres.
    if(x1-x0<1.5&&z1-z0<1.5){
      const x=Math.floor((ax+bx+cx)/3),z=Math.floor((az+bz+cz)/3);
      if(x>=0&&z>=0&&x<w&&z<h)add(z*w+x,(ay+by+cy)/3,area,leaves);
      return;
    }
    for(let z=Math.max(0,Math.floor(z0));z<=Math.min(h-1,Math.floor(z1));z++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(w-1,Math.floor(x1));x++){
      const px=x+.5-ax,pz=z+.5-az,u=(px*(cz-az)-(cx-ax)*pz)/d,v=((bx-ax)*pz-px*(bz-az))/d;
      if(u>=0&&v>=0&&u+v<=1)add(z*w+x,ay+u*(by-ay)+v*(cy-ay),1,leaves);
    }
  }
  function mesh(object){
    const g=object.geometry,p=g?.attributes?.position,material=[object.material].flat()[0];
    if(!p||!material||object.isSkinnedMesh||material.isMeshBasicMaterial||object.userData.environmentTransient)return;
    if(material.transparent&&!(material.alphaTest>0)&&material.opacity<.9)return;
    let leaves=material.alphaTest>0||LEAVES.test(material.name);
    for(let o=object;o;o=o.parent){if(TRANSIENT.test(o.name))return;leaves||=LEAVES.test(o.name);}
    const count=object.isInstancedMesh?object.count:1,index=g.index,range=g.drawRange;
    const total=Math.min(range.start+range.count,index?index.count:p.count),matrix=new THREE.Matrix4(),local=new THREE.Matrix4(),q=new THREE.Vector3();
    const xyz=new Float64Array(p.count*3);
    for(let i=0;i<count;i++){
      const key=object.uuid+':'+i;
      matrix.copy(object.matrixWorld);
      if(object.isInstancedMesh){
        object.getMatrixAt(i,local);if(Math.abs(local.determinant())<1e-12)continue;matrix.multiply(local);
      }
      const tag=key+':'+matrix.elements[12].toFixed(1)+','+matrix.elements[14].toFixed(1);
      if(seen.has(tag))continue;seen.add(tag);
      for(let v=0;v<p.count;v++){q.fromBufferAttribute(p,v).applyMatrix4(matrix);xyz[3*v]=q.x;xyz[3*v+1]=q.y;xyz[3*v+2]=q.z;}
      for(let t=range.start;t+2<total;t+=3){
        const a=3*(index?index.getX(t):t),b=3*(index?index.getX(t+1):t+1),c=3*(index?index.getX(t+2):t+2);
        triangle(xyz[a],xyz[a+1],xyz[a+2],xyz[b],xyz[b+1],xyz[b+2],xyz[c],xyz[c+1],xyz[c+2],leaves);stats.triangles++;
      }
    }
    stats.meshes++;
  }
  function collect(){
    scene.updateMatrixWorld();
    const visit=o=>{if(!o.visible)return;if(o.isMesh)mesh(o);for(const child of o.children)visit(child);};
    visit(scene);return {...stats,seen:seen.size};
  }
  function blur(source,sigma){
    const radius=Math.ceil(sigma*2.5/cell),kernel=Array.from({length:2*radius+1},(_,i)=>Math.exp(-.5*((i-radius)*cell/sigma)**2));
    const sum=kernel.reduce((a,b)=>a+b),pass=(from,stride,lines,length,step)=>{
      const to=new Float32Array(n);
      for(let l=0;l<lines;l++)for(let i=0;i<length;i++){
        let value=0;
        for(let k=-radius;k<=radius;k++){const j=i+k;if(j>=0&&j<length)value+=from[l*step+j*stride]*kernel[k+radius];}
        to[l*step+i*stride]=value/sum;
      }
      return to;
    };
    return pass(pass(source,1,h,w,w),w,w,h,1);
  }
  // Distance to the walk on an 8 m lattice, enough for a 30 m wide fade.
  function walkRange(){
    if(!segments.length)return ()=>1;
    const step=8,cols=Math.ceil(grid.width*grid.step/step)+1,rows=Math.ceil(grid.height*grid.step/step)+1,field=new Float32Array(cols*rows);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=grid.x+i*step,z=grid.z+j*step;let best=Infinity;
      for(const {a,b}of segments){
        const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)));
        best=Math.min(best,(a[0]+dx*t-x)**2+(a[2]+dz*t-z)**2);
      }
      field[j*cols+i]=Math.min(1,Math.max(0,(WALK_RANGE[1]-Math.sqrt(best))/(WALK_RANGE[1]-WALK_RANGE[0])));
    }
    return (x,z)=>{
      const u=x*grid.step/step,v=z*grid.step/step,i=Math.min(cols-2,Math.floor(u)),j=Math.min(rows-2,Math.floor(v)),s=u-i,t=v-j,k=j*cols+i;
      return (field[k]*(1-s)+field[k+1]*s)*(1-t)+(field[k+cols]*(1-s)+field[k+cols+1]*s)*t;
    };
  }
  // A close kernel leaves a soft line under an eave. The broad one separates
  // the middle of a hall from its open edge.
  function finish(){
    const cover=new Float32Array(n),weighted=new Float32Array(n);
    for(let i=0;i<n;i++){
      const s=Math.min(1,solid[i]),l=(1-s)*(1-Math.exp(-leaf[i]*.35))*LEAF_SHARE;
      cover[i]=s+l;
      weighted[i]=(s?s*solidHeight[i]/solid[i]:0)+(l?l*leafHeight[i]/leaf[i]:0);
    }
    const parts=[[.55,.8],[.45,3.5]].map(([share,sigma])=>[share,blur(cover,sigma),blur(weighted,sigma)]);
    const m=grid.width*grid.height,heights=new Float32Array(m),shares=new Float32Array(m),near=walkRange();
    for(let z=0;z<grid.height;z++)for(let x=0;x<grid.width;x++){
      let c=0,y=0;
      for(let dz=0;dz<SUBCELLS;dz++)for(let dx=0;dx<SUBCELLS;dx++){
        const i=(z*SUBCELLS+dz)*w+x*SUBCELLS+dx;
        for(const [share,a,b]of parts){c+=share*a[i];y+=share*b[i];}
      }
      const i=z*grid.width+x;
      // Half-metre heights and 32 levels of cover are below what the smooth
      // filter shows, and halve the transfer.
      heights[i]=c>.01?Math.round(y/c*2)/2:0;shares[i]=Math.round(near(x,z)*c/(SUBCELLS*SUBCELLS)*31)/31;
      if(shares[i]===0)heights[i]=x?heights[i-1]:0;
    }
    return encodeSkyCover(heights,shares,grid);
  }
  return {collect,finish,stats,layers:{solid,leaf,solidHeight,leafHeight,w,h}};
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
