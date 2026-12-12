import * as THREE from 'three';
import {buildLegacy} from './legacy-builders.mjs';

export async function legacyFixture(bell){
  const {window,document}=globalThis;
  globalThis.window??={};
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},
    {get:(obj,k)=>obj[k]??(()=>({width:15,addColorStop(){}}))})})};
  try{
    return await buildLegacy({getMaxAnisotropy:()=>4},{loadTexture:()=>new THREE.Texture(),bell});
  }finally{globalThis.window=window;globalThis.document=document;}
}
