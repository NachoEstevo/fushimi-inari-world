import * as THREE from 'three';
import {float,mix,vec2,vec3,vec4,texture,materialReference,uv,positionGeometry,normalGeometry,positionWorld,smoothstep,positionLocal,attribute,varying,instanceIndex} from 'three/tsl';
import {routeSpec} from './route-spec.mjs';

// Preserve source maps and PBR state while replacing the unsupported GLSL hook.
function nodeCopy(source){
  const material=source.isMeshPhysicalMaterial?new THREE.MeshPhysicalNodeMaterial():new THREE.MeshStandardNodeMaterial();
  const Type=source.isMeshPhysicalMaterial?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
  Type.prototype.copy.call(material,source);
  return material;
}

// The cylindrical faces looking down a 10–14 cm gap collect less skylight
// than the faces looking across the path. Work in object space so this rolls
// round the curve with each post, including in the non-AO quality tier.
const gapLight=()=>normalGeometry.x.abs().mul(.62).add(.56);
// All vertices of a single timber share the same offset. A position-based
// rotation around the post would tilt the grain or open a seam on its back.
const localGrain=()=>varying(float(instanceIndex).mul(vec2(.37703,.75488)).fract());
function tunnelPaint(color,grain,lintel){
  const {blackBaseHeight,crossbarUnderside,pillarCenters}=routeSpec.senbon;
  const p=positionGeometry;
  if(lintel){
    const gap=p.x.abs().sub(pillarCenters*.5).abs();
    const joint=smoothstep(.054,.216,gap).mul(.46).add(.54);
    const under=normalGeometry.y.min(0).mul(.3).add(1);
    return color.mul(joint).mul(under);
  }
  const lifted=grain.sub(.39).mul(.23);
  const foot=smoothstep(blackBaseHeight,blackBaseHeight+.23,p.y.add(lifted)).mul(.34).add(.66);
  const header=float(1).sub(smoothstep(crossbarUnderside-.29,crossbarUnderside,p.y).mul(.48));
  const ring=smoothstep(blackBaseHeight,blackBaseHeight+.034,p.y).mul(.3).add(.7);
  return color.mul(gapLight()).mul(foot).mul(header).mul(ring);
}

function blackSleeve(legacy){
  const mat=nodeCopy(legacy.materials.blackNemakiMat);
  mat.color.set(0xffffff);mat.metalness=.035;mat.roughness=.62;
  mat.normalScale.set(.17,.17);
  const wood=legacy.materials.vermilionMat.map;
  const grain=wood?texture(wood,uv().add(localGrain())).r:float(.4);
  const height=positionGeometry.y;
  const dirt=float(1).sub(smoothstep(.03,.28,height.add(grain.sub(.4).mul(.39))));
  const varnish=vec3(.011,.010,.013).mul(grain.mul(2.3).add(.27));
  const edge=smoothstep(routeSpec.senbon.blackBaseHeight-.013,routeSpec.senbon.blackBaseHeight,height);
  const color=varnish.add(vec3(.039,.028,.017).mul(dirt)).add(edge.mul(.015));
  mat.colorNode=vec4(color.mul(gapLight()),1);
  return mat;
}

// Keep original maps while limiting their exaggerated bare-wood contrast at
// walking distance. Instance tint remains active (multiply, never overwrite).
export function toriiMaterials(legacy,{separateInk=false,smallGate=false}={}){
  const fresh=nodeCopy(legacy.torii.fresh);
  fresh.normalScale.set(.45,.45);fresh.roughness=.68;fresh.clearcoat=.06;fresh.metalness=0;fresh.envMapIntensity=.3;
  const weathered=nodeCopy(legacy.torii.weathered);
  weathered.normalScale.set(.55,.55);weathered.roughness=.78;weathered.clearcoat=.02;weathered.metalness=0;weathered.envMapIntensity=.3;
  const beam=nodeCopy(legacy.materials.vermilionMat);
  // Painted timber is dielectric. Copied metallic/lacquer settings turn the
  // horizontal beam toward white under the bright studio environment.
  beam.color.set(0xffffff);beam.normalScale.set(.12,.12);beam.roughness=.72;
  beam.metalness=0;beam.clearcoat=.02;beam.envMapIntensity=.25;
  if(separateInk){
    // The old column colour/normal maps contain baked, identical donor text.
    // Reuse the original unlettered timber maps below our separate curved ink.
    for(const mat of [fresh,weathered]){
      mat.map=legacy.materials.vermilionMat.map;
      mat.normalMap=legacy.materials.vermilionMat.normalMap;
      mat.roughnessMap=null;
    }
    fresh.color.set(0xffffff);weathered.color.set(0xffffff);
    fresh.normalScale.set(.14,.14);weathered.normalScale.set(.24,.24);
  }
  const paint=(material,pigment,wear,lintel=false)=>{
    // Shift the grain along its length in world space. Adjacent posts no
    // longer display the same knot at exactly the same height. Keep the
    // source normal and colour maps and a single colour sample.
    const shift=positionWorld.x.mul(.217).add(positionWorld.z.mul(.319));
    const grainUv=smallGate
      ?uv().mul(vec2(lintel?.45:1,lintel?1.7:1.65)).add(localGrain())
      :uv().add(vec2(0,shift));
    const texel=material.map?texture(material.map,grainUv):null;
    const lightness=texel?.r??float(.48);
    const pigmentLayer=mix(vec3(...pigment),texel?.rgb??vec3(...pigment),wear);
    let color=pigmentLayer.mul(lightness.sub(smallGate?.38:.48).mul(smallGate?1.24:.62).add(1));
    if(smallGate)color=tunnelPaint(color,lightness,lintel);
    material.colorNode=vec4(materialReference('color','color').mul(color),texel?.a??float(1));
  };
  if(separateInk)paint(fresh,smallGate?[1,.107,.014]:[.91,.110,.019],.21);
  paint(weathered,smallGate?[.76,.133,.037]:[.75,.123,.031],.34);
  paint(beam,smallGate?[.93,.112,.021]:[.82,.093,.015],.21,true);
  // Three's node material applies vertex/instance colour after colorNode. Keep
  // the paint graph multiplicative and let that owner apply instance tint once.
  for(const material of [fresh,weathered,beam])material.userData={...material.userData,precinctLeafReceiver:true};
  if(smallGate){
    const cap=nodeCopy(legacy.materials.blackNemakiMat);
    cap.metalness=0;cap.roughness=.54;
    const trim=attribute('headerTrim','vec3');
    const inset=positionGeometry.x.mul(trim.z).sub(.98).max(0);
    cap.positionNode=beam.positionNode=positionLocal.add(vec3(trim.x,0,trim.y).mul(inset));
    return {fresh,weathered,beam,cap,sleeve:blackSleeve(legacy)};
  }
  return {fresh,weathered,beam};
}
