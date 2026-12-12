import * as THREE from 'three';

function surfaceMap(data,width,height){
 const map=new THREE.DataTexture(data,width,height);
 map.colorSpace=THREE.SRGBColorSpace;
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
 map.needsUpdate=true;return map;
}

// UV height on both vessels runs from the mottled wet foot to the dressed rim.
// Paint the large runoff marks once, including the softer secondary stains.
let granite;
export function basinGranite(){
 if(granite)return granite;
 const w=512,h=256,data=new Uint8Array(w*h*4);
 let seed=1701;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let u=0;u<w;u++){
  const x=u/w,drip=Math.sin(x*69)+Math.sin(x*243)*.55+Math.sin(x*107)*.82;
  const streak=.11*Math.sin(x*19)+.05*Math.sin(x*620)+.06*drip+random()*.15;
  for(let v=0;v<h;v++){
   const y=v/h,i=(v*w+u)*4;
   const mottle=Math.sin(x*103+y*36)*Math.sin(x*37-y*17)+.52*Math.cos(y*87+x*52);
   const fleck=random(),grain=random()-.5;
   const edge=y+grain*.046+.027*mottle;
   const soak=Math.max(0,Math.min(1,(.38+streak*.78-edge)*3));
   const moss=Math.max(0,Math.min(1,(.19+drip*.071-edge)*10));
   const base=(213+mottle*8+grain*58+(fleck<.057?-86:fleck>.88?42:0))*(1-.55*soak);
   const body=base*(1-Math.max(0,streak-.15)*.68);
   data[i]=Math.max(0,Math.min(255,body*(1.04-.23*moss)));
   data[i+1]=Math.min(255,body);
   data[i+2]=Math.min(255,body*(.956-.38*moss));
   data[i+3]=255;
  }
 }
 granite=surfaceMap(data,w,h);
 granite.wrapS=THREE.RepeatWrapping;granite.anisotropy=4;
 return granite;
}

export function bambooGrain(){
  const data=new Uint8Array(96*64*4);
  for(let u=0;u<96;u++)for(let v=0;v<64;v++){
    const i=(v*96+u)*4;
    const tone=219+Math.sin(u*1.486)*12+Math.sin(u*3.76+v*.047)*12+Math.sin(v*.387+u*.34)*6;
    data[i]=tone+6;data[i+1]=tone;data[i+2]=tone-2;data[i+3]=255;
  }
  const map=surfaceMap(data,96,64);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;return map;
}

// A tiny painted map of the open sides, timber lattice and sky. Project the
// reflected ray onto this local ceiling instead of capturing the scene again.
export function basinCeiling(wood){
 const size=128,bytes=new Uint8Array(size*size*4);
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const x=Math.abs(col-63.5),z=Math.abs(row-63.5),inside=x<42&&z<32;
  let rgb=[184,211,218];
  if(inside){
   rgb=wood?[112,91,65]:[178,154,121];
   const beam=z<2||Math.abs(z-23)<2||x>39;
   if(beam||x%5<1)rgb=wood?[56,42,31]:[101,42,24];
  }else if(x>24&&x<28)rgb=wood?[81,63,46]:[137,66,41];
  else if(z<47&&x%27<8)rgb=[104,124,84];
  const i=(row*size+col)*4;
  bytes[i]=rgb[0];bytes[i+1]=rgb[1];bytes[i+2]=rgb[2];bytes[i+3]=255;
 }
 return surfaceMap(bytes,size,size);
}
