import * as THREE from 'three';
import {platformRows,platformSeats} from './keihan-station-platform.mjs';

// Original, tileable PBR fields. The dated platform photo informs scale and
// restrained concrete wear, never supplies photo pixels or baked sunlight:
// https://ameblo.jp/kaze-no-fukumamani/entry-12964772013.html
const clamp=THREE.MathUtils.clamp;
const hash=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
function noise(u,v,cells){
 const x=u*cells,y=v*cells,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),h=(a,b)=>hash((a+cells)%cells,(b+cells)%cells);
 return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(ix,iy),h(ix+1,iy),sx),THREE.MathUtils.lerp(h(ix,iy+1),h(ix+1,iy+1),sx),sy);
}
function texture(data,width,height,name,colorSpace=THREE.NoColorSpace){
 const map=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);map.name=name;map.colorSpace=colorSpace;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=8;map.needsUpdate=true;return map;
}
// The balanced study packs colour and grain into one linear field per surface.
// High repeats the same setting-out at twice the density with separate relief.
// Stone courses and staining at the chair wall: fushimiinari-guide.com/fushimiinari-station/
function surface(kind,floor,high=true){
 const deck=kind==='deck',size=high?512:256,count=size*size;
 const color=new Uint8ClampedArray(count*4);
 const packed=high&&new Uint8Array(count*4),heights=high&&new Float32Array(count);
 const metres=deck?[3,3]:[3.2,3.1];
 const seam=(x,width)=>1-THREE.MathUtils.smoothstep(Math.abs(x-Math.round(x)),0,width);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,n=hash(x+61,y+31)-.5,i=(y*size+x)*4;
  const macro=noise(u,v,5)-.5,medium=noise(u,v,32)-.5;
  let shade,height,rough,ao,warmth;
  if(deck){
   // Dark fine aggregate. The narrow cuts lose their edges over worn patches.
   const joint=Math.max(seam(u*2,.009),seam(v*2,.009))*(.76+.45*medium+.27*n);
   const chip=high?hash(x>>1,y>>1):hash(x,y),fleck=chip>.935?.11:chip<.08?-.145:0;
   const wear=THREE.MathUtils.smoothstep(macro+medium*.56,.06,.47);
   shade=.883+macro*.097+medium*.092+n*.162+fleck-joint*.17+wear*.06;
   height=n*.0012+medium*.0009+fleck*.0014-joint*.0018;
   rough=.902+medium*.12+n*.11-wear*.083;ao=1-joint*.11;
   warmth=.032+macro*.048+n*.032+wear*.025;
  }else{
   const h=metres[1]*v,stone=h<1.08;
   const row=h/.27,course=Math.floor(row),tile=u*5+(course%2)*.5;
   const slab=hash(Math.floor(tile)%5,course+103)-.5;
   const joint=stone?Math.max(seam(row,.048),seam(tile,.021)):seam(u*2,.007);
   // Uneven splashback above the skirting. Do not streak the full wall.
   const wet=1-THREE.MathUtils.smoothstep(h,.105,.38+macro*.29+medium*.15);
   const grit=wet*(.17+medium*.17+n*.21);
   const grain=stone?slab*.132+medium*.048+n*.059:medium*.023+n*.022;
   shade=.958+macro*.054+grain-grit-joint*.15;
   height=medium*.00024+n*(stone?.00032:.00008)-joint*.00145;
   rough=(stone?.86:.81)+medium*.086+n*.074+joint*.1;ao=1-joint*.14;
   warmth=stone?.027+slab*.066+grit*.24:.006;
  }
  // Linear approximation to the sRGB tile, also used as roughness in Balanced.
  const value=high?shade:shade*shade,cast=high?warmth:2*warmth*shade;
  color[i]=255*value;color[i+1]=255*(value-cast*.31);color[i+2]=255*(value-cast);color[i+3]=255;
  if(!high)continue;
  heights[y*size+x]=height;packed[i]=Math.round(ao*255);
  packed[i+1]=Math.round(clamp(rough,0,1)*255);packed[i+3]=255;
 }
 const maps={map:texture(new Uint8Array(color.buffer),size,size,'Station '+kind+' albedo',high?THREE.SRGBColorSpace:THREE.NoColorSpace)};
 if(high){
  const normal=new Uint8Array(count*4);
  const h=(a,b)=>heights[((b+size)%size)*size+(a+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const dx=(h(x+1,y)-h(x-1,y))*size/(2*metres[0]),dy=(h(x,y+1)-h(x,y-1))*size/(2*metres[1]);
   const length=Math.hypot(dx,dy,1),i=(y*size+x)*4;
   normal[i]=Math.round((-.5*dx/length+.5)*255);normal[i+1]=Math.round((-.5*dy/length+.5)*255);
   normal[i+2]=Math.round((.5/length+.5)*255);normal[i+3]=255;
  }
  maps.normalMap=texture(normal,size,size,'Station '+kind+' physical normal');
  maps.roughnessMap=texture(packed,size,size,'Station '+kind+' occlusion / roughness');
 }
 for(const map of Object.values(maps)){
  map.repeat.set(1.5/metres[0],1.5/metres[1]);
  // The 3.2 m wall bays start at z=-200. Keep top and bottom texels separate.
  if(!deck){map.offset.set(.5,-floor/metres[1]);map.wrapT=THREE.ClampToEdgeWrapping;}
 }
 return maps;
}

export function stationBaseSurfaces(floor=31){
 return {mineral:surface('deck',floor,false).map,wall:surface('wall',floor,false).map};
}

export const STATION_CONTACT_BOUNDS=Object.freeze({minX:-323,maxX:-296,minZ:-305,maxZ:-148});
const segmentDistance=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
};
function contact(){
 const width=512,height=1024,data=new Uint8Array(width*height*4),b=STATION_CONTACT_BOUNDS;
 const edge=[[-299.854,-152.040],[-298.340,-201.255],[-303.129,-201.611],[-305.136,-203.503],[-301.979,-303.891]];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const wx=b.minX+x/(width-1)*(b.maxX-b.minX),wz=b.minZ+y/(height-1)*(b.maxZ-b.minZ);
  let amount=1;
  // Static shelter visibility: strongest beside the closed wall, open at rail edge.
  if(wz< -152&&wz> -201&&wx> -306&&wx< -298)amount-=.22*THREE.MathUtils.smoothstep(wx,-306,-301);
  if(wz< -154&&wz> -301&&wx> -321&&wx< -317)amount-=.12;
  for(let i=1;i<edge.length;i++)amount-=.30*Math.exp(-segmentDistance(wx,wz,edge[i-1],edge[i])/.28);
  if(wx>-303&&wx<-299&&wz>-195&&wz<-183){
   for(const [z]of platformRows)for(const px of platformSeats)amount-=.29*Math.exp(-((wx-px)**2/.22+(wz-z)**2/.18));
  }
  for(const px of [-305,-303.4,-301.8]){
   const dx=Math.max(0,Math.abs(wx-px)-.2),dz=Math.max(0,Math.abs(wz+151.45)-.725);
   amount-=.32*Math.exp(-(dx*dx+dz*dz)/.05);
  }
  const border=Math.min(x/(width-1),1-x/(width-1),y/(height-1),1-y/(height-1));
  amount=THREE.MathUtils.lerp(1,clamp(amount,.38,1),THREE.MathUtils.smoothstep(border,0,.01));
  const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(amount*255);data[i+3]=255;
 }
 const map=texture(data,width,height,'Station static shelter and contact occlusion');map.channel=1;map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;return map;
}
export function createStationSurfaceTextures(floor=31,withContact=true){
 return {deck:surface('deck',floor),wall:surface('wall',floor),contact:withContact?contact():null};
}
