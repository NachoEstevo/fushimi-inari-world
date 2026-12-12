import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Low interpretive path lanterns. The stone shoe extends below the ground on
// cross-slopes. Bronze rails, sill, roof and finial remain one instance and
// the frosted panel uses the existing second draw.
export function routeLanternFrame(){
  const parts=[];
  function add(geometry,color,y){
    geometry.translate(0,y,0);
    const c=new THREE.Color(color),attribute=new THREE.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3);
    for(let i=0;i<attribute.count;i++)attribute.setXYZ(i,c.r,c.g,c.b);
    geometry.setAttribute('color',attribute);parts.push(geometry);
  }
  const tier=(w,base,h,color,y)=>add(new THREE.CylinderGeometry(w/Math.SQRT2,base/Math.SQRT2,h,4).rotateY(Math.PI/4),color,y);
  const bronze=0x34443d;
  tier(.188,.215,.30,0x756e61,-.065);
  tier(.14,.164,.062,0x9e9988,.10);
  tier(.083,.106,.55,0x42352a,.393);
  tier(.166,.12,.052,bronze,.654);
  tier(.192,.192,.020,0x635743,.681);
  for(const x of [-1,1])for(const z of [-1,1]){
    add(new THREE.BoxGeometry(.018,.18,.018).translate(.075*x,0,.075*z),bronze,.774);
  }
  tier(.228,.175,.023,bronze,.865);
  tier(.05,.238,.062,0x486557,.908);
  tier(.016,.035,.029,0x927849,.951);
  const frame=mergeGeometries(parts);
  for(const g of parts)g.dispose();
  return frame;
}
