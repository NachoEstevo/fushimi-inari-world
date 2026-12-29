import {Group} from 'three';
import {SpatialCollisionWorld} from './collision.mjs';
import {FIELD_NOTE_REACH,FIELD_OBSERVATIONS,atFieldObservation} from './field-notes.mjs';

// The pond stop uses the public side of the mapped approach (way/301527750),
// with a sightline past the pavilion and rail return. At Mitsutsuji the stair (way/439990449)
// reaches this junction; looking back from the junction shows the last flight.
const stops = {
  'field-pond': {anchor: 'kumataka', label: 'Shin-ike field note', point: [535.766,-128.761], target: [546,-124]},
  'field-steps': {anchor: 'mitsu', label: 'Mitsutsuji field note', point: [556.331,-335.517], target: [552.536,-331.2255]}
};

function publicSupport(assembly,x,z) {
  return (assembly.isWalkable?.(x,z) ?? !!assembly.surfaces?.sample?.(x,z)) || !!assembly.isPublicWalkSupport?.(x,z);
}

export function planFieldNoteSites(assembly) {
  const result = {};
  for (const [id,stop] of Object.entries(stops)) {
    if (!assembly.spatial.byId[stop.anchor] || (id === 'field-pond' && !assembly.shinikeWater?.built)) continue;
    const [x,z] = stop.point;
    if (!publicSupport(assembly,x,z)) continue;
    const floor = assembly.walkHeight(x,z);
    if (!Number.isFinite(floor)) continue;
    const obstacles = new SpatialCollisionWorld(4);
    for (const {type,args} of assembly.colliders ?? []) {
      if (type === 'box' && Math.hypot(x-args[0],z-args[1]) <= Math.hypot(args[2],args[3])+.3) obstacles.addBox(...args);
      if (type === 'cylinder' && Math.hypot(x-args[0],z-args[1]) <= args[2]+.3) obstacles.addCylinder(...args);
    }
    const clear = obstacles.resolvePlayer(x,floor+1.7,z,.28);
    if (Math.hypot(clear.x-x,clear.z-z) > .005) continue;
    const [tx,tz] = stop.target;
    result[id] = {label:stop.label,point:[x,floor,z],target:[tx,id === 'field-pond' ? assembly.shinikeWater.waterLevel : assembly.walkHeight(tx,tz),tz]};
  }
  return result;
}

export function createZenFieldNotes({assembly,camera,journey,sites={},onAction,isBlocked=()=>false}) {
  let pending = null, blocked = true, mode, disposed = false;
  let state = journey?.snapshot?.();
  function cancel() {
    const wasPending = pending !== null;
    pending = null;
    return wasPending;
  }
  const unsubscribe = journey?.subscribe?.(next => {
    if (next.activeWalk !== state?.activeWalk || (pending && next.moments[pending])) cancel();
    state = next;
  });
  const position = [0,0,0];
  function available(id,site) {
    return !disposed && !blocked && mode === 'walk' && !state?.moments?.[id] && !isBlocked() &&
      atFieldObservation(camera.position.toArray(position),site.point) && publicSupport(assembly,position[0],position[2]);
  }
  const interactionRoots = [];
  for (const observation of FIELD_OBSERVATIONS) {
    const {id} = observation, site = sites[id];
    if (!site) continue;
    const root = new Group();
    root.name = site.label;
    root.position.set(...site.point);
    root.userData.fieldNote = id;
    root.userData.interactable = {
      language: 'en', title: site.label, proximity: true, reach: FIELD_NOTE_REACH+.6, requiresFacing: false, cooldownMs: 0,
      isAvailable: () => available(id,site),
      get prompt() {return pending === id ? observation.observe : observation.prompt;},
      directAction() {
        if (!available(id,site)) {cancel();return '';}
        if (pending !== id) {pending = id;return '';}
        cancel();
        return onAction({type:id,completed:true}) ? 'Field note saved.' : '';
      }
    };
    assembly.root.add(root);
    assembly.legacy.interactables.push(root);
    interactionRoots.push(root);
  }
  const stats = {sites,get pending(){return pending;}};
  return {interactionRoots,stats,cancel,update(_dt,_time,state={}) {
    blocked = !!state.blocked;
    mode = state.mode;
    if (pending && !available(pending,sites[pending])) cancel();
  },dispose() {
    if (disposed) return;
    disposed = true;
    cancel();
    unsubscribe?.();
    for (const root of interactionRoots) {
      const index = assembly.legacy.interactables.indexOf(root);
      if (index >= 0) assembly.legacy.interactables.splice(index,1);
      root.removeFromParent();
    }
  }};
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
