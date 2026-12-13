import * as THREE from 'three';

// One byte per square metre of the built-up strip west of Inariyama.
// 0 keeps earth, 128 covers it with stone, higher values darken the
// stone at the foot of a wall. No floor or collision data comes from here.
export const apronGrid=Object.freeze({x:-700,z:-1550,width:1024,depth:2460});

export async function loadKyotoAprons(){
 if(typeof DecompressionStream==='undefined')return null;
 try{
  const reply=await fetch(new URL('./kyoto-aprons-v1.gz',import.meta.url));
  if(!reply.ok)return null;
  let bytes=new Uint8Array(await reply.arrayBuffer());
  if(bytes[0]===31&&bytes[1]===139){
   const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
   bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const {width,depth}=apronGrid;
  if(bytes.length!==width*depth)return null;
  const apron=new THREE.DataTexture(bytes,width,depth,THREE.RedFormat);
  apron.name='Kyoto · lane paving and wall contact';
  apron.minFilter=apron.magFilter=THREE.LinearFilter;
  apron.needsUpdate=true;
  return apron;
 }catch{return null;}
}
