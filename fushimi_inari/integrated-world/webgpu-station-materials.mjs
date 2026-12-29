import * as THREE from 'three';
import {createStationTactileDetail} from './station-tactile-detail.mjs';
import {stationBaseSurfaces} from './station-surface-textures.mjs';
import {createStationSurfaceFinishes} from './station-surface-finishes.mjs';

// Station palette adapter. keihan-station currently leaves palette materials
// unnamed; exact sRGB matches deliberately fail closed when its palette changes.
// staticParts supplies dominant-axis metric UVs (one tile per 1.5 metres).
// Existing mapped materials include signs, posters and the ramp: retain those.
const PALETTE = new Map([
  ['777b79', 'pavement'], ['b7b6ac', 'stone'], ['27323a', 'dark'],
  ['c03220', 'paint'], ['e6e3d6', 'wall'], ['9aa3a5', 'metal'],
  ['d7ae35', 'tactile'], ['245b4b', 'green'], ['42677a', 'seat'],
  ['aec1be', 'glass'], ['66707c', 'wall'],
]);

function grainTexture(kind) {
  const size = 256, data = new Uint8Array(size * size * 4);
  // Seeded, periodic fields avoid random refreshes and visible tile seams.
  const hash = (x, y) => {
    let n = Math.imul((x & 255) + 173, 374761393) ^ Math.imul((y & 255) + 919, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  // One repeat covers the carriage from skirt to eaves. Metric UVs are
  // leaf-local even when the doors are moving, so the waist lines stay level.
  const paint = kind === 'paint' ? new Float32Array(size) : null;
  if (paint) for (let y = 0; y < size; y++) {
    const h = y * 3 / size;
    const strip = (at, width) => Math.exp(-(((h - at) / width) ** 2));
    paint[y] = .66 - .235 * strip(0,.27) - .16 * strip(3,.16)
      + .103 * strip(.80,.34) + .095 * strip(1.15,.057)
      - .075 * strip(1.30,.064) + .081 * strip(2.58,.16);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fine = hash(x, y) - .5;
    let value;
    if (kind === 'tactile') {
      // One inferred 300 mm warning tile, with five rounded studs per side.
      const dx = (x / size * 5) % 1 - .5, dy = (y / size * 5) % 1 - .5;
      const radius = Math.hypot(dx, dy);
      const stud = 1 - THREE.MathUtils.smoothstep(radius, .14, .24);
      const seam = Math.min(x, y, size - x, size - y) < 2;
      const rim = Math.max(0,1-Math.abs(radius-.208)*14);
      const scuff = (hash(x>>3,y>>3)-.5)*.061 + fine*.12;
      const edge = 1 - THREE.MathUtils.smoothstep(Math.min(x,y,size-x,size-y),0,10);
      value = seam ? .32 : .698 + stud*.30 + scuff*(1-.7*stud) - rim*.25 + (dx-dy)*rim*.4 - edge*.19;
    } else if (kind === 'weave') {
      // Filtered height only: no photographic fabric or high contrast albedo.
      const warp = Math.sin(x * Math.PI / 4), weft = Math.sin(y * Math.PI / 4);
      const over = (Math.floor(x / 8) + Math.floor(y / 8)) % 2;
      value = .5 + (over ? warp : weft) * .12 + (over ? weft : warp) * .025;
    } else if (kind === 'metal') {
      value = .54 + (hash(0, y) - .5) * .139 + fine * .03
        + .087 * Math.sin(y * Math.PI / 128) - .045 * Math.cos(y * Math.PI / 32);
    } else {
      const run = hash(x, 17) - .5;
      const foot = Math.max(0,1 - y / 45);
      value = paint[y] + fine * .046 + run * (.018 + .086 * foot);
    }
    const v = Math.round(THREE.MathUtils.clamp(value, 0, 1) * 255), i = (y * size + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.name = `Station study ${kind}`;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  if (kind === 'tactile') texture.repeat.set(5, 5);
  if (kind === 'weave') texture.repeat.set(16, 16);
  if (kind === 'paint') texture.repeat.set(.5, .5);
  texture.needsUpdate = true;
  return texture;
}

export function createStationMaterialStudy(station) {
  const group = station?.group ?? station;
  if (!group?.traverse) throw new TypeError('Station material study requires a station group');
  const textures = stationBaseSurfaces(station?.spec?.platformFloor);
  for (const k of ['metal', 'paint', 'tactile', 'weave']) textures[k] = grainTexture(k);
  const replacements = new Map(), trainReplacements = new Map(), bindings = [];
  const stats = { meshes: 0, materials: 0, textures: 7, textureSize: 256, skippedMaterials: 0, enabled: false };
  const skipped = new Set();
  function replacement(original, inTrain) {
    let kind = original?.color && PALETTE.get(original.color.getHexString(THREE.SRGBColorSpace));
    if (!original?.isMeshStandardMaterial || !kind || original.map || original.userData?.label) {
      if (original) skipped.add(original);
      return original;
    }
    // Keep the train's enamel and thresholds separate from the gate and platform.
    const shell = inTrain && (kind === 'green' || kind === 'wall');
    const trainVariant = inTrain && (kind === 'pavement' || kind === 'tactile');
    const cache = trainVariant || shell ? trainReplacements : replacements;
    if (cache.has(original)) return cache.get(original);
    if (trainVariant) kind = kind === 'pavement' ? 'vinyl' : 'entrance';
    const material = new THREE.MeshPhysicalMaterial();
    // Copy only Standard's common state; Physical.copy expects Physical fields.
    THREE.MeshStandardMaterial.prototype.copy.call(material, original);
    material.defines = { STANDARD: '', PHYSICAL: '' };
    material.name = `Station study: ${kind}`;
    material.userData = { ...original.userData, stationMaterialStudy: kind };
    if (kind === 'green' || kind === 'paint' || kind === 'glass' || kind === 'metal') material.userData.stationReflectionReceiver = true;
    material.envMapIntensity = kind === 'glass' ? 1.05 : kind === 'metal' ? .8 : .6;
    if (kind === 'glass') {
      material.roughness = .08; material.metalness = 0;
      material.opacity = .34; material.transparent = true; material.depthWrite = false;
      material.ior = 1.5; material.specularIntensity = 1;
    } else if (kind === 'metal') {
      material.metalness = .78; material.roughness = .52;
      material.map = textures.metal;
      material.color.set('#b1b6b5').multiplyScalar(1 / .54);
      material.roughnessMap = textures.metal;
      material.bumpMap = textures.metal; material.bumpScale = .00035;
    } else if (kind === 'green' || kind === 'paint') {
      material.metalness = kind === 'green' ? .12 : .04;
      material.roughness = kind === 'green' ? .55 : .57;
      material.roughnessMap = textures.paint;
      material.clearcoat = kind === 'green' ? .38 : .27;
      material.clearcoatRoughness = kind === 'green' ? .32 : .19;
      // Paint varies in finish, not panel shape. Even submillimetre bump on
      // metric-UV batches can read as repeated dents under grazing reflections.
    } else {
      const mineral = kind === 'stone' || kind === 'pavement';
      const role = original.userData.stationSurfaceRole;
      const texture = role === 'platform-wall' ? textures.wall : mineral ? textures.mineral : textures.paint;
      material.roughness = mineral ? 1 : .92;
      material.roughnessMap = texture;
      if (mineral) {
        material.bumpMap = texture;
        material.bumpScale = .003;
      }
      if (kind === 'pavement') {
        material.map = textures.mineral;
        if (role === 'platform-deck') material.color.set('#766f68');
        else material.color.multiplyScalar(1 / .78);
      } else if (role === 'platform-wall') {
        material.map = textures.wall;
        // Joints and arrises read in both tiers; High swaps in its own set.
        material.normalMap = textures.wallNormal; material.normalScale.set(1, 1);
        material.bumpMap = null; material.bumpScale = 0;
        material.color.set(mineral ? '#d4d0c7' : original.color.getHex() === 0x66707c ? '#555b66' : '#f2ebd8');
      }
      if (kind === 'vinyl') {
        material.bumpMap = textures.paint; material.bumpScale = .00015;
      }
      if (kind === 'tactile' || kind === 'seat' || kind === 'entrance') {
        if (kind === 'tactile') {
          material.map = textures.tactile;
          material.color.multiplyScalar(1 / .714);
          material.roughness = .67;
        }
        material.bumpMap = kind === 'seat' ? textures.weave : textures.tactile;
        material.bumpScale = 0;
      }
    }
    if (shell) {
      material.map = textures.paint;
      material.color.set(kind === 'green' ? '#17694e' : '#e7e6de').multiplyScalar(1 / .66);
      material.envMapIntensity = .82;
      if (kind === 'wall') material.roughness = .65;
    }
    cache.set(original, material);
    return material;
  }
  group.traverse(mesh => {
    if (!mesh.isMesh || !mesh.geometry?.attributes.uv) return;
    let inTrain = false;
    if (station?.trainGroup) for (let owner = mesh; owner; owner = owner.parent) {
      if (owner === station.trainGroup) { inTrain = true; break; }
      if (owner === group) break;
    }
    const original = mesh.material;
    const upgraded = Array.isArray(original) ? original.map(m => replacement(m, inTrain)) : replacement(original, inTrain);
    if (Array.isArray(original) ? upgraded.some((m, i) => m !== original[i]) : upgraded !== original) {
      bindings.push({ mesh, original, upgraded });
    }
  });
  stats.meshes = bindings.length; stats.materials = replacements.size + trainReplacements.size; stats.skippedMaterials = skipped.size;
  const tactile = createStationTactileDetail(station); stats.tactileDetail = tactile?.stats ?? null;
  const surfaces=createStationSurfaceFinishes(station,bindings); stats.surfaces=surfaces.stats;
  let disposed = false, highQuality = false;
  // Palette finishes retain their scalar-only toggles. Architectural High
  // variants are allocated once and reused; the caller compiles the selected
  // materials and fixed High geometry before resuming the station render.
  function setQuality(mode) {
    if (disposed) return;
    const high = mode === 'high' || mode === 'ultra'; highQuality = high;
    tactile?.setEnabled(stats.enabled && high);
    surfaces.setEnabled(stats.enabled && high);
    for (const material of [...replacements.values(), ...trainReplacements.values()]) {
      const kind = material.userData.stationMaterialStudy;
      if (kind === 'tactile') material.bumpScale = high ? .004 : 0;
      if (kind === 'seat') material.bumpScale = high ? .0007 : 0;
      if (kind === 'metal') material.roughness = high ? .72 : .52;
      if (kind === 'green') {
        material.roughness = high ? .72 : .55;
        material.clearcoat = high ? .18 : .38;
        material.clearcoatRoughness = high ? .42 : .32;
      }
    }
  }
  function setEnabled(value) {
    if (disposed) return;
    stats.enabled = Boolean(value);
    tactile?.setEnabled(stats.enabled && highQuality);
    surfaces.setEnabled(false);
    for (const { mesh, original, upgraded } of bindings) mesh.material = stats.enabled ? upgraded : original;
    if(stats.enabled&&highQuality)surfaces.setEnabled(true);
  }
  function dispose() {
    if (disposed) return;
    setEnabled(false); disposed = true;
    tactile?.dispose(); surfaces.dispose();
    for (const material of [...replacements.values(), ...trainReplacements.values()]) material.dispose();
    for (const texture of Object.values(textures)) texture.dispose();
    for (const {mesh,original} of bindings)mesh.material=original;
  }
  return { setEnabled, setQuality, dispose, stats };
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
