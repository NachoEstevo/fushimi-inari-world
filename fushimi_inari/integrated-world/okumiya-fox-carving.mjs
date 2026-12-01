import * as THREE from 'three';

// Silhouette inside the vermilion guardian cages, based on the photographed
// timber figure. All pieces join the existing material batches during assembly.
// https://www.nippoh-goshuin.net/wp-content/uploads/2023/07/wood-fox.jpg
export function appendOkumiyaFoxCarving(part,wood,turn){
  const transform=new THREE.Matrix4().makeRotationY(turn);
  transform.setPosition(0,2.23,0);
  const add=geometry=>part(geometry.applyMatrix4(transform),wood);
  const ellipsoid=(x,y,z,rx,ry,rz,pitch=0)=>{
    add(new THREE.SphereGeometry(1,8,6).scale(rx,ry,rz).rotateX(pitch).translate(x,y,z));
  };
  // Folded hindquarters, high breast and narrow throat of a seated fox.
  ellipsoid(0,.34,-.105,.22,.34,.275,-.16);
  ellipsoid(0,.60,.055,.158,.42,.18,-.24);
  ellipsoid(0,.86,.13,.12,.21,.12,-.14);
  ellipsoid(0,1.03,.17,.142,.145,.17);
  ellipsoid(0,.995,.307,.093,.078,.137,.15);
  for(const side of [-1,1]){
    add(new THREE.ConeGeometry(.095,.205,3).rotateY(side*.25).rotateZ(-side*.11).translate(side*.084,1.18,.13));
    ellipsoid(side*.105,.28,.178,.066,.27,.068,.12);
    ellipsoid(side*.106,.066,.222,.076,.052,.116);
    ellipsoid(side*.125,.12,-.11,.115,.095,.165);
  }
  ellipsoid(.052,.28,-.352,.122,.27,.12,-.31);
  ellipsoid(.06,.56,-.389,.088,.178,.085,.22);
}
