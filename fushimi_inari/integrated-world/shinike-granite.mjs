import * as THREE from 'three';

// A single small tile for the shore. Lamination runs across each rock,
// independent of its tilt. The reeds sample one neutral texel of the tile.
export function shoreGranite(){
 const n=128,data=new Uint8Array(n*n*4);
 let seed=18158;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const field=Float32Array.from({length:n*n},rand);
 function noise(x,y,step){
  const a=Math.floor(x/step),b=Math.floor(y/step),mask=n/step-1;
  const read=(i,j)=>field[(j&mask)*n+(i&mask)];
  const t=x/step-a,v=y/step-b;
  return (read(a,b)*(1-t)+read(a+1,b)*t)*(1-v)+(read(a,b+1)*(1-t)+read(a+1,b+1)*t)*v;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,grain=field[i],patch=noise(x,y,16),flake=noise(x,y,4);
  const seam=Math.abs(noise(x,y,32)-.41+.07*flake);
  const lichen=THREE.MathUtils.smoothstep(patch+.26*grain+.33*flake,.93,1.12);
  const tone=90+64*flake+69*grain+36*patch+(grain>.965?63:grain<.09?-53:0)+(seam<.019?34:0);
  data[i*4]=Math.min(255,tone*(1-.18*lichen));
  data[i*4+1]=Math.min(255,tone*(1+.04*lichen));
  data[i*4+2]=Math.min(255,tone*(1-.57*lichen));
  data[i*4+3]=255;
 }
 data.fill(255,0,4);
 const map=new THREE.DataTexture(data,n,n);
 map.name='Shin-ike · wet granite and crustose lichen';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
