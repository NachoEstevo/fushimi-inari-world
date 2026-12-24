import {Object3D} from 'three';

// Object3D.updateMatrixWorld() recomposes every automatic transform in the
// scene each frame, although nearly all of this world never moves and most of
// it is hidden by distance. Walk the same tree, but recompose only transforms
// whose inputs changed. World matrices are exactly those of the stock pass.
// One contract: an automatic object is driven by position, rotation and scale.
// Set matrixAutoUpdate=false before writing its matrix by hand, and keep it
// drawn for one frame before handing the transform back.
const POSE=Symbol('last composed transform');
const native=Object3D.prototype.updateMatrixWorld;
// Hidden branches are skipped by drawing, so their matrices may wait. A full
// pass still visits them regularly for code that reads a hidden object.
export const HIDDEN_REFRESH_FRAMES=30;

class Pose{
  constructor(){this.px=NaN;this.py=0;this.pz=0;this.qx=0;this.qy=0;this.qz=0;this.qw=0;this.sx=0;this.sy=0;this.sz=0;this.parent=null;}
}

function visit(object,force,hidden){
  if(object.matrixAutoUpdate){
    const p=object.position,q=object.quaternion,s=object.scale;
    let pose=object[POSE];if(pose===undefined)pose=object[POSE]=new Pose();
    // NaN never compares equal: a new or thawed pose always composes.
    if(pose.px!==p.x||pose.py!==p.y||pose.pz!==p.z||pose.qx!==q.x||pose.qy!==q.y||pose.qz!==q.z||pose.qw!==q.w||
      pose.sx!==s.x||pose.sy!==s.y||pose.sz!==s.z||pose.parent!==object.parent){
      pose.px=p.x;pose.py=p.y;pose.pz=p.z;pose.qx=q.x;pose.qy=q.y;pose.qz=q.z;pose.qw=q.w;pose.sx=s.x;pose.sy=s.y;pose.sz=s.z;pose.parent=object.parent;
      object.updateMatrix();
    }
  }else{
    // The stock pass always carries a manually written matrix through, whether
    // or not its author raised matrixWorldNeedsUpdate. Keep that contract.
    if(object[POSE]!==undefined)object[POSE].px=NaN;
    force=true;
  }
  if(object.matrixWorldNeedsUpdate||force){
    if(object.matrixWorldAutoUpdate===true){
      if(object.parent===null)object.matrixWorld.copy(object.matrix);
      else object.matrixWorld.multiplyMatrices(object.parent.matrixWorld,object.matrix);
    }
    object.matrixWorldNeedsUpdate=false;force=true;
  }
  const children=object.children;
  for(let i=0,length=children.length;i<length;i++){
    const child=children[i];
    // Remember an ancestor's movement for the frame in which it reappears.
    if(!hidden&&child.visible===false){if(force)child.matrixWorldNeedsUpdate=true;continue;}
    // Skinned meshes, cameras and other specialised owners keep their method,
    // forced as it always is below the stock pass's recomposed parents.
    if(child.updateMatrixWorld===native)visit(child,force,hidden);
    else child.updateMatrixWorld(true);
  }
}

export function createSceneMatrixUpdate(scene,{hiddenRefreshFrames=HIDDEN_REFRESH_FRAMES}={}){
  let frame=0;
  return {update(){
    const hidden=frame%hiddenRefreshFrames===0;frame++;
    if(scene.updateMatrixWorld===native)visit(scene,false,hidden);
    else scene.updateMatrixWorld();
  }};
}
