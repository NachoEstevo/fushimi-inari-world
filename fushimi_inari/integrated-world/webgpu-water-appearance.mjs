import {basinCeiling} from './temizuya-textures.mjs';
import * as THREE from 'three/webgpu';
import {waterClock,waterRipples} from './water-ripples.mjs';
import {cameraPosition,smoothstep,uniform,modelViewMatrix,positionGeometry,normalGeometry,reflect,texture,positionWorld,positionLocal,normalWorldGeometry,faceDirection,normalView,cameraViewMatrix,positionViewDirection,materialColor,materialRoughness,materialOpacity,vec2,vec3,vec4,sin,cos,exp,normalize,dot,abs,clamp,mix,pow,transformNormalToView} from 'three/tsl';

const palettes={pond:{day:'#5a8171',gold:'#75846c',night:'#39555a'},lake:{day:'#4e7e87',gold:'#708b8d',night:'#314a58'},shinike:{day:'#305051',gold:'#515940',night:'#263638'}};

// Two oblique wave fields share the canal's existing mipmapped gradient.
// The slow component modulates wind strength; short capillaries fade first
// down the length of the pond. No displacement of the cut water plane.
function pondRipples(xz,time,strength,shinike){
 const pattern=waterRipples(),range=cameraPosition.sub(positionWorld).length().toVar();
 const p=xz.mul(.108).sub(time.mul(vec2(.010,.016)));
 const q=xz.yx.mul(vec2(.186,-.193)).add(time.mul(vec2(.022,-.006)));
 const lod=range.mul(.041).clamp(0,3.6);
 const a=texture(pattern,p).level(lod).toVar();
 const b=texture(pattern,q).level(lod.add(.48)).toVar();
 const breeze=shinike?a.b.mul(1.06).add(.32):a.b.mul(.71).add(.64);
 const far=smoothstep(29,93,range).oneMinus();
 const wind=strength.mul(breeze).mul(far).mul(shinike?1:.83);
 const slope=a.rg.sub(.5).mul(vec2(.052,.084)).add(b.gr.sub(.5).mul(vec2(-.044,.042)));
 return {slope:slope.mul(wind),light:b.b.sub(.5).mul(.058).mul(wind)};
}

// Only the normal changes. Even tilted lakes retain the authored surface.
export function createWaterAppearance({kind='pond'}={}){
 if(!palettes[kind])throw new RangeError('Water kind must be pond, lake or shinike');
 const shinike=kind==='shinike';
 const roughnessForMode=mode=>shinike?(mode==='night'?.17:mode==='gold'?.13:.14):mode==='night'?.34:kind==='pond'?.28:.24;
 const Material=shinike?THREE.MeshPhysicalNodeMaterial:THREE.MeshStandardNodeMaterial;
 const material=new Material({color:palettes[kind].day,roughness:roughnessForMode('day'),metalness:shinike?0:.08,side:THREE.DoubleSide,...(shinike?{ior:1.333,specularIntensity:1,clearcoat:0,transmission:0,opacity:.62,transparent:true,depthWrite:false,forceSinglePass:true}:{})});
 const time=uniform(0),strength=uniform(1);
 const xz=positionWorld.xz;
 const water=pondRipples(xz,time,strength,shinike);
 const swell=sin(dot(xz,vec2(.17,.11))).mul(.035).add(.97);
 const worldSlope=vec3(water.slope.x,0,water.slope.y);
 const tangentSlope=worldSlope.sub(normalWorldGeometry.mul(dot(worldSlope,normalWorldGeometry)));
 material.normalNode=cameraViewMatrix.transformDirection(normalize(normalWorldGeometry.sub(tangentSlope))).mul(faceDirection);
 material.colorNode=materialColor.mul(swell.add(water.light));
 if(shinike){
  const facing=clamp(abs(dot(normalView,positionViewDirection)),0,1);
  // Fade the suspended colour faster at grazing incidence, so the
  // reflected tree line remains legible across the lake.
  const grazing=facing.oneMinus().toVar();
  const fresnel=grazing.mul(grazing);
  material.roughnessNode=materialRoughness.mul(.32).add(water.light.abs()).clamp(.04,.11);
  material.opacityNode=mix(materialOpacity,.985,fresnel);
  // Energy reflected into the view no longer lights the suspended silt.
  material.colorNode=material.colorNode.mul(fresnel.mul(.94).oneMinus());
 }
 let mode='day';
 material.userData.waterAppearance={
  kind,uniforms:{uWaTime:time,uWaStrength:strength},get mode(){return mode;},
  update:waterClock(time),
  setMode(value){
   if(!palettes[kind][value])throw new RangeError('Water mode must be day, gold or night');
   mode=value;
   material.color.set(palettes[kind][value]);
   material.roughness=roughnessForMode(value);
   strength.value=value==='night'?.78:1;
  }
 };
 return material;
}

export function createBasinWaterAppearance(environment,{impact=[.68,.11],wood=false}={}){
 const material=new THREE.MeshStandardNodeMaterial({color:'#325249',metalness:.08,roughness:.13,envMap:environment,envMapIntensity:1.25});
 const time=uniform(0),light=uniform(1.25),xy=positionGeometry.xy,z=positionGeometry.z;
 const stream=z.greaterThan(.005);
 const phaseX=xy.x.mul(31).add(time.mul(2)),phaseY=xy.y.mul(24).sub(time.mul(1.6));
 const swell=sin(phaseX).mul(cos(phaseY)).mul(.0016);
 material.positionNode=positionLocal.add(vec3(0,0,stream.select(0,swell)));
 const delta=xy.sub(vec2(...impact)),distance=delta.length().toVar();
 // Let each swell arrive with a slightly different spacing as the flow
 // pulses. The same crest drives both the reflected roof and the foam.
 const phase=distance.mul(94).sub(time.mul(7));
 const falloff=exp(distance.mul(-3.25));
 const ring=cos(phase.add(sin(phase.mul(.42)).mul(.66))).mul(falloff);
 const ripple=normalize(delta.add(vec2(.0001))).mul(ring).mul(.128)
  .add(vec2(cos(phaseX.add(sin(phaseY))),sin(phaseY)).mul(.047));
 const slope=normalize(vec3(ripple,1)),normal=stream.select(normalGeometry,slope).toVar();
 material.normalNode=transformNormalToView(normal);

 // Draw the falling jet with the same uniform clock as the impact rings.
 const flow=sin(z.mul(161).add(time.mul(22)));
 const glint=flow.mul(.22).add(.78).mul(normal.x.abs().mul(.73).add(.51));
 const air=exp(distance.mul(-47)).mul(ring.mul(.36).add(.64));
 const crest=ring.max(0).toVar();
 const sparkle=crest.mul(crest).mul(crest).mul(flow.mul(.067).add(.15));
 const view=normalize(vec4(positionViewDirection,0).mul(modelViewMatrix).xyz);
 const ray=reflect(view.negate(),normal);
 const ceilingUv=ray.xy.div(ray.z.max(.12)).add(xy.mul(.55)).mul(.081).add(.5);
 const reflection=texture(basinCeiling(wood),ceilingUv).rgb;
 const grazing=pow(dot(view,normal).clamp(0,1).oneMinus(),3);
 const sunlight=reflection.mul(grazing.mul(.22).add(.063));
 const spray=vec3(.43,.56,.55).mul(stream.select(glint,air.add(sparkle)));
 // Rims hide part of the sky, with an elliptical lip at Okusha and a
 // rectangular one at the entrance. Both share the falling jet's draw.
 const rim=wood?xy.div(vec2(.466,.284)).length().oneMinus().mul(.3):
   xy.x.abs().negate().add(.942).min(xy.y.abs().negate().add(.467));
 const access=stream.select(1,smoothstep(0,.144,rim).mul(.54).add(.46));
 material.aoNode=access;
 material.emissiveNode=sunlight.mul(access).add(spray).mul(light);
 material.userData.waterAppearance={update:waterClock(time),setMode(mode){light.value=material.envMapIntensity=mode==='night'?.08:mode==='gold'?.85:1.25;}};
 return material;
}
