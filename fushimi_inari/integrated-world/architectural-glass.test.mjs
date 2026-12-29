import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLASS_DAYLIGHT,GLASS_F0,createArchitecturalGlass,fresnel,glassCoverage} from './architectural-glass.mjs';
import {markGlazing} from './glazing-mark.mjs';

const pane=material=>new THREE.Mesh(new THREE.PlaneGeometry(),material);
const scene=(...materials)=>{const root=new THREE.Group();for(const m of materials)root.add(pane(m));return root;};
const release=root=>root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});

test('reflection grows from a faint head-on mirror to full strength at grazing angles',()=>{
 assert.equal(fresnel(1),GLASS_F0);assert.equal(fresnel(0),1);
 let last=0;for(let c=1;c>=0;c-=.1){const f=fresnel(c);assert.ok(f>last);last=f;}
 assert.ok(fresnel(.7)<.1,'most of a pane seen from the street stays see-through');
 assert.equal(glassCoverage(.1,0),.09999999999999998);assert.equal(glassCoverage(.1,1),1);
});

test('tagged panes share one response in place, without textures, targets or draws',()=>{
 const facade=markGlazing(new THREE.MeshStandardMaterial({color:'#526b6b',metalness:.14}),'facade','Test glazing');
 const clear=markGlazing(new THREE.MeshStandardMaterial({transparent:true,opacity:.12}),'clear');
 const train=new THREE.MeshStandardMaterial({transparent:true,opacity:.1});train.userData.stationMaterialStudy='glass';
 const wall=new THREE.MeshStandardMaterial(),root=scene(facade,clear,train,wall),children=root.children.length;
 const glass=createArchitecturalGlass();glass.applyTo(root);glass.applyTo(root);
 assert.equal(root.children[0].material,facade,'owners that hold the material keep holding the live one');
 assert.equal(root.children.length,children);
 assert.deepEqual([glass.stats.facade,glass.stats.clear,glass.stats.atlas,glass.stats.materials],[1,2,0,3]);
 assert.deepEqual([glass.stats.textures,glass.stats.extraTargets,glass.stats.extraDraws],[0,0,0]);
 for(const m of [facade,clear,train]){assert.ok(m.emissiveNode);assert.equal(m.metalness,0);assert.ok(m.roughness<=.09);assert.equal(m.map,null);assert.equal(m.envMap,null);}
 assert.ok(clear.opacityNode);assert.equal(clear.opacity,.12);assert.ok(!facade.opacityNode);
 assert.ok(!wall.emissiveNode);assert.equal(wall.roughness,1);
 assert.equal(clear.customProgramCacheKey(),train.customProgramCacheKey(),'equal variants share a pipeline');
 assert.notEqual(clear.customProgramCacheKey(),facade.customProgramCacheKey());
 glass.dispose();glass.dispose();
 assert.ok(!facade.emissiveNode);assert.equal(facade.metalness,.14);assert.equal(facade.roughness,1);
 assert.ok(!Object.hasOwn(facade,'customProgramCacheKey'));release(root);
});

test('a printed sheet answers as glass only when its cells are listed',()=>{
 const sheet=new THREE.Texture(),other=new THREE.Texture();
 const shop=new THREE.MeshStandardMaterial({map:sheet}),own=new THREE.MeshStandardMaterial({map:other}),sign=new THREE.MeshStandardMaterial({map:new THREE.Texture()});
 own.userData.glassCells=[{kind:'glass',box:[0,0,.2,.2]}];
 const root=scene(shop,own,sign),glass=createArchitecturalGlass();
 glass.applyTo(root,new Map([[sheet,[{kind:'curtain',box:[.1,.1,.3,.4]},{kind:'blinds',box:[.5,.1,.7,.4]}]]]));
 assert.equal(glass.stats.atlas,2);assert.equal(shop.map,sheet,'printed boards stay on the sheet');
 assert.ok(shop.roughnessNode&&own.emissiveNode);assert.ok(!sign.emissiveNode);
 assert.notEqual(shop.customProgramCacheKey(),own.customProgramCacheKey());
 glass.dispose();release(root);
});

test('the mirror follows the hour and never outshines a dark street',()=>{
 const glass=createArchitecturalGlass(),{daylight,horizon,street,sunColor}=glass.uniforms;
 glass.setAppearance({mode:'day'});const day=horizon.value.clone(),wall=street.value.r;assert.equal(daylight.value,GLASS_DAYLIGHT.day);
 glass.setAppearance({mode:'gold'});assert.ok(!horizon.value.equals(day));assert.equal(daylight.value,GLASS_DAYLIGHT.gold);
 glass.setAppearance({mode:'night'});assert.ok(horizon.value.b<day.b);assert.ok(street.value.r<wall*.4);assert.equal(sunColor.value.r,0);
 glass.setAppearance({mode:'day'});assert.ok(horizon.value.equals(day),'switching hours never compounds');
 glass.dispose();
});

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
