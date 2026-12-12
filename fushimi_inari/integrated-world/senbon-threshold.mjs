import * as THREE from 'three';
import {fineGranite} from './surface-materials.mjs';
import {senbonFork} from './senbon-fork.mjs';

// Basile Morin's 2019 entrance view and 01_precinct_map_sign.jpg show the
// stone gate before the drain and a narrow waystone in the gap. Keep the
// original interactable as its own mesh. All offsets are photographic estimates.
export function alignSenbonThreshold(root,network,colliders){
  const group=root.children.find(o=>o.userData.senbonSakaki),fork=senbonFork(network.segments);
  if(!group||!fork)return null;
  const pillar=group.children.find(o=>o.geometry?.parameters?.width===.28&&o.geometry.parameters.height===1.38);
  const shrub=group.children.find(o=>o.name==='Senbon fork leafy shrub');
  const grate=group.children.find(o=>o.geometry?.parameters?.width===6.8);
  if(!pillar||!shrub||!grate)return null;
  // The landing owns the new flush iron drain. The old rectangular bar
  // would float above the new incline and span both outside edges.
  grate.removeFromParent();
  const gate=fork.center(5.38),stone=fork.center(7.91);
  group.position.fromArray(gate);group.position.y-=.09;
  group.rotation.set(0,fork.yaw+Math.PI,0);
  group.updateMatrixWorld(true);
  const local=(p,h)=>group.worldToLocal(new THREE.Vector3(p[0],p[1]+h,p[2]));
  const posts=[],granite=fineGranite();
  granite.bumpMap=granite.map;granite.bumpScale=.008;
  granite.color.set(0xebe8dd);
  for(const o of group.children)if(o!==shrub&&o!==pillar){
    o.material=granite;
    const uv=o.geometry.attributes.uv;
    if(o.geometry.type==='CylinderGeometry'){
      const height=o.geometry.parameters.height;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*height*2);
    }
  }
  for(const o of group.children){
    const p=o.geometry?.parameters;
    if(p?.radiusBottom===.54||p?.radiusBottom===.32){
      o.position.x=Math.sign(o.position.x)*2.45;
      if(p.radiusBottom===.54){
        // Preserve the visible shoulder at the same level and bury the shoe
        // past the low corner of the sloping one-metre terrain cell.
        o.scale.y=2.75;o.position.y-=.28;
        const v=group.localToWorld(new THREE.Vector3(o.position.x,0,0));
        posts.push({type:'cylinder',args:[v.x,v.z,.49,v.y-.56,v.y+4.8,'senbon_stone_torii']});
      }
    }else if(p?.width===7.2||p?.width===8.2)o.scale.x=.81;
  }
  if(posts.length===2){
    for(let i=colliders.length-1;i>=0;i--)if(colliders[i].args.at(-1)==='senbon_stone_torii')colliders.splice(i,1);
    colliders.push(...posts);
  }
  // A shallow stone socket hides the grade change between paving and soil.
  const plinth=new THREE.Mesh(new THREE.BoxGeometry(.36,.52,.38),group.children[0].material);
  plinth.position.copy(local(stone,-.23));plinth.rotation.y=Math.PI/4;plinth.receiveShadow=true;group.add(plinth);
  pillar.position.copy(local(stone,.535));pillar.rotation.y=Math.PI/4;
  pillar.scale.set(.76,.76,.76);
  const crest=new THREE.Mesh(new THREE.CylinderGeometry(.035,.149,.051,4),granite);
  crest.position.copy(local(stone,1.085));crest.receiveShadow=true;group.add(crest);
  pillar.name='Senbon bifurcation stone';
  pillar.material.bumpMap=pillar.material.map;pillar.material.bumpScale=.005;
  const image=pillar.material.map?.image,ctx=image?.getContext('2d');
  if(ctx?.getImageData)engrave(pillar,image,ctx);
  const note=pillar.userData.interactable;
  if(note){
    note.title='Piedra de la bifurcación · 千本鳥居';
    note.description='Los dos corredores de torii vuelven a encontrarse en Okusha. La piedra señala el camino hacia el oratorio interior.';
  }
  shrub.position.copy(local(fork.center(8.42),1.01));
  shrub.scale.set(.71,1.19,.83);
  colliders.push({type:'cylinder',args:[stone[0],stone[2],.19,stone[1]-.18,stone[1]+1.115,'senbon_waystone']});
  group.updateMatrixWorld(true);
  return {gate,stone,posts:posts.length,drain:'flush',shrub:true};
}

// Each approach sees its own half of the arrow, meeting at the arris. Keep
// the historical distance text from the source, with a single mark per face.
function engrave(pillar,image,ctx){
  image.width=256;image.height=512;
  ctx.fillStyle='#9c9a92';ctx.fillRect(0,0,256,512);
  ctx.fillStyle=ctx.strokeStyle='#552b22';ctx.lineWidth=4;ctx.lineJoin='round';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.beginPath();ctx.moveTo(46,30);ctx.lineTo(24,48);ctx.lineTo(232,48);ctx.lineTo(210,30);ctx.stroke();
  for(const u of [64,192])for(const [index,glyph] of Array.from('奥之院へ一丁').entries()){
    ctx.font='600 '+(index<3?55:39)+'px "Yu Mincho","Hiragino Mincho ProN",serif';
    ctx.fillText(glyph,u,107+index*57);
  }
  const pixels=ctx.getImageData(0,0,image.width,image.height),d=pixels.data;
  let seed=481;
  for(let i=0;i<d.length;i+=4){
    const t=i/d.length,u=(i/4%128)/128;
    const noise=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
    const patina=noise*51-Math.max(0,t-.78)*145-Math.max(0,.06-Math.min(u,1-u))*90;
    d[i]+=patina;d[i+1]+=patina;d[i+2]+=patina-4;
  }
  ctx.putImageData(pixels,0,0);pillar.material.map.needsUpdate=true;
  const uv=pillar.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const face=Math.floor(i/4);
    if(face===1||face===4)uv.setX(i,uv.getX(i)*.5+(face===4?.5:0));
    else uv.setXY(i,.67+uv.getX(i)*.09,.035+uv.getY(i)*.065);
  }
}
