// These small, unclassified OSM footprints sit beside the Naihaiden approach.
// OSM supplies building=yes but no type/height. The existing facade reference
// (fushimiinari-guide.com/wp-content/uploads/DSC_0712_20190331.jpg) does not
// support the former solid 6m blocks. Keep their source records for surveying;
// do not assert a building, roof or statue by drawing an invented extrusion.
export const UNRESOLVED_APPROACH_PROXIES=new Set(['way/305214366','way/305214610']);
export function omitUnverifiedPrecinctProxy(building){
 const tags=building.tags??{};
 return UNRESOLVED_APPROACH_PROXIES.has(building.id)&&tags.building==='yes'
  &&!tags.height&&!tags['building:levels']&&!tags.name;
}

// A sourced footprint is still useful map data, but an inferred flat 4 m box
// is not a modeled shrine. Visitor rendering omits only these unresolved
// religious envelopes; POIs, walking/collision data and detailed models remain.
// The viewer's explicit mappedProxies=1 inspection mode retains the volumes.
export function omitUnmodeledShrineProxy(building){
 const tags=building.tags??{},sacred=tags.building==='shrine'||tags.religion==='shinto'||tags.amenity==='place_of_worship';
 return sacred&&!Number.isFinite(Number.parseFloat(tags.height))&&!Number.isFinite(Number.parseFloat(tags['building:levels']));
}

// The textured footprints, plain footprints and distant panorama all ask which
// buildings already have a model. Assemble their shared ownership once.
export function createBuildingExclusion(idGroups, anchors) {
  const owned = new Set();
  for (const group of idGroups) {
    if (group) for (const id of group) owned.add(id);
  }
  const zones = [];
  for (const anchor of anchors) {
    if (anchor.osm) owned.add(anchor.osm);
    if (anchor.radius > 0) {
      const radius = anchor.radius * .65;
      zones.push({x: anchor.target[0], z: anchor.target[2], radius, squared: radius * radius});
    }
  }
  return building => {
    if (owned.has(building.id)) return true;
    for (const point of building.points) {
      for (const zone of zones) {
        const dx = point[0] - zone.x;
        if (Math.abs(dx) >= zone.radius) continue;
        const dz = point[2] - zone.z;
        if (dx * dx + dz * dz < zone.squared) return true;
      }
    }
    return false;
  };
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
