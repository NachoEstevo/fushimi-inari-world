import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installSky,SKY_SUN_DIRECTIONS,skyDistanceScale} from './sky-nodes.mjs';
import {LIGHT_PRESETS} from './route-lighting-nodes.mjs';
import {HAZE_COLORS} from './viewing-distance.mjs';
import {GOLDEN_ATMOSPHERE} from './atmosphere-profile.mjs';

test('sun follows sunset horizon, clouds drift without repainting and night preserves stars',()=>{
  const previous=globalThis.document;
  const canvases=[];
  globalThis.document={createElement(){
    const context={paints:0,gradients:[],createLinearGradient(){const stops=[];this.gradients.push(stops);return {addColorStop(at,color){stops.push([at,color]);}};},fillRect(){this.paints++;},clearRect(){},save(){},restore(){},beginPath(){},moveTo(){},ellipse(){},fill(){}};
    const canvas={getContext:()=>context,context};canvases.push(canvas);return canvas;
  }};
  try{
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
    const sky=installSky(scene,camera);
    const sun=scene.getObjectByName('Solar disc'),clouds=scene.getObjectByName('Drifting sky clouds');
    sky.setMode('gold');camera.position.set(40,20,-80);sky.update();
    assert.equal(sky.naturalSunset,true);
    const uniforms=[];sun.material.colorNode.traverse(n=>{if(n.isUniformNode)uniforms.push(n.value);});
    const center=uniforms.find(v=>v.isColor&&v.getHexString()==='ffb16a');
    const limb=uniforms.find(v=>v.isColor&&v.getHexString()===GOLDEN_ATMOSPHERE.disc.slice(1));
    const radialRange=uniforms.find(v=>v.isVector2);
    const luminance=c=>.2126*c.r+.7152*c.g+.0722*c.b;
    const original=center.clone(),paintCountAtSunset=canvases[0].context.paints;
    sky.setSpriteHaloStrength(0);
    assert.ok(luminance(center)>2*luminance(original)&&center.r>center.g&&center.g>center.b*3,'the visible core is bright amber');
    assert.ok(limb.r>limb.g*12&&radialRange.y<.104,'the red limb reaches full colour before the alpha feather');
    assert.equal(sun.material.depthTest,true);assert.equal(sun.material.depthWrite,false);
    assert.ok(clouds.material.vertexNode?.isNode);
    assert.equal(clouds.material.vertexNode,sun.material.vertexNode);
    assert.equal(clouds.material.depthWrite,false);
    const peak=center.clone();sky.setSpriteHaloStrength(.5);
    for(const channel of ['r','g','b'])assert.ok(Math.abs(center[channel]-(original[channel]+peak[channel])/2)<1e-6);
    assert.equal(canvases[0].context.paints,paintCountAtSunset);
    sky.setLook('aozora');assert.ok(center.equals(original));
    sky.setLook('natural');sky.setSpriteHaloStrength(1);assert.ok(center.equals(original));
    const direction=sun.position.clone().sub(camera.position).normalize();
    assert.ok(direction.distanceTo(new THREE.Vector3(...SKY_SUN_DIRECTIONS.gold).normalize())<1e-10);
    const elevation=THREE.MathUtils.radToDeg(Math.asin(direction.y));assert.ok(elevation>=3&&elevation<=4,'sunset disc stays three to four degrees above the true horizon');
    const angularDiameter=THREE.MathUtils.radToDeg(2*Math.atan(sun.scale.x*.22/(2*sun.position.distanceTo(camera.position))));
    assert.ok(angularDiameter>1.5&&angularDiameter<2,'the warm sunset core remains legible as a broad cinematic disc, rather than only enlarging its transparent halo');
    assert.ok(direction.distanceTo(new THREE.Vector3(...LIGHT_PRESETS.gold.offset).normalize())<1e-10,'visible disc and directional shadows share one solar direction');
    for(const look of ['natural','sakura','dreamcore','aozora']){sky.setLook(look);const gradient=canvases[0].context.gradients.at(-1);assert.equal(gradient.find(([at])=>at===.51)[1],HAZE_COLORS.gold,'golden sky meets the same sun-tinted haze as the scene fog');}
    const tints=[];sun.material.colorNode.traverse(node=>{if(node.isUniformNode&&node.value?.isColor)tints.push(node.value.getHexString());});
    assert.ok(tints.includes(GOLDEN_ATMOSPHERE.disc.slice(1)),'the rendered solar disc uses the shared red-orange tint');
    assert.equal(sun.material.toneMapped,false);
    assert.ok(sun.visible);
    assert.deepEqual(clouds.position.toArray(),camera.position.toArray());
    const rotation=clouds.rotation.y,version=clouds.material.map.version;
    sky.update();assert.ok(clouds.rotation.y>=rotation);assert.equal(clouds.material.map.version,version);
    const dryPaint=canvases[0].context.paints;
    for(const rain of [.15,.6,1]){sky.setRain(rain);sky.update();}
    assert.equal(sun.visible,false);assert.equal(clouds.material.map.version,version);
    assert.equal(canvases[0].context.paints,dryPaint,'a shower never repaints the sky canvas');
    sky.setMode('gold');assert.equal(sun.visible,false);
    sky.setMode('night');assert.equal(sun.visible,false);
    assert.equal(scene.children.some(object=>object.isSprite&&object.visible),false);
    sky.setRain(0);
    assert.equal(sky.naturalSunset,false);
    assert.ok(scene.children.find(object=>object.isSprite&&object!==sun).visible);
    assert.equal(scene.children.find(object=>object.isSprite&&object!==sun).material.depthNode.value,1);
    sky.setLook('sakura');sky.setLook('dreamcore');sky.setMode('day');sky.update();assert.ok(sun.visible);
    sky.setLook('aozora');const textureCount=scene.children.filter(o=>o.material.map).length,cloudMap=clouds.material.map;
    sky.setMode('gold');assert.equal(sky.naturalSunset,false);sky.setMode('day');
    const blue=canvases[0].context.gradients.at(-1);assert.equal(blue[0][1],'#0754bb');
    const paintCount=canvases[0].context.paints;for(let i=0;i<60;i++)sky.update();
    assert.equal(canvases[0].context.paints,paintCount);assert.equal(clouds.material.map,cloudMap);
    assert.equal(scene.children.filter(o=>o.material.map).length,textureCount);

    const dome=scene.children.find(object=>object.geometry?.parameters.radius===6000);
    for(const far of [700,1000,1400,12000]){
      camera.far=far;sky.update();const scale=skyDistanceScale(far);
      assert.equal(dome.scale.x,scale);assert.equal(clouds.scale.x,scale);
      assert.ok(6000*scale<far);assert.ok(5800*scale<far);
      assert.ok(sun.position.distanceTo(camera.position)+sun.scale.x/Math.sqrt(2)<far);
      assert.ok(5000*scale<far,'star positions remain inside the far plane');
      assert.ok(Math.abs(sun.scale.x/sun.position.distanceTo(camera.position)-350/5400)<1e-10,'solar angular size stays constant');
    }
    for(const object of scene.children)assert.equal(object.material.fog,false);
  }finally{globalThis.document=previous;}
});

test('relighting keeps the cloud raster resident and the active sky at its original angular resolution',()=>{
 const old=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({
  createLinearGradient(){return {addColorStop(){}};},fillRect(){},clearRect(){}
 })})};
 try{
  const scene=new THREE.Scene(),sky=installSky(scene,new THREE.PerspectiveCamera());
  const cloud=scene.getObjectByName('Drifting sky clouds');
  const revision=cloud.material.map.version;
  sky.setMode('gold');sky.setMode('night');sky.setMode('day');
  assert.equal(cloud.material.map.version,revision);
  assert.ok(sky.stats.canvasBytes<10*1024**2);
  for(const mesh of [cloud,scene.getObjectByName('Atmosphere · sparse clouds')]){
   const tex=mesh.material.map.image,uv=mesh.geometry.attributes.uv;
   assert.equal(tex.width,2048);assert.ok(tex.height>=536);
   for(let j=0;j<=12;j++)assert.ok(Math.abs(tex.height*(1-uv.getY(49*j))-1024*j/24)<1e-4);
  }
  sky.dispose();
 }finally{globalThis.document=old;}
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
