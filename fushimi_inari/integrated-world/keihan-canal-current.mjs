import * as THREE from 'three';
import {canalBankX,deckSpan} from './keihan-canal.mjs';
import {ledgeWidth} from './keihan-canal-banks.mjs';
import {canalSkyline,skyline} from './keihan-canal-skyline.mjs';

const palettes={
 day:{bed:'#2a362a',sky:'#aecbdc',power:.76},
 gold:{bed:'#413c29',sky:'#efb381',power:.55},
 night:{bed:'#151e22',sky:'#384e69',power:.095}
};

// A periodic height gradient instead of a new trigonometric sum per pixel.
// Integer modes close the tile exactly. The strongest crests span the flow.
// B and A carry the long and short variations of the same height field.
export function canalWaves(){
 const n=128,data=new Uint8ClampedArray(n*n*4);
 const heights=new Float32Array(n*n),k=2*Math.PI/n;
 const modes=[[1,3,1.24],[-3,2,.78],[4,7,.58],[-6,11,.44],[5,16,.34],[-3,21,.26],[11,23,.23],[-17,19,.19],[4,33,.13],[19,-26,.12]];
 for(let i=0;i<modes.length;i++){
  const [u,v,a]=modes[i];
  const row=Float32Array.from({length:n},(_,j)=>Math.sin(k*j+i*2.357)*a);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)heights[y*n+x]+=row[(x*u+y*v)&127];
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x;
  const dx=heights[y*n+((x+1)&127)]-heights[y*n+((x-1)&127)];
  const dz=heights[((y+1)&127)*n+x]-heights[((y-1)&127)*n+x];
  data[4*i]=128-105*dx;data[4*i+1]=128-85*dz;
  data[4*i+2]=128+42*heights[i];data[4*i+3]=128+36*(dx+dz);
 }
 const map=new THREE.DataTexture(new Uint8Array(data.buffer),n,n);
 map.name='Kamo Canal · ripple gradient';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.needsUpdate=true;
 return map;
}

// Interpolate the distances to the maintenance ledges, not to a rectangle
// around the water. The triangles already break at each change of course.
function banks(geometry,bridge,nodes){
 const p=geometry.attributes.position;
 const data=new Float32Array(p.count*(nodes?2:3));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  const a=x-canalBankX(-1,z)-ledgeWidth(-1),b=canalBankX(1,z)-x-ledgeWidth(1);
  if(nodes){
   data[2*i]=a;data[2*i+1]=b;
  }else{
   // Legacy pond shading keeps its contact ramp on the original vertices.
   const [,v]=bridge.relative(x,z),d=Math.abs(v-bridge.mid)-bridge.halfWidth;
   const shade=(Math.min(a,b)<0?.52:1)*(d<0?.31:d<4?.83:1);
   data.fill(shade,3*i,3*i+3);
  }
 }
 if(nodes)geometry.setAttribute('canalBanks',new THREE.BufferAttribute(data,2));
 else geometry.setAttribute('color',new THREE.BufferAttribute(data,3));
}

// Ray from a ripple to the nearest bank or the two visible bridge faces.
// Heights use the same surveyed approach as the deck, including its grade.
function reflection({bridge,level,normal,shore,atlas,sky,power,range,acrossDeck}){
 const {Fn,If,vec2,vec3,float,dot,mix,texture,smoothstep,positionWorld,cameraPosition,reflect}=THREE.TSL;
 const {reach,scale,rise,height}=skyline;
 const {west,along,across,length,westY,eastY}=bridge;
 return Fn(()=>{
  const light=vec3(0).toVar();
  If(range.lessThan(150),()=>{
   const view=cameraPosition.sub(positionWorld).normalize().toVar();
   const ray=reflect(view.negate(),normal).toVar();
   const sideways=ray.x.sub(ray.z.mul(.073));
   const east=sideways.greaterThan(0);
   const travel=east.select(shore.y,shore.x).max(0).div(sideways.abs().max(.012)).toVar();
   const z=positionWorld.z.sub(west[2]).add(ray.z.mul(travel));
   const u=z.mul(scale).div(z.abs().add(reach)).add(.5);
   const y=ray.y.mul(travel).div(rise).clamp(0,1);
   const v=y.clamp(3/height,1-3/height).mul(.5).add(east.select(.5,0));
   const lod=travel.add(range).mul(.027).clamp(.3,2.35);
   const sample=texture(atlas,vec2(u,v)).level(lod);
   const image=sample.rgb.mul(power).add(sky.mul(sample.a)).toVar();
   const relative=positionWorld.xz.sub(vec2(west[0],west[2]));
   // Clip the reflected ray against the strip spanned by the deck. A
   // grazing ray can emerge at the far side and still reach open sky.
   const dn=dot(ray.xz,vec2(...across)).toVar();
   const v0=acrossDeck.mul(dn.sign().negate());
   const rate=dn.abs().max(.004);
   const entry=v0.sub(bridge.halfWidth).div(rate).max(0).toVar();
   const exit=v0.add(bridge.halfWidth).div(rate).toVar();
   const wall=travel.mul(rate).sub(v0).abs();
   const lit=smoothstep(bridge.halfWidth-1.07,bridge.halfWidth+1.69,wall).max(smoothstep(2.21,3.52,travel.mul(ray.y)));
   image.mulAssign(lit.mul(.73).add(.27));
   If(exit.greaterThan(0).and(entry.lessThan(travel)),()=>{
    const at=dot(relative.add(ray.xz.mul(entry)),vec2(...along)).toVar();
    const grade=(eastY-westY)/length;
    const h=ray.y.mul(entry).sub(at.mul(grade).add(westY-level)).toVar();
    const end=h.add(exit.min(travel).sub(entry).mul(ray.y.sub(dot(ray.xz,vec2(...along)).mul(grade))));
    const emerged=smoothstep(-1,1,travel.sub(exit)).mul(.86).add(.14);
    const through=smoothstep(-.56,-.39,end).oneMinus().mul(emerged);
    const paint=smoothstep(.05,.13,h).mul(smoothstep(1.02,1.11,h).oneMinus());
    const bars=at.mul(Math.ceil(length/2.35)/length).fract().sub(.5).abs().mul(2);
    const uprights=smoothstep(.87,.98,bars).mul(.89).add(.11);
    const rung=h.sub(.17).abs().min(h.sub(.81).abs()).min(h.sub(1.03).abs());
    const rails=paint.mul(uprights.max(smoothstep(.032,.097,rung).oneMinus()));
    const beam=mix(vec3(.009,.015,.013),vec3(.123,.13,.12),smoothstep(-.47,-.38,h));
    const deck=mix(beam.mul(power),image,through.max(smoothstep(-.04,.03,h)));
    const crossing=mix(deck,vec3(.63,.057,.019).mul(power),rails);
    image.assign(mix(image,crossing,smoothstep(0,.53,travel.sub(entry))));
   });
   const facing=dot(view,normal).clamp(0,1);
   const fresnel=float(.031).add(facing.oneMinus().pow(3.24).mul(.88));
   const toe=smoothstep(-.12,.71,shore.x.min(shore.y)).mul(.8).add(.2);
   light.assign(image.mul(fresnel).mul(toe).mul(smoothstep(84,150,range).oneMinus()));
  });
  return light;
 })();
}

function current(material,bridge,level,pattern,atlas){
 const {Fn,If,vec2,vec3,texture,positionWorld,cameraPosition,attribute,dot,uniform,mix,smoothstep,materialColor,cameraViewMatrix}=THREE.TSL;
 const sky=uniform(new THREE.Color()),power=uniform(1);
 const {uWaTime:time,uWaStrength:strength}=material.userData.waterAppearance.uniforms;
 const shore=attribute('canalBanks','vec2');
 const range=cameraPosition.sub(positionWorld).length().toVar();
 const ripples=Fn(()=>{
  const value=vec3(0).toVar();
  If(range.lessThan(150),()=>{
   const p=positionWorld.xz;
   const lod=range.mul(.058).clamp(0,3.3);
   const a=texture(pattern,p.mul(.168).sub(vec2(.0016,.0207).mul(time))).level(lod);
   const b=texture(pattern,p.yx.mul(.284).sub(vec2(.0281,-.0037).mul(time))).level(lod.add(.43));
   const slope=a.rg.sub(.5).mul(vec2(.084,.128)).add(b.gr.sub(.5).mul(.061));
   const weight=smoothstep(32,135,range).oneMinus().mul(strength);
   value.assign(vec3(slope,a.b.add(b.a).sub(1)).mul(weight));
  });
  return value;
 })().toVar();
 const normal=vec3(ripples.x,1,ripples.y).normalize().toVar();
 material.normalNode=cameraViewMatrix.transformDirection(normal);
 const rel=positionWorld.xz.sub(vec2(bridge.west[0],bridge.west[2]));
 const acrossDeck=dot(rel,vec2(...bridge.across)).sub(bridge.mid).toVar();
 const outside=acrossDeck.abs().sub(bridge.halfWidth).toVar();
 const cover=smoothstep(-1.44,2.53,outside).mul(.60).add(.40);
 const wet=smoothstep(-.21,.63,shore.x.min(shore.y)).mul(.72).add(.28);
 const depth=smoothstep(.14,2.21,shore.x.min(shore.y));
 const shallows=mix(vec3(1.54,1.21,.84),vec3(1),depth);
 material.aoNode=cover.mul(wet).mul(.46);
 material.colorNode=materialColor.mul(shallows).mul(cover).mul(wet).mul(ripples.z.mul(.23).add(.94));
 material.emissiveNode=reflection({bridge,level,normal,shore,atlas,sky,power,range,acrossDeck});
 return palette=>{sky.value.set(palette.sky);power.value=palette.power;};
}

export function finishCanalWater(mesh,layout,features,surfaces){
 const {canal}=layout,bridge=deckSpan(layout.bridge);
 const {material,geometry}=mesh;
 const nodes=!!(material.isNodeMaterial&&THREE.TSL);
 banks(geometry,bridge,nodes);
 material.vertexColors=!nodes;
 material.metalness=0;
 const effect=material.userData.waterAppearance;
 const {update,setMode}=effect;
 let apply;
 if(nodes){
  const atlas=canalSkyline(features,surfaces.terrainHeight??surfaces.height,canal.waterY,bridge.west[2]);
  apply=current(material,bridge,canal.waterY,canalWaves(),atlas);
 }
 let last=0,phase=0;
 effect.update=(seconds,speed=1)=>{
  if(!Number.isFinite(speed)||speed<0)throw new RangeError('Water speed must be finite and nonnegative');
  if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Water time must be finite nonnegative elapsed seconds');
  // Integrate elapsed time. Entering Zen, reduced motion and resuming
  // after an inactive tab never advance the phase by an entire clock age.
  phase+=Math.min(.1,Math.max(0,seconds-last))*speed;
  last=seconds;
  update(phase);
 };
 effect.setMode=mode=>{
  setMode(mode);
  material.color.set(palettes[mode].bed);
  material.roughness=mode==='night'?.37:.31;
  material.envMapIntensity=.21;
  apply?.(palettes[mode]);
 };
 effect.setMode(effect.mode);
}
