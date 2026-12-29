import {REVISION} from 'three';

const installations=new WeakMap();

// r180 clones cached texture/sampler bindings before their reference is synced.
// Restrict this workaround to missing bindings with an already valid node value;
// genuinely missing textures must continue to fail in the renderer normally.
export function installRendererTextureBindings(renderer,{revision=REVISION}={}){
  if(installations.has(renderer))return installations.get(renderer);
  const manager=renderer._bindings;
  const stats={revision:String(revision),enabled:false,groups:0,repaired:0};
  if(String(revision)!=='180'||typeof manager?._init!=='function'){
    return {stats,dispose(){}};
  }
  const original=manager._init,owned=Object.hasOwn(manager,'_init');
  let active=true;
  stats.enabled=true;
  function initialize(bindGroup,...args){
    if(active){
      stats.groups++;
      for(const binding of bindGroup.bindings){
        if((binding.isSampledTexture===true||binding.isSampler===true)&&!binding.texture&&binding.textureNode?.value?.isTexture===true&&typeof binding.update==='function'){
          binding.update();
          if(binding.texture===binding.textureNode.value)stats.repaired++;
        }
      }
    }
    return original.call(this,bindGroup,...args);
  }
  manager._init=initialize;
  const handle={stats,dispose(){
    if(!active)return;
    active=false;stats.enabled=false;
    if(manager._init===initialize){if(owned)manager._init=original;else delete manager._init;}
    installations.delete(renderer);
  }};
  installations.set(renderer,handle);
  return handle;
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
