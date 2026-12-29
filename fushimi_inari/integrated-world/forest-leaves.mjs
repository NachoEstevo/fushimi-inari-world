import * as THREE from 'three';

// A single small cutout for the two layers beside the trail. The left half
// is a tapering fern, the right a woody spray. No external image or frame
// updates. Alpha test keeps depth writes and avoids sorting whole cells.
let leafMap;
function makeLeafMap(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.scale(2,2);
  function stem(x,y,u,v,w,color){
    ctx.strokeStyle=color;ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  function blade(x,y,tipX,tipY,width,tone){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(tipY-y,tipX-x));
    const length=Math.hypot(tipX-x,tipY-y);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(length*.34,-width,length*.67,-width*1.24,length,0);
    ctx.bezierCurveTo(length*.65,width*.63,length*.35,width,0,0);
    ctx.fillStyle=tone;ctx.fill();
    stem(0,0,length*.84,0,.95,'#d1d8ad');ctx.restore();
  }
  stem(64,256,64,12,2.8,'#bbbf8a');
  for(let i=0;i<19;i++){
    const t=i/19,y=217-190*t,reach=(51-6*t)*Math.sin(.96+t*2.13);
    for(const side of [-1,1]){
      const y0=y+(side<0?3.8:0);
      blade(64,y0,64+side*reach,y0-14-8*t,5.2-2*t,
        ['#b7c899','#dde5c1','#ebf2d0','#c7dbae'][(i+side+1)%4]);
    }
  }
  blade(64,34,64,5,4.5,'#e5e4b2');
  const tints=['#b1c19d','#dbe8bd','#f6efcb','#d2dcb1','#899f83'];
  stem(192,256,191,38,4.4,'#9f916b');
  for(let i=0;i<9;i++){
    const y=208-i*18,side=i%2?-1:1,reach=25+15*Math.sin(.67+i*.36);
    const dx=side*reach,dy=-39-13*Math.cos(i*.85);
    stem(192,y,192+dx,y+dy,2.4,'#b6b78b');
    for(let j=0;j<6;j++){
      const t=.27+j*.15,x0=192+t*dx,y0=y+t*dy;
      const spread=(j%2===0?-1:1)*side;
      const w=7.2+1.6*Math.sin(i+j*2);
      const tipX=x0+(j===5?side*16:spread*12+side*8.5);
      const tipY=Math.max(5,y0-(j===5?17:12+Math.sin(3*i+j)*6));
      blade(x0,y0,tipX,tipY,w,tints[(i+j*3)%5]);
    }
  }
  blade(191,48,184,5,10,'#e1ecbc');
  const map=new THREE.CanvasTexture(canvas);
  map.name='Mountain fern and evergreen sprays';
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function forestLeafMaterial(){
  if(!leafMap&&typeof document!=='undefined')leafMap=makeLeafMap();
  return new THREE.MeshStandardMaterial({map:leafMap??null,vertexColors:true,side:THREE.DoubleSide,
    roughness:.96,alphaTest:.32,alphaToCoverage:true});
}

// The arch, colour gradient and outward-facing folds live in the vertices.
// Margins use low fern fans, while the slope combines those with small shrubs.
export function forestLeaves(detail='near',margin=false){
  const positions=[],colors=[],uv=[],indices=[],far=detail==='far';
  const sprays=far?3:margin?8:14;
  for(let i=0;i<sprays;i++){
    const fern=margin||i%4===1;
    const angle=i*2.399963+.24+Math.sin(i*3.2)*.14;
    const radial=Math.sin(i*4.93)*.5+.5;
    const dx=Math.cos(angle),dz=Math.sin(angle);
    const reach=fern?.62+.166*radial:.31+.36*radial;
    const height=fern?.29+.21*Math.cos(i*4.12):.855-radial*.48;
    const width=(far?.422:fern?.174:.285)*(.9+.14*Math.sin(i));
    const steps=far?1:2;
    for(let j=0;j<=steps;j++){
      const t=j/steps,arch=Math.sin(t*Math.PI);
      const radius=reach*(t-.068*arch),y=height*t+(fern?.273:.194)*arch;
      const w=width*(.49+.47*t+.278*arch);
      const light=(.3+t*.73+arch*.24)*(.89+.225*Math.sin(i*4.49));
      for(const side of [-1,1]){
        positions.push(dx*radius-dz*w*side,y+arch*.035*side*Math.cos(i),dz*radius+dx*w*side);
        uv.push((fern?0:.5)+(side<0?.007:.493),.01+t*.98);
        colors.push((fern?.218:.134)*light,(fern?.38:.29)*light,(fern?.092:.114)*light);
      }
      if(j){
        const k=positions.length/3-4;
        indices.push(k,k+1,k+2,k+1,k+3,k+2);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}

// From the shrine, individual leaf cutouts fall below a pixel. Keep the
// shaded centre of each crown visible when the sparse edges mip away.
export function woodlandCrownGeometry(sprays=45){
 const positions=[],normals=[],colors=[],uv=[];
 function vertex(x,y,z,u,v,shade){
  positions.push(x,y,z);uv.push(u,v);
  const length=Math.hypot(x,y+.58,z)||1;
  normals.push(x/length,(y+.58)/length,z/length);
  const light=(.93+.87*y)*shade;
  colors.push(.142*light,.197*light,.089*light);
 }
 // The woody half of the trail's evergreen atlas has a centre stem.
 // Anchor the inner shadow to it and layer broad sprays around that core.
 const core=new THREE.IcosahedronGeometry(.47),p=core.attributes.position;
 for(let i=0;i<p.count;i++){
  vertex(p.getX(i),.83*p.getY(i),p.getZ(i),.75,.31,.53);
 }
 core.dispose();
 // Keep the same silhouette with fewer, slightly broader leaf sprays for
 // groups that are mostly seen across the pond.
 const width=Math.min(1.18,Math.sqrt(45/sprays));
 for(let i=0;i<sprays;i++){
  const t=(i+.5)/sprays,a=i*2.399963,h=.93*(t-.5);
  const dx=Math.cos(a),dz=Math.sin(a),variation=Math.sin(4.53*i);
  const reach=.85-1.38*h*h+variation*.062;
  for(const [u,v]of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
   const side=(u-.5)*(.81+.14*variation)*width;
   const r=v?reach:-.14;
   const y=v?h+.216*variation:h*.54-.12;
   vertex(dx*r-dz*side,y+side*.53,dz*r+dx*side,.505+.49*u,.01+.98*v,.91+.24*variation+.54*v);
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return g;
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
