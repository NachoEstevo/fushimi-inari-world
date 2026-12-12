import {basinCeiling} from './temizuya-textures.mjs';
import * as THREE from 'three/webgpu';
import {uniform,modelViewMatrix,positionGeometry,normalGeometry,reflect,texture,positionWorld,positionLocal,normalWorldGeometry,faceDirection,normalView,cameraViewMatrix,positionViewDirection,materialColor,materialRoughness,materialOpacity,vec2,vec3,vec4,sin,cos,exp,normalize,dot,abs,clamp,mix,pow,transformNormalToView} from 'three/tsl';

const palettes={pond:{day:'#5a8171',gold:'#75846c',night:'#39555a'},lake:{day:'#4e7e87',gold:'#708b8d',night:'#314a58'},shinike:{day:'#4c563f',gold:'#67694b',night:'#383e34'}};

// Analytic gradients retain the authored water levels: only normals change.
export function createWaterAppearance({kind='pond'}={}){
 if(!palettes[kind])throw new RangeError('Water kind must be pond, lake or shinike');
 const shinike=kind==='shinike';
 const roughnessForMode=mode=>shinike?(mode==='night'?.17:mode==='gold'?.13:.14):mode==='night'?.34:kind==='pond'?.28:.24;
 const Material=shinike?THREE.MeshPhysicalNodeMaterial:THREE.MeshStandardNodeMaterial;
 const material=new Material({color:palettes[kind].day,roughness:roughnessForMode('day'),metalness:shinike?0:.08,side:THREE.DoubleSide,...(shinike?{ior:1.333,specularIntensity:1,clearcoat:0,transmission:0,opacity:.62,transparent:true,depthWrite:false,forceSinglePass:true}:{})});
 const time=uniform(0),strength=uniform(1);
 const a=vec4(...(shinike?[1.25,3.14,.014,.65]:kind==='pond'?[2.7,1.9,.008,.65]:[1.05,.73,.021,.48]));
 const b=vec4(...(shinike?[3.66,-1.52,.009,-.43]:kind==='pond'?[-1.5,3.1,.005,-.43]:[-.61,1.31,.012,-.31]));
 const xz=positionWorld.xz,wa=dot(xz,vec2(-.41,.67)).sub(time.mul(.11)),wb=dot(xz,vec2(.73,.29)).add(time.mul(.14));
 const pa=dot(xz,a.xy).add(time.mul(a.w)).add(sin(wa).mul(1.7)),pb=dot(xz,b.xy).add(time.mul(b.w)).add(sin(wb).mul(1.4));
 const pc=dot(xz,vec2(.53,-.37)).add(time.mul(.19)),pd=dot(xz,vec2(5.13,2.41)).sub(time.mul(.83));
 const da=a.xy.add(vec2(-.41,.67).mul(cos(wa)).mul(1.7)).mul(cos(pa));
 const db=b.xy.add(vec2(.73,.29).mul(cos(wb)).mul(1.4)).mul(cos(pb));
 const longWeight=shinike?.23:.4;
 let slope=da.mul(a.z).mul(longWeight).add(db.mul(b.z).mul(longWeight))
  .add(vec2(.53,-.37).mul(a.z).mul(.3).mul(cos(pc)))
  .add(vec2(5.13,2.41).mul(b.z).mul(.07).mul(cos(pd)));
 if(shinike){
  // Crosswind breaks the long, nearly parallel bands visible at the shore.
  // Shorter ripples follow the original waves, using their gradients above.
  const e=vec2(7.61,-1.5),f=vec2(1.71,7.84);
  const pe=dot(xz,e).add(time.mul(1.33)).add(sin(pa).mul(1.7));
  const pf=dot(xz,f).sub(time.mul(1.81)).add(sin(pb).mul(1.85));
  slope=slope.add(e.add(da.mul(1.7)).mul(cos(pe)).mul(.00148)).add(f.add(db.mul(1.85)).mul(cos(pf)).mul(.00133));
 }
 slope=slope.mul(strength);
 const worldSlope=vec3(slope.x,0,slope.y),tangentSlope=worldSlope.sub(normalWorldGeometry.mul(dot(worldSlope,normalWorldGeometry)));
 material.normalNode=cameraViewMatrix.transformDirection(normalize(normalWorldGeometry.sub(tangentSlope))).mul(faceDirection);
 material.colorNode=materialColor.mul(sin(dot(xz,vec2(.17,.11))).mul(.035).add(sin(pc).mul(.006)).add(.97));
 if(shinike){
  const patch=sin(dot(xz,vec2(.31,-.23)).add(sin(dot(xz,vec2(-.19,.37))).mul(.6)));
  material.roughnessNode=clamp(materialRoughness.add(patch.mul(.012)),.10,.20);
  material.opacityNode=mix(materialOpacity,.94,pow(clamp(abs(dot(normalView,positionViewDirection)),0,1).oneMinus(),5));
 }
 let mode='day';
 material.userData.waterAppearance={kind,uniforms:{uWaTime:time,uWaStrength:strength},get mode(){return mode;},update(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Water time must be finite nonnegative elapsed seconds');time.value=seconds;},setMode(value){if(!palettes[kind][value])throw new RangeError('Water mode must be day, gold or night');mode=value;material.color.set(palettes[kind][value]);material.roughness=roughnessForMode(value);strength.value=value==='night'?.78:1;}};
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
 const ring=cos(distance.mul(94).sub(time.mul(7))).mul(exp(distance.mul(-3.25)));
 const ripple=normalize(delta.add(vec2(.0001))).mul(ring).mul(.128)
  .add(vec2(cos(phaseX.add(sin(phaseY))),sin(phaseY)).mul(.047));
 const slope=normalize(vec3(ripple,1)),normal=stream.select(normalGeometry,slope).toVar();
 material.normalNode=transformNormalToView(normal);

 // Draw the falling jet with the same uniform clock as the impact rings.
 const glint=sin(z.mul(160).add(time.mul(22))).mul(.22).add(.78);
 const air=exp(distance.mul(-47)).mul(ring.mul(.36).add(.64));
 const view=normalize(vec4(positionViewDirection,0).mul(modelViewMatrix).xyz);
 const ray=reflect(view.negate(),normal);
 const ceilingUv=ray.xy.div(ray.z.max(.12)).add(xy.mul(.55)).mul(.081).add(.5);
 const reflection=texture(basinCeiling(wood),ceilingUv).rgb;
 const grazing=pow(dot(view,normal).clamp(0,1).oneMinus(),3);
 const sunlight=reflection.mul(grazing.mul(.22).add(.063));
 const spray=vec3(.32,.43,.43).mul(stream.select(glint,air));
 material.emissiveNode=sunlight.add(spray).mul(light);
 material.userData.waterAppearance={update(seconds){time.value=seconds;},setMode(mode){light.value=material.envMapIntensity=mode==='night'?.08:mode==='gold'?.85:1.25;}};
 return material;
}
