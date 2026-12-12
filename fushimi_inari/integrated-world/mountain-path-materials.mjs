import {ClampToEdgeWrapping} from 'three';
import {fineGranite} from './surface-materials.mjs';

// Mineral chips, capillary stains and the narrow dark joint at the back of
// each step all use the existing 512 × 256 tile and its bump sampler.
export function mountainPathMaterials(legacy){
  const retaining=legacy.materials.stoneMat.clone();
  retaining.roughness=.98;
  retaining.normalScale?.set(.65,.65);
  const tread=fineGranite(),canvas=tread.map.image,ctx=canvas.getContext('2d');
  const w=canvas.width;
  function band(y,height,stops){
    const gradient=ctx.createLinearGradient(0,y,0,y+height);
    for(const [at,color] of stops)gradient.addColorStop(at,color);
    ctx.fillStyle=gradient;ctx.fillRect(0,y,w,height);
  }
  band(0,154,[
    [0,'rgba(216,207,174,.13)'],[.045,'rgba(236,231,205,.44)'],[.12,'rgba(216,211,181,.08)'],
    [.38,'rgba(132,122,89,.03)'],[.72,'rgba(102,91,60,.08)'],[.94,'rgba(58,55,38,.25)'],[1,'rgba(24,23,17,.75)']
  ]);
  band(154,22,[[0,'rgba(63,63,40,.35)'],[.29,'rgba(203,192,148,.18)'],[.7,'rgba(82,81,55,.27)'],[1,'rgba(30,36,15,.8)']]);
  band(176,80,[
    [0,'rgba(217,202,163,.12)'],[.09,'rgba(91,81,59,.27)'],[.38,'rgba(53,47,36,.32)'],
    [.72,'rgba(60,52,38,.47)'],[.88,'rgba(44,42,29,.68)'],[.94,'rgba(23,24,15,.9)'],[1,'rgba(34,31,18,.9)']
  ]);
  let seed=4371;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // The coping is exposed to the forest floor. Keep most moss in its
  // outer groove and leave clean, lightly polished centres on the treads.
  for(let i=0;i<1250;i++){
    const x=Math.floor(random()*(w-8)),patch=Math.sin(x/27)+.62*Math.sin(x/6)+.28*Math.sin(x/2);
    const row=i%4;
    const y=row===0?Math.floor(random()*13):row===1?Math.floor(148-random()**2*(5+4*(1+patch))):
      row===2?Math.floor(171-random()*11):Math.floor(247-random()**2*(13+6*patch));
    ctx.fillStyle=row===2?'rgba(54,67,24,.28)':i%3?'rgba(36,33,24,.17)':'rgba(201,189,149,.18)';
    ctx.fillRect(x,y,1+Math.floor(random()*7),1+Math.floor(random()*3));
  }
  tread.map.wrapT=ClampToEdgeWrapping;tread.map.needsUpdate=true;
  tread.bumpMap=tread.map;tread.bumpScale=.003;tread.roughness=.97;
  return {mountainTread:tread,mountainRetaining:retaining};
}
