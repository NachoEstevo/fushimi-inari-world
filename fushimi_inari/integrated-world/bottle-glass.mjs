import {Fn,cameraPosition,float,materialColor,mix,normalView,normalWorld,positionWorld,smoothstep,uniform,uv,vec3,vertexColor} from 'three/tsl';

// Glass and PET drawn as opaque surfaces. A real transparent pass would need
// sorting and one blend per bottle; here the liquid's colour follows the path
// light takes through a round bottle, so it costs the same as painted plastic.
//
// Vertex colour is the liquid (or tinted glass). uv.y is height divided by the
// fill level: above 1 the bottle is empty and only the clear wall shows.
// `share` is 1 on a filled bottle and 0 on solid objects; a mixed shelf keeps
// it in the vertex alpha.
export function applyBottleGlass(material,{mixed=false,glow=.5,diffuse=.42}={}){
 const level=uniform(glow),share=mixed?vertexColor().a:float(1);
 const view=cameraPosition.sub(positionWorld).normalize();
 const facing=normalWorld.dot(view).abs().clamp(0,1),side=normalView.x;
 const lit=Fn(()=>{
  const tint=vertexColor().rgb,empty=smoothstep(.992,1.012,uv().y);
  // The wall looks dark at grazing angles, where it is thickest.
  const wall=smoothstep(.04,.42,facing);
  // More liquid along the middle deepens the colour; light gathers beyond it.
  const depth=tint.pow(vec3(facing.mul(.75).add(.55)));
  const gather=smoothstep(.28,.62,side).mul(smoothstep(.93,.70,side));
  const liquid=depth.mul(wall.mul(.62).add(.20)).add(tint.sqrt().mul(gather).mul(.55));
  const air=vec3(.60,.68,.67).mul(wall.mul(.42).add(.24)).add(gather.mul(.22));
  const surface=smoothstep(.955,.985,uv().y).mul(smoothstep(1.012,.992,uv().y));
  const body=mix(liquid,air,empty).add(tint.sqrt().mul(surface).mul(.22));
  const shine=smoothstep(-.40,-.47,side).mul(smoothstep(-.64,-.56,side)).mul(.42);
  return body.add(shine);
 })();
 const solid=vertexColor().rgb;
 material.colorNode=mix(solid,lit.mul(diffuse),share).mul(materialColor.rgb);
 material.emissiveNode=mix(solid.mul(mixed?.55:0),lit,share).mul(level);
 // The nodes read the vertex colour themselves; the flag would apply it twice.
 material.vertexColors=false;
 material.userData.setBottleGlow=value=>{level.value=value;};
 material.customProgramCacheKey=()=>'bottle-glass:'+(mixed?'mixed':'plain')+diffuse;
 return material;
}
