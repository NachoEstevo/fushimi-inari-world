import * as THREE from 'three';

// Periodic patches of moss, bleached stone and black mineral flecks.
// Use the same small plate for both guardians and the carved upper slabs.
function mottling(){
  const size=256,grain=new Uint8Array(size*size*4);
  let seed=7041;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const lattice=Float32Array.from({length:size*size},random);
  const fade=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function band(x,y,n){
    const a=x*n/size,b=y*n/size,i=Math.floor(a),j=Math.floor(b),u=fade(a-i),v=fade(b-j);
    const h=(x,y)=>lattice[(x%n)+(y%n)*size];
    return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v);
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(x+y*size)*4;
    const field=.42*band(x,y,5)+.27*band(x,y,13)+.18*band(x,y,35)+.13*band(x,y,111);
    const grit=random()-.5;
    const growth=THREE.MathUtils.smoothstep(field*.88+.14*grit,.455,.625);
    const lichen=THREE.MathUtils.smoothstep(field+.10*grit,.61,.66);
    const base=207+37*grit+28*band(x,y,59)-136*growth+(random()<.032?-50:0);
    grain[k]=Math.max(0,base+64*lichen);
    grain[k+1]=Math.max(0,base+5*growth+69*lichen);
    grain[k+2]=Math.max(0,base-21*growth+59*lichen);
    grain[k+3]=255;
  }
  const map=new THREE.DataTexture(grain,size,size);
  map.generateMipmaps=true;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

export function pedestalMaterial(){
  const map=mottling();
  return new THREE.MeshStandardMaterial({
    name:'Senbon · weathered granite',map,bumpMap:map,bumpScale:.003,
    vertexColors:true,roughness:.92,envMapIntensity:.19
  });
}

// Closed courses with a shallow chamfer and a recessed bed joint.
// Each pair of adjacent rows gives the bevel, face or exposed shelf.
export function senbonPedestals(contacts,offset,toes,origin){
  const position=[],uv=[],color=[],index=[];
  function quad(corners,tint,plane,scale=1){
    const i=position.length/3;
    for(const [x,y,z,light] of corners){
      position.push(x,y,z);
      uv.push((plane===0?z:x)*scale,(plane===1?z:y)*scale);
      color.push(tint.r*light,tint.g*light,tint.b*light);
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function block(x0,z0,rows,stone,scale){
    const tint=new THREE.Color(stone);
    const corners=([y,w,d,tone=1])=>{
      const r=Math.min(.024,w*.22,d*.22);
      return [[r-w,d],[w-r,d],[w,d-r],[w,r-d],[w-r,-d],[r-w,-d],[-w,r-d],[-w,d-r]]
        .map(([x,z])=>[x+x0,y,z+z0,tone]);
    };
    let phase=x0>0?.371:0;
    const vertex=([x,y,z,tone],normal)=>{
      position.push(x,y,z);
      uv.push((normal===0?z:x)*scale+phase,(normal===1?z:y)*scale+phase*1.6);
      color.push(tint.r*tone,tint.g*tone,tint.b*tone);
    };
    let lo=corners(rows[0]);
    const start=position.length/3;
    for(const p of lo)vertex(p,1);
    for(let j=1;j<7;j++)index.push(start,start+j+1,start+j);
    for(const row of rows.slice(1)){
      const hi=corners(row),joints=row[4];
      if(joints)phase+=.313;
      for(let j=0;j<8;j++){
        const k=(j+1)%8,b=position.length/3;
        const plane=lo[0][1]===hi[0][1]?1:j===2||j===6?0:2;
        // The lower wall is laid in staggered courses. Only split the
        // four broad vertical faces. Leave the turned corners intact.
        if(joints&&j%2===0){
          const remainder=(a,t,key)=>{
            const q=a[j].map((v,i)=>v+(a[k][i]-v)*t);
            if(key){q[plane]=q[plane]+(plane===0?x0-q[0]:z0-q[2])*.011;q[3]*=.187;}
            return q;
          };
          let a=lo[j],d=hi[j];
          for(const t of [...joints.flatMap(v=>[v-.004,v,v+.004]),1]){
            const key=joints.includes(t),e=remainder(lo,t,key),f=remainder(hi,t,key),i=position.length/3;
            for(const p of [a,e,f,d])vertex(p,plane);
            index.push(i,i+1,i+2,i,i+2,i+3);a=e;d=f;
          }
          continue;
        }
        for(const p of [lo[j],lo[k],hi[k],hi[j]])vertex(p,plane);
        index.push(b,b+1,b+2,b,b+2,b+3);
      }
      lo=hi;
    }
    const end=position.length/3;
    for(const p of lo)vertex(p,1);
    for(let j=1;j<7;j++)index.push(end,end+j,end+j+1);
  }
  // Shallow stone valances over the four feet, with a dark rolled
  // underside. The opening under the centre remains genuinely clear.
  function scrolls(x){
    const rock=new THREE.Color(0xa8a48d);
    for(let i=0;i<4;i++){
      const u=Math.cos(i*Math.PI/2),v=Math.sin(i*Math.PI/2);
      const span=i%2?.163:.279,depth=i%2?.531:.408,plane=i%2?0:2;
      function section(t){
        const point=(d,h,g)=>[x+u*t*span+v*d,h,u*d-v*t*span,g];
        const y=1.871-.013*t*t-.041*t**6;
        return [point(depth-.104,1.914,.19),point(depth-.104,y,.18),
          point(depth,y,.66),point(depth,1.913,.88)];
      }
      let a=section(-1);
      for(const t of [-.883,-.66,0,.66,.883,1]){
        const b=section(t);
        quad([a[2],b[2],b[3],a[3]],rock,plane);
        quad([a[1],b[1],b[2],a[2]],rock,1);
        quad([a[0],b[0],b[1],a[1]],rock,plane);
        a=b;
      }
    }
  }
  // The plinths sit on a shallow course. On the uphill bank the soil
  // hides most of its outside face. Below it the entire return is visible.
  function skirt(side,bottom,[front,joint]){
    const stone=new THREE.Color(0xc0bfb1);
    const x=side*(offset+.969),dx=joint[0]-origin[0],dz=joint[1]-origin[1];
    const rear=[joint[0]+dz*side,joint[1]-dx*side];
    const edge=(p,z)=>joint[0]+(p[0]-joint[0])*(z-joint[1])/(p[1]-joint[1]);
    const cut=z=>[edge(z>joint[1]?front:rear,z),z];
    const outline=[cut(.983),[x,.983],[x,-.977],cut(-.977),joint];
    function draw(points,plane){quad(side===1?points:points.reverse(),stone,plane,.83);}
    const point=([u,v],y=-.029,l=.87)=>[u,y,v,l];
    const [a,b,c,d,e]=outline.map(p=>point(p));
    const f=point([x,joint[1]]);
    draw([a,b,f,e],1);draw([e,f,c,d],1);
    for(let i=0;i<outline.length;i++){
      const p=outline[i],q=outline[(i+1)%outline.length],plane=i===0||i===2?2:0;
      const down=p=>point(p,bottom-.085,.41);
      draw([down(p),down(q),point(q,-.101,.7),point(p,-.101,.7)],plane);
      draw([point(p,-.101,.55),point(q,-.101,.55),point(q),point(p)],plane);
    }
  }
  for(const {side,bottom} of contacts){
    const x=side*offset;
    if(toes)skirt(side,bottom,toes[side===1?1:0]);
    block(x,0,[
      [bottom,.877,.877,.53],[.092,.877,.877,.77],[.31,.824,.824,1,[.271,.743]],
      [.318,.814,.814,.56],[.329,.824,.824,.86],[.602,.785,.785,1,[.515]],
      [.608,.77,.77,.53],[.617,.781,.781,.85],[.947,.781,.781,.52,[.292,.764]],
      [.962,.888,.888,.71],[.974,.894,.894],[1.175,.894,.894],[1.189,.883,.883,1.15]
    ],0xd6d3c8,.83);
    block(x,0,[
      [1.185,.76,.76,.67],[1.441,.744,.744],[1.455,.732,.732,1.18],
      [1.455,.627,.627,.73],[1.743,.616,.616],[1.757,.604,.604,.78]
    ],0xaaa999,1.11);
    scrolls(x);
    // Light under the four scroll feet is visible even from the main lane.
    for(const a of [-1,1])for(const b of [-1,1]){
      block(x+a*.401,b*.287,[
        [1.756,.093,.085,.54],[1.78,.119,.109,.78],[1.831,.139,.13],
        [1.906,.146,.135],[1.949,.138,.127,.79]
      ],0xb4b3a4,1.1);
    }
    block(x,0,[
      [1.889,.518,.398,.17],[1.916,.544,.42,.85],[1.987,.541,.415],[2.006,.504,.395,1.1],
      [2.006,.474,.361,.51],[2.035,.501,.371],[2.074,.501,.371],[2.093,.483,.36,1.14],
      [2.093,.452,.326,.79],[2.197,.452,.326],[2.21,.44,.318,1.04]
    ],0xaaa996,1.04);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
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
