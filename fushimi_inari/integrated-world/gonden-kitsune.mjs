import * as THREE from 'three';
import {batch,finish,headProfile,sculpt} from './romon-kitsune.mjs';
import {seatedBody} from './naihaiden-kitsune.mjs';

// The access torii seen at iqK2tg-TxbY 05:08–05:15 and the right guardian in
// references/real_photos_precinct_map/02_gonden_hall.jpg. Left holds a scroll,
// right a jewel (https://4travel.jp/travelogue/11088456). No guessed donor names.
const stone='#917970',dark='#59443e',red='#ee4330',support=2.48,reach=1.61;

function stoneMap(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,512,256);
  const pixels=ctx.createImageData(256,256);
  let seed=310;
  for(let i=0;i<256*256;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/4294967296,tone=n<.04?145:n>.93?254:201+51*n;
    const k=4*i;pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=tone;pixels.data[k+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  // Thin streaks run down from the overhanging slab.
  for(let i=0;i<18;i++){
    const x=124*(1+Math.sin(i*1.8));
    const wash=ctx.createLinearGradient(x,0,x,57+42*Math.sin(i*.78));
    wash.addColorStop(0,'#5d524944');wash.addColorStop(1,'#5d524900');
    ctx.fillStyle=wash;ctx.fillRect(x,0,7+6*Math.cos(i*1.3),115);
  }
  for(let i=0;i<176;i++){
    const x=129+126*Math.sin(35.8*i),y=129+126*Math.cos(61.4*i);
    ctx.fillStyle=i%3?'#fffddf95':'#75534568';
    ctx.beginPath();ctx.ellipse(x,y,1.6+.8*Math.sin(i),.8+.65*Math.cos(i),i,0,Math.PI*2);ctx.fill();
  }
  // Carved dedication on the upper block. Read right to left on approach.
  ctx.drawImage(canvas,0,0,256,128,256,0,256,128);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 82px "Yu Mincho","Hiragino Mincho ProN",serif';
  ctx.save();ctx.scale(.415,1);
  for(const [px,text] of [[330,'献'],[438,'奉']]){
    const x=px/.415;
    ctx.fillStyle='#fffae8';ctx.fillText(text,x+3,67);
    ctx.fillStyle='#282226';ctx.fillText(text,x,64);
    ctx.fillStyle='#685851';ctx.fillText(text,x-2,60);
  }
  ctx.restore();
  // Paired flutes and central bead on the brown carved seat.
  ctx.drawImage(canvas,0,138,256,64,256,128,256,64);
  ctx.drawImage(canvas,0,0,64,64,256,192,64,64);
  for(const x of [316,452]){
    for(let j=-8;j<=8;j++){
      const h=10+4*Math.cos(j*1.24);
      ctx.fillStyle='#564d46';ctx.fillRect(x+j*4-3,160-h-1,6,h*2+2);
      ctx.fillStyle='#aaa398';ctx.fillRect(x+j*4-2,160-h,4,h*2);
      ctx.fillStyle='#d4c4ae';ctx.fillRect(x+j*4,161-h,2,h*2-3);
    }
  }
  for(const [r,c] of [[14,'#685849'],[12,'#9c8c7e'],[9,'#bdb0a1']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(384,160,r*.53,r,0,0,Math.PI*2);ctx.fill();
  }
  ctx.strokeStyle='#807569';ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<=28;i++){
    const a=i*.32,r=24-i*.79;ctx.lineTo(288+Math.sin(a)*r,224+Math.cos(a)*r);
  }
  ctx.stroke();
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function pedestal(data,cx,low){
  const tone=new THREE.Color();
  function quad(a,b,c,d,paint,rect=[3,4,249,248]){
    const n=data.position.length/3,[x,y,w,h]=rect;
    tone.set(paint);
    for(const p of [a,b,c,d]){
      data.position.push(cx+p[0],p[1],reach+p[2]);
      data.color.push(tone.r,tone.g,tone.b);
    }
    data.index.push(n,n+1,n+2,n,n+2,n+3);
    for(const [u,v] of [[x,y+h],[x+w,y+h],[x+w,y],[x,y]])data.uv.push(u/512,1-v/256);
  }
  const light='#e7e0d8',slate='#706761',shadow='#4d4742';
  for(let i=0;i<4;i++){
    const c=Math.round(Math.cos(i*Math.PI/2)),s=Math.round(Math.sin(i*Math.PI/2));
    const p=(x,y,z)=>[c*x+s*z,y,c*z-s*x];
    // The camera sees a broad face on the approach and a shorter return.
    const band=(y0,y1,w,d,paint,bevel=0,tile)=>{
      const a=(i%2?d:w)/2,b=(i%2?w:d)/2;
      quad(p(-a,y0,b),p(a,y0,b),p(a-bevel,y1,b-bevel),p(bevel-a,y1,b-bevel),paint,tile);
    };
    band(low,.67,2.12,1.63,slate);
    band(.67,.686,2.12,1.63,shadow);
    const half=i%2?.815:1.06,depth=i%2?1.06:.815,n=i%2?5:7;
    for(let j=0;j<n;j++){
      const x=half*(j*2/n-1),end=x+half*2/n;
      quad(p(x+.009,.686,depth),p(end,.686,depth),p(end,1.065,depth),p(x+.009,1.065,depth),j%2?'#e0d9c9':'#d6d1c2');
      quad(p(x,.686,depth),p(x+.009,.686,depth),p(x+.009,1.065,depth),p(x,1.065,depth),slate);
    }
    band(1.065,1.075,2.12,1.63,shadow,-.03);
    band(1.075,1.25,2.18,1.69,'#897e76');
    band(1.25,1.292,2.18,1.69,'#c2b8a7',.126);
    band(1.292,1.643,1.928,1.438,'#958d87');
    band(1.643,1.66,1.928,1.438,shadow,.126);
    band(1.66,2,1.676,1.186,'#9b928a',0,i===0?[261,3,246,121]:undefined);
    band(2,2.012,1.676,1.186,'#c2b9a7',.022);
    // Open scroll-foot bracket between the two granite slabs.
    const w=i%2?.493:.72,d=i%2?.72:.493;
    for(let j=-12;j<12;j++){
      const a=j/12,b=(j+1)/12,r=w-.205;
      const h=t=>2.135+.042*t*t-.021*Math.cos(t*Math.PI*6+.8*Math.sign(t));
      quad(p(a*r,h(a),d),p(b*r,h(b),d),p(b*r,2.229,d),p(a*r,2.229,d),light);
      quad(p(a*r,h(a),d-.116),p(b*r,h(b),d-.116),p(b*r,h(b),d),p(a*r,h(a),d),'#9d958a');
    }
    for(const side of [-1,1]){
      const x=side*(w-.113);
      quad(p(x-.113,2.008,d+.002),p(x+.113,2.008,d+.002),p(x+.113,2.23,d+.002),p(x-.113,2.23,d+.002),light,side>0?[317,194,-58,60]:[259,194,58,60]);
      quad(p(x-.113,2.008,d-.224),p(x+.113,2.008,d-.224),p(x+.113,2.225,d-.224),p(x-.113,2.225,d-.224),slate);
    }
    band(2.229,2.247,1.44,.986,light,-.022);
    band(2.247,2.30,1.484,1.03,'#e6dfd3');
    band(2.30,2.322,1.484,1.03,light,.073);
    band(2.322,support,1.338,.884,'#998074',0,[260,130,248,59]);
  }
  for(const [y,x,z,paint] of [[2.012,.816,.571,'#b1a891'],[2.229,.72,.493,slate],[support,.669,.442,dark]]){
    quad([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],paint);
  }
}

function tail(body){
  body('y',14,stone,[
    [0,.025,-.324,.045,.036,.62],[0,.074,-.372,.054,.065],
    [0,.186,-.449,.073,.064],[0,.31,-.483,.072,.064,.9],
    [0,.452,-.48,.088,.093],[0,.634,-.441,.122,.114],
    [0,.756,-.422,.122,.13,1.07],[0,.889,-.393,.096,.114],
    [0,.991,-.344,.058,.076],[0,1.043,-.297,.009,.013,1.06]
  ],(p,u,v,t,i)=>{
    const flute=Math.cos(6*t-.49*i);
    if(i>2&&i<9){p[0]+=.006*u*flute;p[2]+=.009*v*flute;}
    return .96+.16*flute;
  });
}

function mouth(head,scroll){
  const jaw=scroll?-.16:-.184;
  head('z',10,stone,[
    [0,-.077,.004,.088,.047,.64],[0,-.101,.072,.079,.044,.76],
    [0,jaw+.012,.128,.062,.034],[0,jaw,.187,.059,.024],[0,jaw+.005,.222,.04,.014,.82]
  ]);
  head('z',8,dark,[[0,-.105,.067,.075,.029],[0,-.125,.137,.066,.044]]);
  if(scroll){
    const shape=[];
    const rim=[[.198,.018,.68],[.193,.029,1.18],[.166,.029,.85],[.16,.036,1.21],[.141,.035,.89],[.139,.031,1.16]];
    for(const sign of [-1,1]){
      for(const [x,r,h] of sign<0?rim:rim.reverse()){
        shape.push([sign*x,-.125+.024*x*sign,.18,r,r,h]);
      }
    }
    head('x',10,'#a6927b',shape);
  }else{
    head('z',12,'#998471',[
      [0,-.124,.13,.036,.029,.81],[0,-.129,.16,.056,.054,.93],
      [0,-.13,.194,.054,.05],[0,-.129,.216,.034,.03,1.08],
      [0,-.128,.226,.015,.016,.8],[0,-.128,.237,.006,.006]
    ]);
  }
}

function bib(body){
  body('y',32,red,[
    [0,.882,.109,.222,.219,.91],[0,.888,.109,.224,.218,1.34],[0,.896,.109,.224,.218,.91],
    [0,1.063,.129,.148,.152],[0,1.108,.136,.137,.145,.73],
    [0,1.119,.136,.138,.149,1.15],[0,1.145,.137,.131,.143]
  ],(p,u,v,t,i)=>{
    const gather=THREE.MathUtils.smoothstep(-v,.03,.94),fold=Math.sin(t*8+.63);
    p[1]+=(1.145-p[1])*(.41*gather-.028*v);
    p[2]+=.012*v*fold;
    if(i<3)p[0]+=.011*u*fold;
    return .97+.29*fold;
  },true);
}

// Mirror the stone grain around each section. This carries texture over
// the breast, muzzle and limbs without stretching it down a tangent.
function grain(figure,x,y,z,yaw,pitch){
  const add=sculpt(figure,x,y,z,yaw,pitch);
  return (axis,n,paint,rows,shape)=>{
    add(axis,n,paint,rows,shape);
    const u=.232+.078*Math.sin(rows[0][2]*13),v=.04+Math.abs(Math.cos(yaw))*.11;
    const width=Math.min(.21,Math.max(...rows.map(row=>row[3]))*2);
    let h=v;
    for(let i=0;i<rows.length;i++){
      const [a,b,c]=rows[i];
      if(i>0)h+=Math.hypot(a-rows[i-1][0],b-rows[i-1][1],c-rows[i-1][2])*.58;
      for(let j=0;j<n;j++)figure.uv.push(u+width*(.5-Math.abs(1-2*j/n)),h);
    }
    figure.uv.push(u,v+.025,u,h-.025);
  };
}

function guardian(data,cx,side){
  // Both bodies face the stair, the heads turn back to meet the approach.
  const figure={...batch(),uv:[]},yaw=-side*1.51;
  const body=grain(figure,0,0,0,yaw);
  seatedBody((axis,n,paint,...args)=>body(axis,n,stone,...args));
  for(let i=0;i<figure.position.length;i+=3){
    const y=figure.position[i+1],front=-side*figure.position[i];
    if(front>.12&&y<.5)figure.position[i]+=.04*side*Math.sin(Math.PI*y/.5);
  }
  tail(body);
  const head=grain(figure,-side*.151,1.324,.026,-side*.235,.176);
  const start=figure.position.length;
  const tone=new THREE.Color();
  headProfile((axis,n,paint,...args)=>head(axis,n,tone.set(paint).g>.13?stone:dark,...args));
  for(let i=start;i<figure.position.length;i+=3){
    const tip=THREE.MathUtils.smoothstep(figure.position[i+1],1.45,1.57);
    figure.position[i]+=.037*tip*Math.sign(-side*.151-figure.position[i]);
  }
  mouth(head,side<0);
  const fabric=figure.position.length;
  bib(sculpt(figure,-side*.038,-.01,-.045,-side*1.01));
  const offset=data.position.length/3;
  for(let i=0;i<figure.position.length;i+=3){
    const x=figure.position[i],y=figure.position[i+1],z=figure.position[i+2];
    data.position.push(cx+x*1.157,support+y*1.195,reach+z*1.195);
    if(i>=fabric)data.uv.push(.85,.13);
    else data.uv.push(figure.uv[i*2/3],figure.uv[i*2/3+1]);
  }
  data.index.push(...figure.index.map(i=>i+offset));
  data.color.push(...figure.color);
}

export function buildGondenKitsune(root,layout,surfaces,colliders){
  const name='Gonden · scroll and jewel guardians';
  const previous=root.getObjectByName(name);
  if(previous)return previous.userData;
  const step=surfaces.segments.find(s=>s.id===layout.sourcePath&&s.stair);
  if(!step)return {built:false};
  const y=step.ya-step.rise,[x,z]=layout.center,yaw=layout.yaw+Math.PI;
  const c=Math.cos(yaw),s=Math.sin(yaw),half=layout.pillarSpan/2+1.33;
  const data={...batch(),uv:[]},seats=[];
  for(const side of [-1,1]){
    const cx=side*half,px=x+cx*c+reach*s,pz=z-cx*s+reach*c;
    const levels=[];
    for(const u of [-1.09,0,1.09])for(const v of [-.86,0,.86]){
      const a=px+u*c+v*s,b=pz-u*s+v*c;
      levels.push(surfaces.renderedFloor?.(a,b)??surfaces.terrainHeight(a,b)-.06);
    }
    if(!levels.every(Number.isFinite))return {built:false};
    const bottom=Math.min(...levels)-.09;
    pedestal(data,cx,bottom-y);
    guardian(data,cx,side);
    seats.push({x:px,z:pz,bottom,levels});
  }
  const geo=finish(data);geo.setAttribute('uv',new THREE.Float32BufferAttribute(data.uv,2));
  const mat=new THREE.MeshStandardMaterial({map:stoneMap(),roughness:.91,vertexColors:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;
  mesh.name=mat.name=name;mesh.position.set(x,y,z);mesh.rotation.y=yaw;root.add(mesh);
  for(const p of seats)colliders.push({type:'box',args:[p.x,p.z,1.09,.845,yaw,p.bottom,y+4.4,'gonden_kitsune']});
  mesh.userData={built:true,seats,triangles:data.index.length/3};
  return mesh.userData;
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
