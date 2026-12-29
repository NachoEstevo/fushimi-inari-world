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
// The old second increment was almost twice the first. After eight
// timbers both axes landed near the same knot. Use a two-dimensional R2
// sequence and keep replacement cohorts from starting on the same cut.
const localGrain=(weathered=false)=>varying(float(instanceIndex).mul(vec2(.75487767,.56984029))
  .add(weathered?vec2(.41,.59):vec2(.07,.31)).fract());
function tunnelPaint(color,grain,lintel,aged=false){
  const {blackBaseHeight,crossbarUnderside,pillarCenters}=routeSpec.senbon;
  const p=positionGeometry;
  if(lintel){
    const gap=p.x.abs().sub(pillarCenters*.5).abs();
    const joint=smoothstep(.054,.216,gap).mul(.46).add(.54);
    // A narrow line of worn paint at the lower arris catches the bounce
    // from the paving. Recess the underside as it reaches the upright.
    const under=normalGeometry.y.min(0).mul(.23).add(1);
    const arris=smoothstep(.001,.009,p.y.sub(crossbarUnderside).abs()).oneMinus()
      .mul(normalGeometry.z.abs()).mul(.19);
    return color.mul(joint).mul(under.add(arris));
  }
  const lifted=grain.sub(.39).mul(.23);
  const foot=smoothstep(blackBaseHeight,blackBaseHeight+.23,p.y.add(lifted)).mul(.34).add(.66);
  const header=float(1).sub(smoothstep(crossbarUnderside-.29,crossbarUnderside,p.y).mul(.48));
  const ring=smoothstep(blackBaseHeight,blackBaseHeight+.034,p.y).mul(.3).add(.7);
  // Repeated contact and water lift the paint directly above the black
  // sleeve. Break up the edge with the same cedar sample used for the
  // fibres, keeping the dedication clear above the worn band.
  const scuff=p.y.sub(blackBaseHeight).add(grain.sub(.42).mul(.68));
  const exposed=smoothstep(.005,aged?.205:.081,scuff).oneMinus().mul(aged?.91:.54);
  const wood=mix(vec3(.071,.034,.016),vec3(.44,.292,.137),grain);
  const paint=mix(color.mul(vec3(1.04,1.13,1.05)),wood,exposed);
  return paint.mul(gapLight()).mul(foot).mul(header).mul(ring);
}

// The vertex stage places all four nuki profiles and both post charts.
// Lighting uses a second coordinate system, so rotating the wood grain
// never rotates sunlight, dirt at the foot or spill from the lamps.
function timberField(light,lintel){
  const atlas=light.timber,n=normalGeometry,p=positionGeometry;
  const post=vec2(uv().x.mul(15),p.y.mul(23/(routeSpec.senbon.height-.16)).clamp(0,23));
  const face=n.y.greaterThan(.5).select(float(3),n.z.add(1).round());
  const beam=vec2(p.x.div(2.55).add(.5).saturate().mul(31),face.add(24));
  const q=attribute('timberOrigin','vec2').add(lintel?beam:post).add(.5);
  return texture(atlas,varying(q.div(vec2(atlas.image.width,atlas.image.height))));
}

function timberLight(mat,color,light,lintel=false){
  if(!light?.timber)return color;
  const {day,gold,lamps,rain=float(0)}=light;
  const field=timberField(light,lintel);
  const warm=field.a.mul(255/127).sub(128/127).max(0);
  const sky=field.r;
  const open=sky.mul(.97).add(lintel?.43:.35);
  const ambient=day.mul(.95).add(gold.mul(.62)).add(.29);
  const rebound=vec3(1.07,.9,.84).mul(open).mul(ambient).mul(rain.mul(.12).oneMinus());
  // Keep the moving pool for visitors. A low indirect term continues
  // along the tunnel where the three dynamic lights have left the view.
  const sun=vec3(1.05,.935,.7).mul(field.g).mul(day)
    .add(vec3(.85,.49,.21).mul(field.b).mul(gold));
  const spill=vec3(.47,.23,.07).mul(warm).mul(lamps);
  mat.emissiveNode=color.mul(sun.mul(rain.oneMinus()).add(spill));
  mat.aoNode=sky.mul(.54).add(.46);
  return color.mul(rebound.add(warm.mul(lamps).mul(.22)));
}

function blackSleeve(legacy,light){
  const mat=nodeCopy(legacy.materials.blackNemakiMat);
  mat.color.set(0xffffff);mat.metalness=.035;mat.roughness=.62;
  mat.normalScale.set(.17,.17);
  const wood=legacy.materials.vermilionMat.map;
  const grain=wood?texture(wood,uv().add(localGrain())).r:float(.4);
  const height=positionGeometry.y;
  const dirt=float(1).sub(smoothstep(.03,.28,height.add(grain.sub(.4).mul(.39))));
  const varnish=vec3(.011,.010,.013).mul(grain.mul(2.3).add(.27));
  const edge=smoothstep(routeSpec.senbon.blackBaseHeight-.013,routeSpec.senbon.blackBaseHeight,height);
  const cap=routeSpec.senbon.blackBaseHeight;
  const rim=float(1).sub(smoothstep(.001,.006,height.sub(cap-.008).abs()));
  const color=varnish.add(vec3(.049,.039,.025).mul(dirt)).add(edge.mul(.012)).add(rim.mul(.018));
  mat.envMapIntensity=.34;mat.roughness=.72;
  mat.colorNode=vec4(timberLight(mat,color.mul(gapLight()),light),1);
  return mat;
}

// Widely spaced mountain gates see more sky than Senbon. The collar traps
// moisture, and each mortise darkens the wood on both sides of the joint.
// Work in the original gate coordinates, before the size and slope changes.
function mountainPaint(color,grain){
  const p=positionGeometry;
  const dx=p.x.abs().sub(1.24).abs();
  const joint=smoothstep(.123,.297,dx.max(p.y.sub(2.64).abs().mul(.918))).mul(.47).add(.53);
  const socket=smoothstep(.68,.954,p.y.add(grain.sub(.52).mul(.19))).mul(.42).add(.58);
  const top=float(1).sub(smoothstep(2.86,3.235,p.y).mul(.34));
  const under=normalGeometry.y.min(0).mul(.33).add(1);
  // The vertical strut seats against the top beam and the through rail.
  const strut=smoothstep(.08,.176,p.x.abs()).oneMinus();
  const seat=smoothstep(.135,.221,p.y.sub(2.91).abs());
  const contact=strut.mul(seat).mul(.41).oneMinus();
  const sides=normalGeometry.x.abs().mul(.24).add(.801);
  return color.mul(socket).mul(joint).mul(top).mul(under).mul(sides).mul(contact);
}

function mountainSleeve(legacy,wood){
  const material=nodeCopy(legacy.materials.blackNemakiMat);
  material.color.set(0xffffff);material.map=wood;material.roughnessMap=null;
  material.normalScale.set(.19,.19);material.metalness=.046;
  material.roughness=.66;material.envMapIntensity=.28;
  const finish=texture(wood,attribute('cedarUv','vec2').add(localGrain()));
  const y=positionGeometry.y;
  const dust=float(1).sub(smoothstep(.039,.237,y.add(finish.b.sub(.5).mul(.261))));
  const rim=float(1).sub(smoothstep(.002,.008,y.sub(.666).abs()));
  const lacquer=vec3(.014,.013,.017).mul(finish.r.mul(2.56).add(.21));
  const patina=lacquer.add(vec3(.037,.032,.023).mul(dust)).add(rim.mul(.024));
  material.colorNode=vec4(patina.mul(smoothstep(.62,.68,y).mul(.32).add(.89)),1);
  return material;
}

// Keep original maps while limiting their exaggerated bare-wood contrast at
// walking distance. Instance tint remains active (multiply, never overwrite).
export function toriiMaterials(legacy,{separateInk=false,smallGate=false,light=null,mountainWood=null}={}){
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
    // A slight slope on lengthwise grain, as on a plank cut across
    // growth rings, avoids matching knot pairs across the same beam.
    // The cedar fibres run along V. Use physical metres for the nuki,
    // wedges and shimaki, including faces that have unit box UVs.
    const p=positionGeometry;
    const across=normalGeometry.y.abs().greaterThan(.68).select(p.z,p.y);
    const along=p.x.add(p.z.mul(normalGeometry.x.abs()));
    const course=lintel?varying(vec2(across.mul(1.41).add(p.x.mul(.032)),along.mul(.578))):
      uv().mul(vec2(1,1.97));
    const cut=localGrain(material===weathered);
    const grainUv=smallGate
      ?course.add(cut)
      :uv().add(vec2(0,shift));
    const wood=smallGate?light?.wood:lintel?null:mountainWood;
    if(wood){
      // R: knot and ring density, G: broken paint, B: soft rain streaks.
      // Replace the old colour sample and keep the existing fine normal.
      material.map=wood;material.roughnessMap=null;
      material.envMapIntensity=.19;material.clearcoat=0;
      const coordinates=smallGate?grainUv:attribute('cedarUv','vec2').add(cut);
      const cedar=texture(wood,coordinates);
      const old=material===weathered,coat=vec3(...pigment);
      const wearGain=old ? 1.13 : lintel ? .61 : .31;
      const stain=cedar.b.sub(.5).mul(old?1.19:.67);
      const luminosity=cedar.r.sub(.51).mul(old?2.18:1.57).add(1).add(stain).clamp(.29,1.39);
      const flake=cedar.g.mul(wearGain).saturate();
      const exposed=mix(vec3(.089,.029,.013),vec3(.7,.357,.118),cedar.r);
      // The wider replacement gates carry denser vermilion. Leave a
      // suggestion of the fibres beneath intact paint on these surfaces.
      const fibre=smallGate?luminosity:mix(float(1),luminosity,old ? .76 : .38);
      const pigmentColor=mix(coat.mul(fibre),exposed,smallGate?flake:flake.mul(.76));
      // Thin, chalky spots scatter light more than sealed lacquer. The
      // mask is already in the colour lookup, including its mip filtering.
      material.roughnessNode=flake.mul(.18).add(old?.71:lintel?.65:.56);
      if(!smallGate){
        material.colorNode=vec4(mountainPaint(pigmentColor,cedar.r),1);
        return;
      }
      // Water beads more readily on intact lacquer. Reuse the cedar
      // atlas so exposed fibres stay matte without a separate wet layer.
      if(light.rain)material.roughnessNode=material.roughnessNode.sub(flake.oneMinus().mul(light.rain).mul(.17));
      const finish=tunnelPaint(pigmentColor,cedar.r,lintel,old);
      material.colorNode=vec4(timberLight(material,finish,light,lintel),1);
      return;
    }
    const texel=material.map?texture(material.map,grainUv):null;
    const lightness=texel?.r??float(.48);
    const pigmentLayer=mix(vec3(...pigment),texel?.rgb??vec3(...pigment),wear);
    let color=pigmentLayer.mul(lightness.sub(smallGate?.38:.48).mul(smallGate?1.24:.62).add(1));
    if(smallGate)color=timberLight(material,tunnelPaint(color,lightness,lintel),light,lintel);
    material.colorNode=vec4(materialReference('color','color').mul(color),texel?.a??float(1));
  };
  if(separateInk)paint(fresh,smallGate?[.94,.066,.011]:mountainWood?[.96,.072,.016]:[.91,.110,.019],.21);
  paint(weathered,smallGate?[.695,.096,.026]:mountainWood?[.722,.092,.034]:[.75,.123,.031],.34);
  paint(beam,smallGate?[.862,.079,.016]:[.82,.093,.015],.21,true);
  // Three's node material applies vertex/instance colour after colorNode. Keep
  // the paint graph multiplicative and let that owner apply instance tint once.
  for(const material of [fresh,weathered,beam])material.userData={...material.userData,precinctLeafReceiver:true};
  if(smallGate){
    const cap=nodeCopy(legacy.materials.blackNemakiMat);
    cap.metalness=0;cap.roughness=.54;
    const trim=attribute('headerTrim','vec3');
    const inset=positionGeometry.x.mul(trim.z).sub(.98).max(0);
    cap.positionNode=beam.positionNode=positionLocal.add(vec3(trim.x,0,trim.y).mul(inset));
    return {fresh,weathered,beam,cap,sleeve:blackSleeve(legacy,light)};
  }
  if(mountainWood)return {fresh,weathered,beam,sleeve:mountainSleeve(legacy,mountainWood)};
  return {fresh,weathered,beam};
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
