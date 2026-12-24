import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {stoppedAtlas,stoppedUV} from './inari-stopped-art.mjs';
import {addCarSides} from './inari-stopped-carbody.mjs';
import {addEquipment} from './inari-stopped-equipment.mjs';
import {addSaloon} from './inari-stopped-saloon.mjs';
import {markGlazing} from './glazing-mark.mjs';

// One atlas for both animated leaves and all four cars. The single sheet of
// clear glass transmits sunlight. A warm fill on the upholstery and
// cabin walls suggests the fluorescent tubes without adding lights.
function materials(){
 const map=stoppedAtlas();
 const face={map,vertexColors:true,side:THREE.DoubleSide};
 const metal=new THREE.MeshStandardMaterial({...face,roughness:.39,metalness:.17});
 const upholstery=new THREE.MeshStandardMaterial({...face,roughness:.76,emissiveMap:map,emissive:'#675137'});
 const glazing=markGlazing(new THREE.MeshStandardMaterial({...face,roughness:.145,transparent:true,opacity:.18,depthWrite:false}),'clear','JR 205 clear glazing');
 glazing.forceSinglePass=true;
 const destination=new THREE.MeshStandardMaterial({...face,emissiveMap:map,emissive:'#ffefda',emissiveIntensity:.2});
 destination.userData.label='普通  Local   奈良 Nara';
 return {metal,upholstery,glazing,destination};
}

// The rail builder emits four corners per face with linear tints. Pack
// them as RGBA8, using A for the blue windshield film without a second
// transparent draw. All passenger panes transmit 82% of the background.
function packTints(mesh,train,staticWindows){
 const g=mesh.geometry,{color,position}=g.attributes;
 const rgba=new Uint8Array(4*color.count);
 const north=train.carCenters[0]-train.carLength/2+.05;
 const south=train.carCenters.at(-1)+train.carLength/2-.05;
 for(let i=0;i<color.count;i++){
  for(let j=0;j<3;j++)rgba[i*4+j]=Math.round(color.array[i*3+j]*255);
  const windscreen=staticWindows&&(position.getZ(i)<north||position.getZ(i)>south);
  rgba[i*4+3]=windscreen?245:staticWindows?72:255;
 }
 g.setAttribute('color',new THREE.BufferAttribute(rgba,4,true));
}

export function buildStoppedInariTrain(group,spec,railYaw,light){
 const {train,track}=spec;
 const trainGroup=new THREE.Group(),doors=[];
 trainGroup.name='JR Nara local 205 appearance train';
 trainGroup.position.set(track.origin[0],train.floor,track.origin[1]);trainGroup.rotation.y=railYaw;
 trainGroup.userData.dynamic=true;group.add(trainGroup);
 // The datum is the finished saloon floor. z increases towards Nara and
 // positive x faces P2. The shell plus raised flutes use the checked envelope.
 const profile={train,deck:train.floor-spec.railTop,gauge:track.gauge,
  inside:train.carWidth/2-.072,outside:train.bodyHalfWidth-.014};
 const bins={host:trainGroup,doors,...materials(),shell:railParts(stoppedUV),
  glass:railParts(stoppedUV),cabin:railParts(stoppedUV),display:railParts(stoppedUV),lights:railParts(stoppedUV)};
 for(const [index,center]of train.carCenters.entries()){
  const end=index===0?-1:index===train.carCenters.length-1?1:0;
  const lo=center-train.carLength/2+(end===-1?.112:0);
  const hi=center+train.carLength/2-(end===1?.112:0);
  addCarSides(bins,profile,index,end,lo,hi);
  addSaloon(bins,profile,index,end,lo,hi);
  addEquipment(bins,profile,index,end,lo,hi);
 }
 bins.shell.flush(trainGroup,bins.metal,'205 · stainless shell and sky-blue belts');
 bins.cabin.flush(trainGroup,bins.upholstery,'205 · saloon, longitudinal moquette and amber straps').castShadow=false;
 const film=bins.glazing.clone();film.opacity=.64;
 const glazing=bins.glass.flush(trainGroup,film,'205 · passenger and cab glazing');glazing.castShadow=false;
 bins.display.flush(trainGroup,bins.destination,'205 · local for Nara via Uji').castShadow=false;
 bins.lights.flush(trainGroup,light,'205 · fluorescent diffusers and headlights').castShadow=false;
 const trainStats={batches:0,triangles:0};
 trainGroup.traverse(node=>{
  if(!node.isMesh)return;
  if(node.material.vertexColors)packTints(node,train,node===glazing);
  trainStats.batches++;
  trainStats.triangles+=node.geometry.index.count/3;
 });
 return {trainGroup,doors,trainStats,destination:bins.destination};
}
