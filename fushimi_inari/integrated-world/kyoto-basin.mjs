import * as THREE from 'three';

// A west-facing cylindrical strip behind the existing mapped foreground.
// Upper contours come from GSI elevation tiles as seen at Yotsutsuji.
// Subsequent roof, light and forest bands are impressionistic. All three
// plates use identical projection and register against the same world axes.
export const KYOTO_BASIN_URL=new URL('../assets/textures/kyoto-basin-v1.webp?v=streets-2',import.meta.url).href;
export const BASIN_PLATE={width:2048,height:320,level:55,radius:4400,segments:80};
const bands={day:2,gold:1,night:0};

export function createBasinStrip(map){
  const {width,height,level,radius,segments}=BASIN_PLATE;
  const metres=radius*Math.PI/width;
  const geometry=new THREE.CylinderGeometry(radius,radius,height*metres,segments,1,true,-Math.PI,Math.PI);
  geometry.translate(0,(level-height/2)*metres,0);
  // Avoid interpolation with the next lighting plate at its boundaries.
  map.colorSpace=THREE.SRGBColorSpace;
  map.repeat.set(1,(height-2)/(3*height));
  const material=new THREE.MeshBasicMaterial({map,fog:false,side:THREE.BackSide,transparent:true,depthWrite:false});
  const mesh=new THREE.Mesh(geometry,material);mesh.name='Kyoto basin · GSI ridges and distant atmosphere';
  mesh.userData.kyotoBasin=true;mesh.frustumCulled=false;
  function setMode(mode){
    const band=Object.hasOwn(bands,mode)?bands[mode]:bands.day;
    map.offset.y=(band*height+1)/(3*height);
    map.updateMatrix();
  }
  setMode('day');
  return {mesh,setMode,dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();map.dispose();map.image?.close?.();}};
}

export async function loadKyotoBasin(){
  if(typeof createImageBitmap!=='function')return null;
  const response=await fetch(KYOTO_BASIN_URL);
  if(!response.ok)throw new Error('Basin HTTP '+response.status);
  const bitmap=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'});
  if(bitmap.width!==BASIN_PLATE.width||bitmap.height!==BASIN_PLATE.height*3){
    bitmap.close();throw new Error('Unexpected Kyoto basin plate dimensions');
  }
  const map=new THREE.Texture(bitmap);
  map.flipY=false;map.needsUpdate=true;
  return createBasinStrip(map);
}
