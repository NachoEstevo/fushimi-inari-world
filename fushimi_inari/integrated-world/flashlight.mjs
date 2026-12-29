import * as THREE from 'three';

export function installFlashlight(scene,camera){
  const light=new THREE.SpotLight(0xffefd2,0,38,Math.PI/7,.65,1.4);
  light.name='Visitor flashlight';light.castShadow=false;scene.add(light,light.target);
  const button=document.createElement('button');button.id='flashlight-toggle';
  button.setAttribute('aria-pressed','false');
  const label=document.createElement('label');label.innerHTML='Flashlight <kbd>L</kbd>';label.htmlFor=button.id;
  document.getElementById('scene-settings').append(label,button);
  let enabled=false;const offset=new THREE.Vector3(.18,-.13,-.1),aim=new THREE.Vector3(0,-.03,-1);
  function toggle(){enabled=!enabled;button.textContent=enabled?'On':'Off';button.setAttribute('aria-pressed',String(enabled));light.intensity=enabled?45:0;}
  button.textContent='Off';button.setAttribute('aria-label','Flashlight');button.setAttribute('aria-keyshortcuts','L');button.onclick=toggle;
  addEventListener('keydown',event=>{if(event.code!=='KeyL'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.matches('input,select,textarea,[contenteditable]'))return;event.preventDefault();toggle();});
  return {update(){if(!enabled)return;light.position.copy(offset).applyQuaternion(camera.quaternion).add(camera.position);light.target.position.copy(aim).applyQuaternion(camera.quaternion).multiplyScalar(12).add(camera.position);}};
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
