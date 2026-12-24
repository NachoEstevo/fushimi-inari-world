import * as THREE from 'three/webgpu';
import {mix,normalWorld,uniform} from 'three/tsl';

// Materials that already carry a baked field for the same roofs keep it. The
// street contact map only darkens the foot of a wall, so streets still count.
const baked=material=>!!(material?.aoNode||material?.userData?.skyCoverBaked);

// The sky is not one colour in every direction. A broad lobe on the sun's side
// of the horizon joins the usual sky and ground halves, and mapped cover
// closes the sky above roofs, awnings, gates and crowns. Same light, same
// draws and same shadow map: only the ambient term of lit materials changes.
export class SkyFillLight extends THREE.HemisphereLight{
  constructor(sky,ground,intensity,cover=null){
    super(sky,ground,intensity);
    this.cover=cover;
    this.horizonColor=new THREE.Color(0xffffff);
    this.horizonStrength=0; // relative to intensity, so looks and tiers scale it
    this.horizonDirection=new THREE.Vector3(1,0,0);
    // Under a roof the light arrives sideways, off paving, timber and paint.
    this.shelterColor=new THREE.Color(0xffffff);
    this.lampColor=new THREE.Color(0xffb469);
    this.lampStrength=0; // irradiance beside a lamp, independent of the sky
  }
  setShelter(color,lamps=0){this.shelterColor.set(color);this.lampStrength=lamps;}
  setHorizon({color=0xffffff,strength=0}={},sun=null){
    this.horizonColor.set(color);this.horizonStrength=strength;
    if(sun){
      this.horizonDirection.set(sun[0],0,sun[2]);
      if(this.horizonDirection.lengthSq()<1e-8)this.horizonDirection.set(1,0,0);
      this.horizonDirection.normalize();
    }
  }
}

export class SkyFillLightNode extends THREE.HemisphereLightNode{
  static get type(){return 'SkyFillLightNode';}
  constructor(light=null){
    super(light);
    this.horizonColorNode=uniform(new THREE.Color());
    this.horizonDirectionNode=uniform(new THREE.Vector3(1,0,0));
    this.shelterColorNode=uniform(new THREE.Color());
    this.lampColorNode=uniform(new THREE.Color());
  }
  update(frame){
    super.update(frame);
    this.horizonColorNode.value.copy(this.light.horizonColor).multiplyScalar(this.light.horizonStrength*this.light.intensity);
    this.horizonDirectionNode.value.copy(this.light.horizonDirection);
    this.shelterColorNode.value.copy(this.light.shelterColor).multiplyScalar(this.light.intensity);
    this.lampColorNode.value.copy(this.light.lampColor).multiplyScalar(this.light.lampStrength);
  }
  setup(builder){
    const {irradiance,ambientOcclusion}=builder.context;
    const facing=normalWorld.dot(this.horizonDirectionNode).mul(.5).add(.5);
    const up=normalWorld.dot(this.lightDirectionNode).mul(.5).add(.5);
    const field=this.light.cover&&!baked(builder.material)?this.light.cover.sample():null;
    const sky=field?mix(this.colorNode,this.shelterColorNode,field.closed.mul(.8)):this.colorNode;
    irradiance.addAssign(mix(this.groundColorNode,sky,up).add(this.horizonColorNode.mul(facing.mul(facing))));
    if(!field)return;
    // The occlusion below applies to all ambient light. Lamps hang under the
    // same roofs, so their share is given back.
    irradiance.addAssign(this.lampColorNode.mul(field.lamp).div(field.open));
    ambientOcclusion.mulAssign(field.open);
  }
}
SkyFillLight.registerNode(SkyFillLightNode);
