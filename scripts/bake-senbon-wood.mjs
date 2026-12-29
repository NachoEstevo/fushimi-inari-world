// node scripts/bake-senbon-wood.mjs (requires cwebp).
// Tile a turned piece of cedar before painting it, so the annual rings
// divert around the same knots where the vermilion flakes or darkens.
import {mkdtemp,writeFile,rm,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const w=384,h=896,pi=Math.PI;
const dir=await mkdtemp(join(tmpdir(),'senbon-wood-'));
const target=fileURLToPath(new URL('../fushimi_inari/assets/textures/senbon/',import.meta.url));
let seed=17102;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,x)=>a+(b-a)*x;
const byte=x=>Math.round(255*clamp(x));
const delta=(x,d)=>x-d*Math.round(x/d);

function field(columns,rows){
  const grid=Float32Array.from({length:columns*rows},rand);
  return (x,y)=>{
    const u=x*columns/w,v=y*rows/h,i=Math.floor(u),j=Math.floor(v);
    const a=smooth(u-i),b=smooth(v-j);
    const at=(s,t)=>grid[(s+columns)%columns+columns*((t+rows)%rows)];
    return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b);
  };
}

const water=field(36,6),coarse=field(9,4),peel=field(84,64),fibre=field(206,28);
const wave=field(21,6),flakes=field(145,282),ring=field(93,8);
const knots=[
  [53,137,10,18,1.7],[226,495,16,28,2.3],[191,513,6,11,.69],
  [329,177,7,13,1.14],[292,823,9,22,1.25],[92,664,4,14,.75],
];
const data=Buffer.alloc(w*h*3);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const fleck=flakes(x,y),dust=rand();
  let u=x+(wave(x,y)-.5)*6+(coarse(x,y)-.5)*26;
  let heart=0,sap=0;
  for(const [cx,cy,rx,ry,k]of knots){
    const a=delta(x-cx,w)/rx,b=delta(y-cy,h)/ry;
    const d2=a*a+b*b;
    if(d2>66)continue;
    const d=Math.sqrt(d2)+(fleck-.5)*.075;
    const halo=Math.exp(-.21*d2);
    u-=rx*k*Math.tanh(2*a)*halo;
    const stamp=1-smooth((d-.46)*1.29);
    heart+=stamp*(.21+.085*Math.cos(26*d)+.17*smooth((.56-d)*6));
    sap+=smooth(1.14-d)+halo*.32;
  }
  const ripples=u*2*pi*43/w+.2*(fleck-.5);
  const fibreValue=fibre(u,y),pore=peel(u,y);
  const late=Math.pow(.5+.5*Math.cos(ripples),4);
  const density=.5+.04*Math.sin(ripples)+.105*(.32-late)+.102*(fibreValue-.5)
    +.155*(ring(u,y)-.5)+.116*(water(x,y)-.5)-heart+.053*(dust-.5);
  const unsealed=.27*pore+.16*fibreValue+.18*fleck+.21*water(x,y)+.08*dust+.1*coarse(x,y)+.26*sap;
  const loss=smooth((unsealed-.68)*13);
  const runoff=.39*coarse(x,y)+.38*water(x,y)+.13*fibreValue+.1*fleck;
  const k=3*(x+w*y);
  data[k]=byte(density);data[k+1]=byte(loss);data[k+2]=byte(runoff);
}

// Short chips with a bright lower rim, long hairline checks along the
// grain. Draw periodically so no check stops at a texture seam.
for(let j=0;j<112;j++){
  const x=rand()*w,y=rand()*h,r=.38+rand()*1.1,run=j<21?rand()*164+44:rand()*11+1.3;
  const phase=rand()*11;
  for(let i=0;i<run;i++){
    const cx=x+Math.sin(phase+i*.023)*1.34+Math.sin(i*.31)*.19;
    for(let a=-2;a<=2;a++){
      const dx=Math.floor(cx)+a;
      const edge=clamp(r-Math.abs(dx-cx)+.56)*Math.sin(pi*i/run)**.44;
      const k=((dx+w)%w+w*(Math.floor(y+i)%h))*3;
      data[k]=Math.round(mix(data[k],a>0?179:42,edge*.77));
      data[k+1]=Math.max(data[k+1],byte(edge*(j<21?.63:.97)));
    }
  }
}
try{
  await mkdir(target,{recursive:true});
  const source=join(dir,'cedar.ppm');
  await writeFile(source,Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),data]));
  execFileSync('cwebp',['-quiet','-m','6','-sharp_yuv','-q','91',source,'-o',join(target,'cedar-v1.webp')]);
}finally{await rm(dir,{recursive:true,force:true});}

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
