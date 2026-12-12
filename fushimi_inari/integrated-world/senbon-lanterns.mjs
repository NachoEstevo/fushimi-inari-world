import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Compact suspended fittings at the inner edge of the nuki. Keep a clear
// central channel even on a low crossbar. All eight share the two materials
// and use the viewer's existing three-light pool at night.
export function senbonLanterns(root,legacy,emitters){
  const parts=[];
  const box=(w,h,d,x,y,z)=>parts.push(new THREE.BoxGeometry(w,h,d).translate(x,y,z));
  const tier=(top,base,h,y)=>{
    const g=new THREE.CylinderGeometry(top/Math.SQRT2,base/Math.SQRT2,h,4);
    g.rotateY(Math.PI/4);g.translate(0,y,0);parts.push(g);
  };
  box(.048,.023,.058,0,.185,0);
  parts.push(new THREE.TorusGeometry(.021,.005,5,10).translate(0,.155,0));
  tier(.03,.055,.033,.13);
  tier(.054,.223,.053,.095);
  tier(.235,.2,.014,.064);
  box(.171,.018,.171,0,.048,0);
  for(const side of [-1,1]){
    for(const other of [-1,1])box(.014,.128,.014,.072*side,-.02,.072*other);
    box(.006,.117,.006,.071*side,-.02,0);
    box(.006,.117,.006,0,-.02,.071*side);
  }
  box(.15,.008,.15,0,-.043,0);
  box(.177,.018,.177,0,-.086,0);
  tier(.161,.075,.035,-.112);
  tier(.032,.022,.031,-.14);
  const frame=mergeGeometries(parts),shade=new THREE.BoxGeometry(.141,.122,.141).translate(0,-.020,0);
  for(const g of parts)g.dispose();
  return (m,index,halfSpan,underside)=>{
    const fixture=new THREE.Group();fixture.name='Senbon · tsuri-dōrō';
    const bronze=new THREE.Mesh(frame,legacy.materials.blackNemakiMat),paper=new THREE.Mesh(shade,legacy.materials.lanternGlowMat);
    bronze.castShadow=true;bronze.receiveShadow=true;
    fixture.add(bronze,paper);
    const x=(index===0?-1:1)*(halfSpan-.255),y=underside-.192;
    fixture.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,0)));
    root.add(fixture);
    emitters.push(new THREE.Vector3(x*.76,y-.185,0).applyMatrix4(m).toArray());
  };
}
