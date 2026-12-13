import {BufferAttribute} from 'three';
import {attribute,varying} from 'three/tsl';

// Earth, grass and street blends all live in [0,1]. Keep the calculations
// in full precision until the last shoulder has been applied, then carry
// three weights in a single aligned vertex word on both browser backends.
export const terrainWeights=varying(attribute('terrainWeights','vec4').xyz,'vTerrainWeights');

export async function packTerrainWeights(geometry,cover,grass,checkpoint){
 const {entranceGround,position}=geometry.attributes;
 const n=position.count,entry=entranceGround.array;
 if(cover.length!==n||grass.length!==n||entry.length!==n)throw new RangeError('Incomplete terrain blend');
 const values=new Uint8ClampedArray(n*4);
 for(let from=0;from<n;from+=32768){
  const end=Math.min(n,from+32768);
  for(let i=from;i<end;i++){
   values[4*i]=cover[i]*255;
   values[4*i+1]=grass[i]*255;
   values[4*i+2]=entry[i]*255;
  }
  const pause=checkpoint();if(pause)await pause;
 }
 geometry.setAttribute('terrainWeights',new BufferAttribute(new Uint8Array(values.buffer),4,true));
 geometry.deleteAttribute('entranceGround');
}
